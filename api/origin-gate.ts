import { timingSafeEqual } from "node:crypto";

export type OriginGateDecision = { allowed: true } | { allowed: false; status: 403 | 503; error: string };

/**
 * Optional strict origin gate for deployments behind the Cloudflare Worker proxy.
 * The Worker must overwrite X-Origin-Verify on every proxied request. The public
 * Render origin then rejects requests that did not traverse the trusted Worker.
 */
export function checkTrustedOrigin(input: {
  enabled: boolean;
  configuredSecret: string | undefined;
  suppliedSecret: string | undefined;
  pathname: string;
}): OriginGateDecision {
  if (input.pathname === "/health") return { allowed: true };
  if (!input.enabled) return { allowed: true };
  if (!input.configuredSecret || input.configuredSecret.length < 32) {
    return { allowed: false, status: 503, error: "trusted edge origin gate is not configured" };
  }
  if (!input.suppliedSecret) return { allowed: false, status: 403, error: "request must pass through the trusted edge" };
  const expected = Buffer.from(input.configuredSecret, "utf8");
  const actual = Buffer.from(input.suppliedSecret, "utf8");
  if (expected.length !== actual.length || !timingSafeEqual(expected, actual)) {
    return { allowed: false, status: 403, error: "request must pass through the trusted edge" };
  }
  return { allowed: true };
}
