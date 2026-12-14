import { Pool } from "pg";
import { betterAuth } from "better-auth";
import { createHmac } from "node:crypto";

export const site = "https://field-notes-teal.vercel.app";
export function setup() {
  const url = process.env.DATABASE_URL;
  if (!url || !new URL(url).password) throw new Error("Database unavailable");
  const database = new Pool({ connectionString: url, max: 3, connectionTimeoutMillis: 8000 });
  const secret = process.env.BETTER_AUTH_SECRET ||
    createHmac("sha256", new URL(url).password).update("fieldnotes/session/v1").digest("hex");
  const auth = betterAuth({
    database, secret, baseURL: site, trustedOrigins: [site],
    emailAndPassword: { enabled: true, minPasswordLength: 12, maxPasswordLength: 128 },
    advanced: { useSecureCookies: true, cookiePrefix: "fieldnotes", ipAddress: { ipAddressHeaders: ["x-vercel-forwarded-for"] },
      defaultCookieAttributes: { httpOnly: true, secure: true, sameSite: "lax" } },
    rateLimit: { enabled: true, storage: "database", window: 60, max: 20,
      customRules: { "/sign-up/email": { window: 60, max: 5 }, "/sign-in/email": { window: 60, max: 8 } } }
  });
  return { database, auth };
}
