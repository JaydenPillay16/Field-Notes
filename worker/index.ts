import { betterAuth } from "better-auth";
import { emailOTP } from "better-auth/plugins";
import type { D1Database, SubtleCrypto as WorkerSubtleCrypto } from "@cloudflare/workers-types";
import { valid } from "../state";
import { cloudAction, proxyIpHeader, proxySecretHeader, sendCodePath, validProxySecret, verifyCodePath } from "../cloud-endpoints.js";

type Env = {
  DB: D1Database;
  EMAIL: { send(message: { from: string; to: string; subject: string; text: string }): Promise<unknown> };
  FIELDNOTES_ORIGIN: string;
  FIELDNOTES_EMAIL_FROM: string;
  BETTER_AUTH_SECRET: string;
  FIELDNOTES_PROXY_SECRET?: string;
};

const json = (body: unknown, status = 200) => Response.json(body, {
  status,
  headers: { "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff" },
});

function authentication(env: Env) {
  return betterAuth({
    appName: "Fieldnotes",
    baseURL: env.FIELDNOTES_ORIGIN,
    secret: env.BETTER_AUTH_SECRET,
    database: env.DB,
    trustedOrigins: [env.FIELDNOTES_ORIGIN],
    advanced: {
      cookiePrefix: "fieldnotes",
      useSecureCookies: env.FIELDNOTES_ORIGIN.startsWith("https://"),
      ipAddress: { ipAddressHeaders: [env.FIELDNOTES_PROXY_SECRET === undefined ? "cf-connecting-ip" : proxyIpHeader] },
    },
    rateLimit: {
      enabled: true,
      storage: "database",
      customRules: {
        "/email-otp/send-verification-otp": { max: 3, window: 60 },
        "/sign-in/email-otp": { max: 8, window: 60 },
      },
    },
    plugins: [
      emailOTP({
        expiresIn: 300,
        allowedAttempts: 3,
        storeOTP: "hashed",
        async sendVerificationOTP({ email, otp }) {
          await env.EMAIL.send({
            from: env.FIELDNOTES_EMAIL_FROM,
            to: email,
            subject: "Your Fieldnotes sign-in code",
            text: `Your Fieldnotes sign-in code is ${otp}. It expires in five minutes. If you didn't request it, you can ignore this email.`,
          });
        },
      }),
    ],
  });
}

async function readJson(request: Request, maxBytes: number) {
  if (!request.body || !request.headers.get("Content-Type")?.toLowerCase().startsWith("application/json")) return null;
  const reader = request.body.getReader();
  const decoder = new TextDecoder();
  let text = "";
  let bytes = 0;
  try {
    for (;;) {
      const chunk = await reader.read();
      if (chunk.done) break;
      bytes += chunk.value.byteLength;
      if (bytes > maxBytes) {
        await reader.cancel();
        return null;
      }
      text += decoder.decode(chunk.value, { stream: true });
    }
    return JSON.parse(text + decoder.decode()) as unknown;
  } catch {
    return null;
  } finally {
    reader.releaseLock();
  }
}

type BackupRow = { snapshot: string; revision: number; saved_at: string };

async function progress(request: Request, db: D1Database, userId: string) {
  if (request.method === "GET") {
    const row = await db.prepare(
      "SELECT snapshot, revision, saved_at FROM study_backup WHERE user_id = ?",
    ).bind(userId).first<BackupRow>();
    if (!row) return json({ backup: null });
    const snapshot: unknown = JSON.parse(row.snapshot);
    if (!valid(snapshot)) return json({ error: "This backup is unavailable." }, 500);
    return json({ backup: { snapshot, revision: row.revision, savedAt: row.saved_at } });
  }
  const body = await readJson(request, 512 * 1024) as { account?: unknown; snapshot?: unknown; revision?: unknown } | null;
  if (!body || !valid(body.snapshot) || typeof body.revision !== "number" ||
    !Number.isSafeInteger(body.revision) || body.revision < 0) {
    return json({ error: "This progress file could not be saved." }, 400);
  }
  if (body.account !== undefined && body.account !== userId) {
    return json({ error: "Your signed-in account changed. Open Backup to check your account." }, 403);
  }
  const snapshot = JSON.stringify(body.snapshot);
  const time = new Date().toISOString();
  const statement = body.revision === 0
    ? db.prepare(`INSERT INTO study_backup (user_id, snapshot, revision, saved_at)
        VALUES (?, ?, 1, ?) ON CONFLICT (user_id) DO NOTHING RETURNING revision, saved_at`).bind(userId, snapshot, time)
    : db.prepare(`UPDATE study_backup SET snapshot = ?, revision = revision + 1, saved_at = ?
        WHERE user_id = ? AND revision = ? RETURNING revision, saved_at`).bind(snapshot, time, userId, body.revision);
  const row = await statement.first<Pick<BackupRow, "revision" | "saved_at">>();
  if (!row) return json({ error: "A newer backup exists. Refresh the account page before saving." }, 409);
  return json({ backup: { snapshot: body.snapshot, revision: row.revision, savedAt: row.saved_at } });
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const path = new URL(request.url).pathname;
    const action = cloudAction(path, request.method);
    if (!action) return json({ error: "Not found." }, 404);
    if (!env.FIELDNOTES_ORIGIN || !env.BETTER_AUTH_SECRET || !env.FIELDNOTES_EMAIL_FROM) {
      return json({ error: "Cloud backup is unavailable right now." }, 503);
    }
    if (env.FIELDNOTES_PROXY_SECRET !== undefined) {
      if (!validProxySecret(env.FIELDNOTES_PROXY_SECRET)) return json({ error: "Cloud backup is unavailable right now." }, 503);
      const provided = request.headers.get(proxySecretHeader);
      const encoder = new TextEncoder();
      const subtle = crypto.subtle as typeof crypto.subtle & Pick<WorkerSubtleCrypto, "timingSafeEqual">;
      if (!validProxySecret(provided) || !subtle.timingSafeEqual(encoder.encode(provided), encoder.encode(env.FIELDNOTES_PROXY_SECRET))) {
        return json({ error: "Request was not allowed." }, 403);
      }
    }
    if (request.method !== "GET" && request.headers.get("Origin") !== env.FIELDNOTES_ORIGIN) {
      return json({ error: "Request origin was not allowed." }, 403);
    }
    try {
      const auth = authentication(env);
      if (action === "auth") {
        if (path === sendCodePath || path === verifyCodePath) {
          const input = await readJson(request.clone(), 4096) as { email?: unknown; type?: unknown; otp?: unknown } | null;
          if (!input || typeof input.email !== "string" || input.email.length > 254 ||
            (path === sendCodePath && input.type !== "sign-in") ||
            (path === verifyCodePath && (typeof input.otp !== "string" || !/^[0-9]{6}$/.test(input.otp)))) {
            return json({ error: "Check the email address or enter all six digits of the code." }, 400);
          }
        }
        const response = await auth.handler(request);
        const headers = new Headers(response.headers);
        headers.set("Cache-Control", "no-store");
        return new Response(response.body, { status: response.status, headers });
      }
      const session = await auth.api.getSession({ headers: request.headers });
      const user = session?.user.emailVerified ? session.user : null;
      if (action === "session") return json({ email: user?.email ?? null, id: user?.id ?? null });
      if (!user) return json({ error: "Sign in to access cloud backups." }, 401);
      return await progress(request, env.DB, user.id);
    } catch {
      return json({ error: "Cloud backup is unavailable right now. Try again shortly." }, 503);
    }
  },
};
