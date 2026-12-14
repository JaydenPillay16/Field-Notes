import assert from "node:assert/strict";
import { expireMocks, fresh, isScored, valid, makeRun, questions, scores } from "./state.ts";
import { domains, lessons, starterCards, weights } from "./lessons.ts";
import { domainNotes } from "./cheat-sheet-content.ts";
import { recallScenarios } from "./cheat-sheet-practice.ts";
import { mockBank, grade } from "./questions.ts";
import sessionEntry from "./api/account/session.js";
import { proxyCloudRequest } from "./vercel-cloud.js";
import { cloudSetupNeeded, proxyIpHeader, proxySecretHeader, sendCodePath, sessionPath } from "./cloud-endpoints.js";
assert.equal(lessons.length, 24);
assert.equal(domainNotes.length, domains.length);
assert.equal(weights.reduce((total, weight) => total + weight, 0), 100);
assert.deepEqual(domainNotes.flatMap(({ objectives }) => objectives.map(({ lesson }) => lesson)), lessons.map(({ id }) => id));
for (const [index, domain] of domainNotes.entries()) {
  assert.ok(domain.objectives.every(({ lesson, points, cue }) => lessons[lesson].d === index && points.length && cue));
  assert.ok(domain.sources.length && domain.sources.every(({ url }) => new URL(url).protocol === "https:"));
  assert.ok(recallScenarios.some(({ lesson }) => lessons[lesson].d === index));
}
assert.equal(starterCards.length, 20);
assert.equal(mockBank.length, 86);
assert.equal(new Set(mockBank.map((item) => item.id)).size, mockBank.length);
assert.equal(scores(fresh()).reduce((total, score) => total + score.count, 0), 0);
for (const q of Object.values(questions)) {
  assert.ok(q.why && q.options.every(Boolean));
  assert.equal(new Set(q.options).size, q.options.length);
  assert.equal(grade(q, q.key), 1);
  assert.equal(
    grade(
      q,
      q.options
        .map((_, i) => i)
        .filter((i) => !q.key.includes(i))
        .slice(0, q.key.length),
    ),
    0,
  );
  if (q.key.length === 2)
    assert.equal(
      grade(q, [q.key[0], q.options.findIndex((_, i) => !q.key.includes(i))]),
      0.5,
    );
}
for (let n = 0; n < 30; n++)
  for (const mock of [false, true]) {
    const s = { ...fresh(), checks: { 0: 0 } },
      r = makeRun(s, mock);
    s.runs.push(r);
    assert.ok(valid(s));
    assert.equal(r.items.length, mock ? 70 : 10);
    if (mock) {
      const counts = Array(8).fill(0);
      const applied = new Set();
      r.items.forEach((id, i) => {
        if (!isScored(r, i)) return;
        const question = questions[id];
        const domain = lessons[question.lesson].d;
        counts[domain]++;
        if (question.options.length >= 4) applied.add(domain);
      });
      assert.deepEqual(counts, [10, 12, 5, 6, 7, 9, 5, 6]);
      assert.equal(applied.size, 8);
      assert.ok(r.items.some((id) => questions[id].mode === "multi"));
      assert.equal(r.unscored.length, 10);
      const retake = makeRun(s, true);
      assert.ok(retake.items.some((id) => !r.items.includes(id)));
    }
    for (let i = 0; i < r.items.length; i++) {
      r.cursor = i;
      r.responses.push(questions[r.items[i]].key);
      assert.ok(valid(s));
    }
    r.done = true;
    assert.ok(valid(JSON.parse(JSON.stringify(s))));
    assert.equal(
      scores(s).reduce((a, b) => a + b.count, 0),
      mock ? 61 : 11,
    );
  }
assert.ok(!valid({ version: 2 }));
assert.ok(!valid({ ...fresh(), lesson: -1 }));
assert.ok(!valid({ ...fresh(), due: { 99: 0 } }));
assert.ok(valid({ ...fresh(), review: { queue: [2, 0], total: 3 }, examDate: "2028-02-29" }));
assert.ok(!valid({ ...fresh(), review: { queue: [1, 1], total: 3 } }));
assert.ok(!valid({ ...fresh(), review: { queue: [99], total: 1 } }));
assert.ok(!valid({ ...fresh(), examDate: "2027-02-29" }));
assert.ok(!valid({ ...fresh(), examDate: "0000-01-01" }));
const clock = 1800000000000;
const timed = { ...makeRun(fresh(), true), end: clock };
const saved = { ...fresh(), runs: [timed, makeRun(fresh(), false)] };
assert.equal(expireMocks(saved, clock - 1), saved);
const expired = expireMocks(saved, clock);
assert.equal(expired.runs[0].done, true);
assert.equal(expired.runs[0].responses, timed.responses);
assert.equal(expired.runs[1], saved.runs[1]);
assert.ok(valid(expired));
const legacy = { ...timed, items: mockBank.slice(0, 70).map((item) => item.id) };
delete legacy.unscored;
assert.ok(valid({ ...fresh(), runs: [legacy] }));
assert.deepEqual(legacy.items.map((_, i) => i).filter((i) => !isScored(legacy, i)), [6, 13, 20, 27, 34, 41, 48, 55, 62, 69]);
assert.ok(!valid({ ...fresh(), runs: [{ ...timed, unscored: Array(10).fill(6) }] }));
const site = "https://fieldnotes.example";
const worker = "https://worker.example";
const settings = {
  FIELDNOTES_ORIGIN: site,
  FIELDNOTES_WORKER_ORIGIN: worker,
  FIELDNOTES_PROXY_SECRET: "a".repeat(64),
};
const previousEnvironment = Object.entries(settings).map(([name]) => [name, process.env[name]]);
const realFetch = globalThis.fetch;
try {
  Object.assign(process.env, settings);
  let forwarded = 0;
  globalThis.fetch = async (url, request) => {
    forwarded++;
    assert.equal(String(url), worker + sendCodePath);
    assert.equal(request.headers.get("Origin"), site);
    assert.equal(request.headers.get("Cookie"), "existing=test");
    assert.equal(request.headers.get(proxyIpHeader), "192.0.2.12");
    assert.equal(request.headers.get(proxySecretHeader), settings.FIELDNOTES_PROXY_SECRET);
    assert.deepEqual(await new Response(request.body).json(), { email: "learner@example.com", type: "sign-in" });
    const headers = new Headers({ "Content-Type": "application/json", "Cache-Control": "public, max-age=900" });
    headers.append("Set-Cookie", "one=test; Secure; HttpOnly; Path=/");
    headers.append("Set-Cookie", "two=test; Secure; HttpOnly; Path=/");
    return new Response('{"ok":true}', { headers, status: 200 });
  };
  assert.equal((await proxyCloudRequest(new Request(site + "/api/unknown"))).status, 404);
  assert.equal((await proxyCloudRequest(new Request(site + sendCodePath, { method: "POST", headers: { Origin: "https://another.example" } }))).status, 403);
  assert.equal((await proxyCloudRequest(new Request(site + sendCodePath, { method: "POST", headers: { Origin: site } }))).status, 503);
  assert.equal(forwarded, 0);
  const sent = await proxyCloudRequest(new Request(site + sendCodePath, {
    method: "POST",
    body: JSON.stringify({ email: "learner@example.com", type: "sign-in" }),
    headers: { Origin: site, Cookie: "existing=test", "Content-Type": "application/json", "x-vercel-forwarded-for": "192.0.2.12" },
  }));
  assert.equal(forwarded, 1);
  assert.equal(sent.headers.get("Cache-Control"), "private, no-store");
  assert.equal(sent.headers.getSetCookie().length, 2);
  assert.deepEqual(await sent.json(), { ok: true });
  delete process.env.FIELDNOTES_WORKER_ORIGIN;
  assert.equal((await sessionEntry.fetch(new Request(site + sessionPath))).status, 403);
  const awaitingSetup = await proxyCloudRequest(new Request(site + sessionPath));
  assert.equal(awaitingSetup.status, 503);
  assert.equal((await awaitingSetup.json()).code, cloudSetupNeeded);
  assert.equal(forwarded, 1);
} finally {
  globalThis.fetch = realFetch;
  for (const [name, value] of previousEnvironment) {
    if (value === undefined) delete process.env[name];
    else process.env[name] = value;
  }
}
console.log(
  "Passed curriculum, question keys, partial credit, 60 simulated sessions, progress validation, mock scoring, and the cloud proxy contract.",
);
