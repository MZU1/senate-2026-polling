import { createPublicKey, verify as verifySignature } from "crypto";

export interface CloudflareAccessIdentity {
  subject: string;
  email: string;
  issuer: string;
}

interface AccessJwk {
  kid?: string;
  kty?: string;
  alg?: string;
  use?: string;
  [key: string]: unknown;
}
interface AccessJwks { keys?: AccessJwk[]; }
interface AccessJwtPayload {
  iss?: unknown;
  aud?: unknown;
  sub?: unknown;
  email?: unknown;
  exp?: unknown;
  iat?: unknown;
  nbf?: unknown;
}

export interface CloudflareAccessConfig {
  teamDomain: string;
  audience: string;
  allowedEmails: readonly string[];
}
export interface CloudflareAccessDependencies {
  fetchJwks?: (url: string) => Promise<AccessJwks>;
  now?: () => number;
}

function decodeSegment(segment: string): Buffer {
  if (!/^[A-Za-z0-9_-]+$/.test(segment)) throw new Error("invalid_jwt_encoding");
  return Buffer.from(segment, "base64url");
}
function normaliseDomain(domain: string): string {
  return domain.trim().replace(/^https?:\/\//i, "").replace(/\/$/, "").toLowerCase();
}
function audienceMatches(value: unknown, expected: string): boolean {
  return value === expected || (Array.isArray(value) && value.includes(expected));
}

export function createCloudflareAccessVerifier(
  config: CloudflareAccessConfig,
  dependencies: CloudflareAccessDependencies = {},
): (token: string) => Promise<CloudflareAccessIdentity | null> {
  const domain = normaliseDomain(config.teamDomain);
  const issuer = `https://${domain}`;
  const allowed = new Set(config.allowedEmails.map(email => email.trim().toLowerCase()).filter(Boolean));
  const now = dependencies.now ?? (() => Date.now());
  const fetchJwks = dependencies.fetchJwks ?? (async (url: string) => {
    const response = await fetch(url, { headers: { accept: "application/json" }, signal: AbortSignal.timeout(5000) });
    if (!response.ok) throw new Error("access_jwks_unavailable");
    return await response.json() as AccessJwks;
  });

  if (!domain || !config.audience.trim() || allowed.size === 0) {
    return async () => null;
  }

  let cachedKeys: AccessJwk[] = [];
  let cacheExpiresAt = 0;
  let refreshInFlight: Promise<AccessJwk[]> | null = null;

  async function getKeys(): Promise<AccessJwk[]> {
    if (cachedKeys.length && cacheExpiresAt > now()) return cachedKeys;
    if (!refreshInFlight) {
      refreshInFlight = fetchJwks(`${issuer}/cdn-cgi/access/certs`)
        .then(result => {
          if (!Array.isArray(result.keys)) throw new Error("access_jwks_invalid");
          cachedKeys = result.keys.filter(key => key.kty === "RSA" && key.alg === "RS256" && key.use !== "enc" && typeof key.kid === "string");
          if (!cachedKeys.length) throw new Error("access_jwks_empty");
          cacheExpiresAt = now() + 5 * 60_000;
          return cachedKeys;
        })
        .finally(() => { refreshInFlight = null; });
    }
    return refreshInFlight;
  }

  return async (token: string): Promise<CloudflareAccessIdentity | null> => {
    try {
      if (typeof token !== "string" || token.length > 12_000) return null;
      const parts = token.split(".");
      if (parts.length !== 3) return null;
      const header = JSON.parse(decodeSegment(parts[0]).toString("utf8")) as { alg?: unknown; kid?: unknown };
      if (header.alg !== "RS256" || typeof header.kid !== "string") return null;
      const payload = JSON.parse(decodeSegment(parts[1]).toString("utf8")) as AccessJwtPayload;
      if (payload.iss !== issuer || !audienceMatches(payload.aud, config.audience)) return null;
      if (typeof payload.sub !== "string" || !payload.sub.trim()) return null;
      if (typeof payload.email !== "string" || !allowed.has(payload.email.trim().toLowerCase())) return null;
      if (typeof payload.exp !== "number" || !Number.isFinite(payload.exp)) return null;
      const nowSeconds = Math.floor(now() / 1000);
      if (payload.exp <= nowSeconds || payload.exp > nowSeconds + 24 * 60 * 60) return null;
      if (typeof payload.iat !== "number" || !Number.isFinite(payload.iat) || payload.iat > nowSeconds + 60) return null;
      if (payload.nbf !== undefined && (typeof payload.nbf !== "number" || !Number.isFinite(payload.nbf) || payload.nbf > nowSeconds)) return null;

      let key = (await getKeys()).find(candidate => candidate.kid === header.kid);
      if (!key) {
        cacheExpiresAt = 0;
        key = (await getKeys()).find(candidate => candidate.kid === header.kid);
      }
      if (!key) return null;
      const publicKey = createPublicKey({ key: key as JsonWebKey, format: "jwk" });
      const signed = Buffer.from(`${parts[0]}.${parts[1]}`, "ascii");
      const signature = decodeSegment(parts[2]);
      if (!verifySignature("RSA-SHA256", signed, publicKey, signature)) return null;
      return { subject: payload.sub, email: payload.email.trim(), issuer };
    } catch {
      return null;
    }
  };
}
