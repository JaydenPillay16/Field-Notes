import { isIP } from "node:net";
import { env } from "node:process";
import { cloudAction, proxyIpHeader, proxySecretHeader, validProxySecret } from "./cloud-endpoints.ts";

function origin(value: string | undefined) {
  if (!value) return null;
  try {
    const url = new URL(value);
    const local = url.protocol === "http:" && ["127.0.0.1", "localhost", "[::1]"].includes(url.hostname);
    return (url.protocol === "https:" || local) && value.replace(/\/$/, "") === url.origin ? url.origin : null;
  } catch {
    return null;
  }
}

function problem(error: string, status: number) {
  return Response.json({ error }, { status, headers: { "Cache-Control": "private, no-store", "X-Content-Type-Options": "nosniff" } });
}

export async function proxyCloudRequest(request: Request) {
  const url = new URL(request.url);
  const action = cloudAction(url.pathname, request.method);
  if (!action) return problem("Not found.", 404);

  const site = origin(env.FIELDNOTES_ORIGIN);
  const worker = origin(env.FIELDNOTES_WORKER_ORIGIN);
  const secret = env.FIELDNOTES_PROXY_SECRET;
  if (!site || !worker || site === worker || (site.startsWith("https:") && !worker.startsWith("https:")) || !validProxySecret(secret)) {
    return problem("Cloud backup is unavailable on this deployment. You can use file backup.", 503);
  }
  if (url.origin !== site || (request.method !== "GET" && request.headers.get("Origin") !== site)) {
    return problem("Request origin was not allowed.", 403);
  }

  // Vercel sets this header at ingress. Forward it only on the authenticated hop.
  const ip = request.headers.get("x-vercel-forwarded-for")?.trim() ?? "";
  if (action === "auth" && !isIP(ip)) return problem("Sign-in is unavailable right now. Try again shortly.", 503);

  const headers = new Headers({ Accept: "application/json", [proxySecretHeader]: secret });
  if (isIP(ip)) headers.set(proxyIpHeader, ip);
  for (const name of ["Cookie", "Origin", "Content-Type", "User-Agent"]) {
    const value = request.headers.get(name);
    if (value) headers.set(name, value);
  }

  try {
    const response = await fetch(new URL(url.pathname, worker), {
      method: request.method,
      headers,
      body: request.body,
      duplex: "half",
      redirect: "manual",
      signal: AbortSignal.timeout(15000),
    } as RequestInit & { duplex: "half" });
    const type = response.headers.get("Content-Type");
    if (response.status >= 300 && response.status < 400 || !type?.includes("application/json")) {
      await response.body?.cancel();
      return problem("Cloud backup returned an unexpected response. Try again shortly.", 502);
    }
    const responseHeaders = new Headers({
      "Content-Type": type,
      "Cache-Control": "private, no-store",
      "X-Content-Type-Options": "nosniff",
    });
    for (const cookie of response.headers.getSetCookie()) responseHeaders.append("Set-Cookie", cookie);
    return new Response(response.body, { status: response.status, headers: responseHeaders });
  } catch {
    return problem("Cloud backup could not be reached. Try again shortly.", 502);
  }
}
