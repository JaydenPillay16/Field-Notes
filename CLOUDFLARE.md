# Fieldnotes on Cloudflare

The Worker serves the Vite build and the account API from one origin. Cloudflare D1 stores accounts, sessions, and one progress snapshot per account. Cloudflare Email Sending delivers the six-digit sign-in code. A verified email creates an account on first use.

## Local verification

1. Copy `.dev.vars.example` to `.dev.vars`. Generate your own secret with `node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"`.
2. Run `npm run build` and `npx wrangler d1 migrations apply fieldnotes-study --local`.
3. Run `npm run dev:cloudflare` and open the exact origin listed in `FIELDNOTES_ORIGIN`.
4. Choose **Backup** and request a code. Wrangler simulates email sending and prints the path to the local text message. It does not deliver the email to the address.

## Production setup

1. Authenticate Wrangler with `npx wrangler login`. Create `fieldnotes-study` using `npx wrangler d1 create fieldnotes-study`. Replace the placeholder database ID in `wrangler.jsonc` with the returned ID.
2. Onboard a sending domain in Cloudflare Email Sending. Use a verified sender address on that domain for `FIELDNOTES_EMAIL_FROM`. Cloudflare requires the Workers Paid plan to send to arbitrary public recipients.
3. Configure `FIELDNOTES_ORIGIN` as the exact public HTTPS origin of the Worker. Save a fresh production `BETTER_AUTH_SECRET` with `npx wrangler secret put BETTER_AUTH_SECRET`. Set the sender and origin as Worker variables or secrets. Keep all production credentials out of the repository.
4. Run `npm run migrate:cloudflare`, then `npm run deploy:cloudflare`. Test real email delivery, sign-in, save, and restore with a test account before sharing the site.

The portable build can still export and restore progress files. Cloud backups require the Worker origin.

Automatic backup is optional and applies to the current browser. If there is already a cloud copy, save or restore the copy you want to keep before turning it on. Fieldnotes saves changes while you study, retries interrupted saves when you reconnect, and pauses when another device has saved a newer copy. Compare the copies in **Backup** and choose which one to keep to resume. Signing out turns off automatic backup for this browser and keeps its study progress available.

Browser progress is specific to the site’s origin. To move progress from an existing deployment, export its backup file, restore that file on the Cloudflare site, and save the device copy to your account.
