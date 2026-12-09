import { lessons, starterCards } from "./lessons.ts";
import { grade, mockBank, practiceQuestion, type Q } from "./questions.ts";
export const cardCount = starterCards.length + lessons.length;
export type Run = {
  mock: boolean;
  items: string[];
  responses: number[][];
  cursor: number;
  done: boolean;
  end: number;
};
export type State = {
  version: 1;
  lesson: number;
  checks: Record<string, number>;
  due: Record<string, number>;
  runs: Run[];
};
export const fresh = (): State => ({
  version: 1,
  lesson: 1,
  checks: { 0: 0 },
  due: {},
  runs: [],
});
export const questions: Record<string, Q> = Object.fromEntries(
  [
    ...lessons.flatMap((l) => [0, 1, 2].map((t) => practiceQuestion(l.id, t))),
    ...mockBank,
  ].map((q) => [q.id, q]),
);
export function mix<T>(a: T[]): T[] {
  const b = [...a];
  for (let i = b.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [b[i], b[j]] = [b[j], b[i]];
  }
  return b;
}
export function scores(s: State) {
  const a = lessons.map(() => ({ sum: 0, count: 0 }));
  for (const [k, v] of Object.entries(s.checks)) {
    a[+k].sum += Number(v === 0);
    a[+k].count++;
  }
  for (const r of s.runs) {
    if (r.mock && !r.done) continue;
    r.responses.forEach((v, i) => {
      if (r.mock && i % 7 === 6) return;
      const q = questions[r.items[i]];
      a[q.lesson].sum += grade(q, v);
      a[q.lesson].count++;
    });
  }
  return a;
}
export function makeRun(s: State, mock: boolean, priority: number[] = []): Run {
  const stats = scores(s),
    used = new Set<number>(),
    ids: string[] = [];
  if (mock) {
    const shuffled = mix(mockBank);
    const target = [10, 12, 5, 6, 7, 9, 5, 6];
    const scored = mix(
      target.flatMap((n, d) =>
        shuffled.filter((q) => lessons[q.lesson].d === d).slice(0, n),
      ),
    );
    const rest = shuffled.filter((q) => !scored.includes(q));
    let si = 0,
      ui = 0;
    for (let i = 0; i < 70; i++)
      ids.push((i % 7 === 6 ? rest[ui++] : scored[si++]).id);
  } else {
    for (let n = 0; n < 10; n++) {
      const tier = n < 3 ? 0 : n < 7 ? 1 : 2;
      const l =
        n === 0 && s.runs.length === 0
          ? lessons[1]
          : mix(lessons.filter((x) => !used.has(x.id))).sort(
              (a, b) => value(a.id) - value(b.id),
            )[0];
      used.add(l.id);
      ids.push(practiceQuestion(l.id, tier).id);
    }
  }
  function value(i: number) {
    const v = stats[i];
    return (v.count ? v.sum / v.count : 0.6) - (priority.includes(i) ? 2 : 0);
  }
  return {
    mock,
    items: ids,
    responses: [],
    cursor: 0,
    done: false,
    end: mock ? Date.now() + 7200000 : 0,
  };
}
const integer = (n: unknown, min: number, max: number) =>
  typeof n === "number" && Number.isSafeInteger(n) && n >= min && n <= max;
const record = (o: unknown) =>
  o !== null && typeof o === "object" && !Array.isArray(o);
export function valid(s: any): s is State {
  if (
    !record(s) ||
    s.version !== 1 ||
    !integer(s.lesson, 0, 23) ||
    !record(s.checks) ||
    !record(s.due) ||
    !Array.isArray(s.runs)
  )
    return false;
  if (
    !Object.entries(s.checks).every(
      ([k, v]) => String(+k) === k && integer(+k, 0, 23) && integer(v, 0, 2),
    ) ||
    !Object.entries(s.due).every(
      ([k, v]) =>
        String(+k) === k &&
        integer(+k, 0, cardCount - 1) &&
        integer(v, 0, Number.MAX_SAFE_INTEGER),
    )
  )
    return false;
  return s.runs.every(
    (r: any) =>
      record(r) &&
      typeof r.mock === "boolean" &&
      typeof r.done === "boolean" &&
      Array.isArray(r.items) &&
      r.items.length === (r.mock ? 70 : 10) &&
      new Set(r.items).size === r.items.length &&
      r.items.every(
        (id: string) =>
          Object.hasOwn(questions, id) && id.startsWith(r.mock ? "m" : "p"),
      ) &&
      integer(r.cursor, 0, r.items.length - 1) &&
      integer(r.end, 0, Number.MAX_SAFE_INTEGER) &&
      Array.isArray(r.responses) &&
      r.responses.length <= r.items.length &&
      r.responses.length >= r.cursor &&
      r.responses.length <= r.cursor + 1 &&
      r.responses.every((a: any, i: number) => {
        const q = questions[r.items[i]];
        return (
          Array.isArray(a) &&
          a.length === q.key.length &&
          new Set(a).size === a.length &&
          a.every((v: unknown) => integer(v, 0, q.options.length - 1)) &&
          (q.mode !== "pair" ||
            (a.some((v: number) => v < 3) && a.some((v: number) => v >= 3)))
        );
      }),
  );
}
