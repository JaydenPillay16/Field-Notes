import assert from "node:assert/strict";
import { fresh, valid, makeRun, questions, scores } from "./state.ts";
import { lessons, starterCards } from "./lessons.ts";
import { mockBank, grade } from "./questions.ts";
assert.equal(lessons.length, 24);
assert.equal(starterCards.length, 20);
assert.equal(mockBank.length, 70);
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
    const s = fresh(),
      r = makeRun(s, mock);
    s.runs.push(r);
    assert.ok(valid(s));
    assert.equal(r.items.length, mock ? 70 : 10);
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
console.log(
  "Passed curriculum, question keys, partial credit, 60 simulated sessions, progress validation, and mock scoring.",
);
