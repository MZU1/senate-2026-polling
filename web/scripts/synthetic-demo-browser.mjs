import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { mkdir } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";

const baseUrl = "http://127.0.0.1:4173";
const artifactsDir = new URL("../artifacts/", import.meta.url);
const videoDir = new URL("../artifacts/video/", import.meta.url);
await mkdir(artifactsDir, { recursive: true });
await mkdir(videoDir, { recursive: true });

const webDirectory = fileURLToPath(new URL("..", import.meta.url));
const server = spawn(process.execPath, ["node_modules/vite/bin/vite.js", "--host", "127.0.0.1", "--port", "4173", "--strictPort"], {
  cwd: webDirectory,
  env: { ...process.env, VITE_SYNTHETIC_REVIEW_MODE: "true" },
  stdio: ["ignore", "pipe", "pipe"],
});

let serverOutput = "";
server.stdout.on("data", chunk => { serverOutput += chunk.toString(); });
server.stderr.on("data", chunk => { serverOutput += chunk.toString(); });

let browser;
try {
  let ready = false;
  for (let attempt = 0; attempt < 60; attempt += 1) {
    if (server.exitCode !== null) throw new Error("Vite dev server exited early:\n" + serverOutput);
    try {
      const response = await fetch(baseUrl);
      if (response.ok) { ready = true; break; }
    } catch {}
    await new Promise(resolve => setTimeout(resolve, 500));
  }
  assert.equal(ready, true, "Vite dev server did not become ready:\n" + serverOutput);

  browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({
    viewport: { width: 1440, height: 1000 },
    recordVideo: { dir: videoDir.pathname, size: { width: 1440, height: 1000 } },
  });
  const page = await context.newPage();
  page.setDefaultTimeout(15000);
  page.setDefaultNavigationTimeout(20000);
  const apiRequests = [];
  const pageErrors = [];
  page.on("request", request => {
    const url = new URL(request.url());
    if (url.pathname.startsWith("/api/")) apiRequests.push(request.url());
  });
  page.on("pageerror", error => pageErrors.push(error.message));

  await page.goto(baseUrl, { waitUntil: "domcontentloaded" });
  await page.getByRole("alert").filter({ hasText: "SYNTHETIC TEST DATA — NOT REAL POLLING" }).waitFor();
  await page.getByText("SYNTHETIC · LIVE GROK OFF").waitFor();
  await page.getByText("SYNTHETIC FIXTURES · NOT REAL POLLING").waitFor();
  await page.getByText("SYNTHETIC FIXTURE · NOT A REAL POLL").first().waitFor();

  // Exercise the real interactive state map in the offline demo.
  const arizona = page.getByRole("button", { name: "Arizona, AZ" });
  await arizona.waitFor();
  assert.equal(await page.locator("[data-state-path]").count(), 51, "Map must render 50 states and DC");
  await arizona.click();
  assert.equal(await arizona.getAttribute("aria-pressed"), "true", "Arizona should become the selected state");
  await page.getByText("Arizona", { exact: true }).last().waitFor();
  // Verify a geographic SVG path click changes selection (not just the shortcut controls).
  const californiaPath = page.locator('[data-state-path][aria-label="California, CA"]');
  await californiaPath.click();
  assert.equal(await californiaPath.getAttribute("aria-pressed"), "true", "Clicking California on the map should select it");
  assert.equal(await arizona.getAttribute("aria-pressed"), "false", "Selecting California on the map should deselect Arizona");
  const arizonaPath = page.locator('[data-state-path][aria-label="Arizona, AZ"]');
  await arizonaPath.click();
  assert.equal(await arizonaPath.getAttribute("aria-pressed"), "true", "Clicking Arizona on the map should select it again");
  const zoomIn = page.getByRole("button", { name: "Zoom in" });
  await zoomIn.click();
  assert.match(await page.locator(".usc-map svg g").getAttribute("transform"), /scale\(1\.22\)/, "Zoom button should change map scale");
  await page.getByRole("button", { name: "Reset map view" }).click();
  assert.match(await page.locator(".usc-map svg g").getAttribute("transform"), /scale\(1\)/, "Reset should restore map scale");
  const newHampshire = page.getByRole("button", { name: "Select New Hampshire" });
  await newHampshire.click();
  assert.equal(await page.getByRole("button", { name: "New Hampshire, NH" }).getAttribute("aria-pressed"), "true", "Quick-select should update the selected state");

  const grokButton = page.getByRole("button", { name: "Analyze with Grok" });
  assert.equal(await grokButton.isDisabled(), true, "Grok submit button must be disabled in offline synthetic mode");

  const senateTab = page.getByRole("button", { name: /U\.S\. Senate/ });
  await senateTab.click();
  assert.equal(await senateTab.getAttribute("aria-pressed"), "true", "Senate tab should become selected");
  await page.getByText("SYNTHETIC FIXTURE · NOT A REAL POLL").first().waitFor();

  await page.screenshot({ path: new URL("../artifacts/synthetic-demo-desktop.png", import.meta.url).pathname, fullPage: true });
  const desktopDimensions = await page.evaluate(() => ({
    viewportWidth: window.innerWidth,
    documentWidth: document.documentElement.scrollWidth,
    documentHeight: document.documentElement.scrollHeight,
  }));
  assert.ok(desktopDimensions.documentWidth <= desktopDimensions.viewportWidth, "Desktop page has horizontal overflow");

  await page.setViewportSize({ width: 390, height: 844 });
  await page.waitForTimeout(300);
  await page.getByRole("alert").filter({ hasText: "SYNTHETIC TEST DATA — NOT REAL POLLING" }).waitFor();
  const mobileDimensions = await page.evaluate(() => ({
    viewportWidth: window.innerWidth,
    documentWidth: document.documentElement.scrollWidth,
    documentHeight: document.documentElement.scrollHeight,
  }));
  assert.ok(mobileDimensions.documentWidth <= mobileDimensions.viewportWidth, "Mobile page has horizontal overflow");
  await page.screenshot({ path: new URL("../artifacts/synthetic-demo-mobile.png", import.meta.url).pathname, fullPage: true });

  // The reviewer route shares the demo build flag but must never treat its banner as isolation.
  // In synthetic mode it must disable every reviewer API read/write and explain why.
  await page.goto(baseUrl + "/review", { waitUntil: "domcontentloaded" });
  await page.getByRole("alert").filter({ hasText: "SYNTHETIC DEMO MODE — REVIEW API DISABLED" }).waitFor();
  await page.getByText("The reviewer API is disabled; no reviewer records are loaded and no decisions can be submitted.").waitFor();
  const refreshButton = page.getByRole("button", { name: "Offline demo · refresh disabled" });
  assert.equal(await refreshButton.isDisabled(), true, "Reviewer refresh must be disabled in offline synthetic mode");
  assert.equal(await page.getByText("Queue is clear.").count(), 0, "Offline mode must not imply that the live reviewer queue was checked");
  await page.screenshot({ path: new URL("../artifacts/synthetic-reviewer-offline-guard.png", import.meta.url).pathname, fullPage: true });

  assert.deepEqual(apiRequests, [], "Offline synthetic demo must not make polling, analyst or reviewer API requests");
  assert.deepEqual(pageErrors, [], "Browser page should not emit uncaught errors");

  await context.close();
  textLog("PASS: offline synthetic browser demo");
  textLog("Desktop: " + JSON.stringify(desktopDimensions));
  textLog("Mobile: " + JSON.stringify(mobileDimensions));
  textLog("API requests: " + apiRequests.length);
  textLog("Uncaught page errors: " + pageErrors.length);
} catch (error) {
  console.error(error);
  process.exitCode = 1;
} finally {
  if (browser) await browser.close();
  server.kill("SIGTERM");
}

function textLog(message) {
  process.stdout.write(message + "\n");
}
