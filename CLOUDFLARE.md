# Fieldnotes on Cloudflare

Vercel serves the public site and forwards its account and progress requests to the Cloudflare Worker. Cloudflare D1 stores accounts, sessions, and one progress snapshot per account. Cloudflare Email Sending delivers the six-digit sign-in code. A verified email creates an account on first use.

## Local verification

1. Copy `.dev.vars.example` to `.dev.vars`. Generate your own secret with `node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"`.
2. Run `npm run build` and `npx wrangler d1 migrations apply fieldnotes-study --local`.
3. Run `npm run dev:cloudflare` and open the exact origin listed in `FIELDNOTES_ORIGIN`.
4. Choose **Backup** and request a code. Wrangler simulates email sending and prints the path to the local text message. It does not deliver the email to the address.

## Production setup

1. Authenticate Wrangler with `npx wrangler login`. Create `fieldnotes-study` using `npx wrangler d1 create fieldnotes-study`. Replace the placeholder database ID in `wrangler.jsonc` with the returned ID.
2. Onboard a sending domain in Cloudflare Email Sending. Use a verified sender address on that domain for `FIELDNOTES_EMAIL_FROM`. Cloudflare requires the Workers Paid plan to send to arbitrary public recipients.
3. Set `FIELDNOTES_ORIGIN` to the existing public Vercel HTTPS origin, with no trailing slash. Configure `FIELDNOTES_EMAIL_FROM` for the Worker and save a fresh production `BETTER_AUTH_SECRET` with `npx wrangler secret put BETTER_AUTH_SECRET`.
4. Generate a separate random 32-byte hex value. Set it as `FIELDNOTES_PROXY_SECRET` with `npx wrangler secret put FIELDNOTES_PROXY_SECRET`. In Vercel's production environment, configure the same `FIELDNOTES_PROXY_SECRET` and `FIELDNOTES_ORIGIN`, plus `FIELDNOTES_WORKER_ORIGIN` set to the Worker's HTTPS origin. Keep the secrets in their respective provider settings.
5. Run `npm run migrate:cloudflare` and `npm run deploy:cloudflare`, then redeploy Vercel with the production environment values. Verify real email delivery, sign-in, save, and restore from the Vercel site using a test account. When the proxy secret is configured, the Worker accepts account requests through Vercel and preserves each visitor's rate limit.

For a standalone Cloudflare installation, set `FIELDNOTES_ORIGIN` to the Worker's public origin and omit `FIELDNOTES_PROXY_SECRET`. The portable build supports file export and restore.

Automatic backup is optional and applies to the current browser. If there is already a cloud copy, save or restore the copy you want to keep before turning it on. Fieldnotes saves changes while you study, retries interrupted saves when you reconnect, and pauses when another device has saved a newer copy. Compare the copies in **Backup** and choose which one to keep to resume. Signing out turns off automatic backup for this browser and keeps its study progress available.

The Vercel integration preserves the existing site origin and its browser progress. When moving to a different hostname, use file export and restore to transfer your progress.
