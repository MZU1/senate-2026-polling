interface Env {
  API_ORIGIN: string;
  ORIGIN_SHARED_SECRET: string;
}

const HOP_BY_HOP = new Set([
  "connection", "keep-alive", "proxy-authenticate", "proxy-authorization",
  "te", "trailers", "transfer-encoding", "upgrade",
]);

function parseTrustedOrigin(value: string | undefined): URL | null {
  if (!value) return null;
  try {
    const origin = new URL(value);
    if (
      origin.protocol !== "https:" ||
      origin.username ||
      origin.password ||
      origin.pathname !== "/" ||
      origin.search ||
      origin.hash
    ) return null;
    return origin;
  } catch {
    return null;
  }
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const origin = parseTrustedOrigin(env?.API_ORIGIN);
    if (!origin || !env?.ORIGIN_SHARED_SECRET || env.ORIGIN_SHARED_SECRET.length < 32) {
      return Response.json({ error: "API proxy is not configured safely" }, { status: 503 });
    }

    const incoming = new URL(request.url);
    const target = new URL(incoming.pathname + incoming.search, origin);
    const headers = new Headers(request.headers);
    for (const header of HOP_BY_HOP) headers.delete(header);
    headers.delete("x-origin-verify"); // never trust a client-supplied value
    headers.delete("x-forwarded-host");
    headers.set("x-origin-verify", env.ORIGIN_SHARED_SECRET);
    headers.set("x-forwarded-host", incoming.host);

    const upstream = new Request(target, {
      method: request.method,
      headers,
      body: ["GET", "HEAD"].includes(request.method) ? undefined : request.body,
      redirect: "manual",
    });
    const response = await fetch(upstream);
    const responseHeaders = new Headers(response.headers);
    for (const header of HOP_BY_HOP) responseHeaders.delete(header);
    responseHeaders.delete("server");
    return new Response(response.body, {
      status: response.status,
      statusText: response.statusText,
      headers: responseHeaders,
    });
  },
};
