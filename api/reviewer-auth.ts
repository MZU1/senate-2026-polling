import type http from "http";
import { createCloudflareAccessVerifier, type CloudflareAccessIdentity } from "./cloudflare-access";

export interface ReviewerAuthConfig {
  teamDomain: string;
  audience: string;
  allowedEmails: readonly string[];
  allowedOrigins: readonly string[];
  schemaReady: boolean;
}

export function createConfiguredReviewerAuthenticator(config: ReviewerAuthConfig) {
  const configured = Boolean(config.teamDomain.trim() && config.audience.trim() &&
    config.allowedEmails.length && config.allowedOrigins.length && config.schemaReady);
  const verify = createCloudflareAccessVerifier({
    teamDomain: config.teamDomain, audience: config.audience, allowedEmails: config.allowedEmails,
  });
  return {
    configured,
    async authenticate(req: http.IncomingMessage, mutation: boolean): Promise<CloudflareAccessIdentity | null> {
      if (!configured) return null;
      if (mutation) {
        const origin = req.headers.origin;
        const contentType = req.headers["content-type"] ?? "";
        if (!origin || !config.allowedOrigins.includes(origin) ||
            !/^application\/json(?:\s*;|$)/i.test(contentType)) return null;
      }
      const assertion = req.headers["cf-access-jwt-assertion"];
      if (typeof assertion !== "string" || !assertion.trim()) return null;
      return verify(assertion);
    },
  };
}

export function reviewerAuthFailureStatus(configured: boolean, req: http.IncomingMessage, mutation: boolean, allowedOrigins: readonly string[]): number {
  if (!configured) return 503;
  if (mutation) {
    const origin = req.headers.origin;
    const contentType = req.headers["content-type"] ?? "";
    if (!origin || !allowedOrigins.includes(origin) || !/^application\/json(?:\s*;|$)/i.test(contentType)) return 403;
  }
  return 401;
}
