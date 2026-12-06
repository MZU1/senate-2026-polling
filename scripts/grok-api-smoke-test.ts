import { setTimeout as delay } from "node:timers/promises";

const apiKey = process.env.XAI_API_KEY;
if (!apiKey) {
  console.error("XAI_API_KEY is required. This smoke test sends one synthetic request to the xAI Responses API.");
  process.exitCode = 1;
} else {
  const model = process.env.XAI_MODEL ?? "grok-4.7";
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 20_000);

  try {
    const response = await fetch("https://api.x.ai/v1/responses", {
      method: "POST",
      headers: {
        authorization: `Bearer ${apiKey}`,
        "content-type": "application/json",
      },
      body: JSON.stringify({
        model,
        store: false,
        max_output_tokens: 32,
        tools: [],
        input: [
          { role: "system", content: "You are running a connectivity smoke test. Do not use tools." },
          { role: "user", content: "Reply with exactly this token and nothing else: SYNTHETIC_GROK_API_OK" },
        ],
      }),
      signal: controller.signal,
    });

    if (!response.ok) {
      console.error(`xAI Responses API smoke test failed with HTTP ${response.status}.`);
      process.exitCode = 1;
    } else {
      const payload = await response.json() as {
        model?: unknown;
        output_text?: unknown;
        output?: Array<{ type?: string; content?: Array<{ type?: string; text?: unknown }> }>;
      };
      const chunks = (payload.output ?? []).flatMap(item =>
        item.type === "message"
          ? (item.content ?? []).filter(part => part.type === "output_text" && typeof part.text === "string").map(part => part.text as string)
          : []
      );
      const answer = typeof payload.output_text === "string" ? payload.output_text : chunks.join("\n");
      if (!answer.includes("SYNTHETIC_GROK_API_OK")) {
        console.error("xAI Responses API returned a response, but the synthetic marker was not present.");
        process.exitCode = 1;
      } else {
        console.log(`PASS - xAI Responses API reachable; model=${typeof payload.model === "string" ? payload.model : model}; synthetic-only request; store=false`);
      }
    }
  } catch (error) {
    if (error instanceof Error && error.name === "AbortError") {
      console.error("xAI Responses API smoke test timed out after 20 seconds.");
    } else {
      console.error("xAI Responses API smoke test failed due to a network or response error.");
    }
    process.exitCode = 1;
  } finally {
    clearTimeout(timeout);
  }
}
