import { setup, site } from "./fieldnotes-db.js";
import { valid } from "./state.ts";
import { isIP } from "node:net";

let service: ReturnType<typeof setup> | undefined;
function reply(data: unknown, status = 200) {
  return Response.json(data, {status, headers: {"Cache-Control":"private, no-store","X-Content-Type-Options":"nosniff"}});
}
const fail = (error: string, status: number) => reply({error}, status);

async function body(request: Request, limit: number) {
  if (request.headers.get("content-type")?.split(";")[0].trim() !== "application/json" || !request.body) return null;
  const reader = request.body.getReader();
  const decoder = new TextDecoder();
  let size = 0, text = "";
  try {
    for (;;) {
      const {done,value} = await reader.read();
      if (done) break;
      if ((size += value.length) > limit) { await reader.cancel(); return null; }
      text += decoder.decode(value,{stream:true});
    }
    return JSON.parse(text + decoder.decode());
  } catch { return null; }
}

export async function handle(request: Request) {
  const url = new URL(request.url);
  const path = url.pathname;
  const method = request.method;
  if (url.origin !== site || (method !== "GET" && request.headers.get("origin") !== site))
    return fail("Request denied.",403);
  try {
    const {auth,database} = service ??= setup();
    if (method === "POST" && ["/api/auth/sign-up/email","/api/auth/sign-in/email","/api/auth/sign-out"].includes(path)) {
      const ip = request.headers.get("x-vercel-forwarded-for")?.trim() ?? "";
      if (!isIP(ip)) return fail("Sign-in unavailable.",503);
      const headers = new Headers({"content-type":"application/json",origin:site,"x-vercel-forwarded-for":ip,cookie:request.headers.get("cookie") ?? ""});
      let data = {};
      if (!path.endsWith("sign-out")) {
        const input = await body(request,4096);
        const name = typeof input?.username === "string" ? input.username.trim().toLowerCase() : "";
        if (!/^[a-z0-9_]{3,32}$/.test(name) || typeof input.password !== "string" || input.password.length < 12 || input.password.length > 128)
          return fail("Check your username and password length.",400);
        // Internal identifiers only. No ownership of a real email address is implied.
        data = {name, email:name+"@accounts.fieldnotes.invalid",password:input.password};
      }
      const response = await auth.handler(new Request(site+path,{method,headers,body:JSON.stringify(data)}));
      if (!response.ok) return fail(path.includes("sign-up") ? "Could not create account. Try a different username." : "Check your username and password.",response.status === 429 ? 429 : 400);
      const result = reply({success:true});
      for (const cookie of response.headers.getSetCookie()) result.headers.append("Set-Cookie",cookie);
      return result;
    }
    const user = (await auth.api.getSession({headers:request.headers}))?.user;
    if (path === "/api/account/session" && method === "GET") return reply({id:user?.id ?? null,username:user?.name ?? null});
    if (!user) return fail("Sign in to access progress.",401);
    if (path !== "/api/progress") return fail("Not found.",404);
    const account = user.id;
    if (method === "GET") {
      const {rows} = await database.query('SELECT snapshot,revision,saved_at AS "savedAt" FROM study_backup WHERE user_id=$1',[account]);
      return reply({account,backup:rows[0] ?? null});
    }
    if (method !== "PUT") return fail("Method unavailable.",405);
    const input = await body(request,524288);
    if (input?.account !== account) return fail("Account changed. Reload this page.",403);
    const {snapshot,revision} = input;
    if (!valid(snapshot) || !Number.isSafeInteger(revision) || revision < 0) return fail("Invalid progress.",400);
    const {rows} = revision === 0
      ? await database.query('INSERT INTO study_backup(user_id,snapshot,revision) VALUES ($1,$2,1) ON CONFLICT DO NOTHING RETURNING revision,saved_at AS "savedAt"',[account,snapshot])
      : await database.query('UPDATE study_backup SET snapshot=$2,revision=revision+1,saved_at=now() WHERE user_id=$1 AND revision=$3 RETURNING revision,saved_at AS "savedAt"',[account,snapshot,revision]);
    return rows.length ? reply({backup:{snapshot,...rows[0]}}) : fail("Newer progress exists. Refresh your backup.",409);
  } catch { return fail("Cloud backup is unavailable. Please retry shortly.",503); }
}
