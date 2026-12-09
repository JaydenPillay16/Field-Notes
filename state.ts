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
  unscored?: number[];
};
export type FlashReview = { queue: number[]; total: number };
export type State = {
  version: 1;
  lesson: number;
  checks: Record<string, number>;
  due: Record<string, number>;
  runs: Run[];
  review?: FlashReview;
  examDate?: string;
};
export const fresh = (): State => ({
  version: 1,
  lesson: 0,
  checks: {},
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
export function isScored(run: Run, index: number) {
  return !run.mock || (run.unscored ? !run.unscored.includes(index) : index % 7 !== 6);
}

export function expireMocks(state: State, now: number): State {
  if (!state.runs.some((run) => run.mock && !run.done && run.end <= now)) return state;
  return {
    ...state,
    runs: state.runs.map((run) =>
      run.mock && !run.done && run.end <= now ? { ...run, done: true } : run,
    ),
  };
}

export function validExamDate(value: unknown): value is string {
  if (typeof value !== "string" || value.startsWith("0000") || !/^[0-9]{4}-[0-9]{2}-[0-9]{2}$/.test(value)) return false;
  const day = new Date(value + "T00:00:00Z");
  return Number.isFinite(day.getTime()) && day.toISOString().slice(0, 10) === value;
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
      if (!isScored(r, i)) return;
      const q = questions[r.items[i]];
      a[q.lesson].sum += grade(q, v);
      a[q.lesson].count++;
    });
  }
  return a;
}
export function makeRun(s: State, mock: boolean, priority: number[] = []): Run {
  const run: Run = { mock, items: [], responses: [], cursor: 0, done: false, end: 0 };
  if (mock) {
    const previous = new Set(s.runs.filter((round) => round.mock).at(-1)?.items);
    const bank = mix(mockBank).sort((a, b) => Number(previous.has(a.id)) - Number(previous.has(b.id)));
    const target = [10, 12, 5, 6, 7, 9, 5, 6];
    const scored = target.flatMap((count, domain) => {
      const items = bank.filter((q) => lessons[q.lesson].d === domain);
      const caseQuestion = items.find((q) => q.options.length >= 4) ?? items[0];
      return [caseQuestion, ...items.filter((q) => q !== caseQuestion).slice(0, count - 1)];
    });
    const unscored = bank.filter((q) => !scored.includes(q)).slice(0, 10);
    const form = mix([...scored, ...unscored]);
    run.items = form.map((q) => q.id);
    run.unscored = form.flatMap((q, index) => unscored.includes(q) ? [index] : []);
    run.end = Date.now() + 120 * 60 * 1000;
    return run;
  }

  const stats = scores(s);
  const used = new Set<number>();
  for (let n = 0; n < 10; n++) {
    const tier = n < 3 ? 0 : n < 7 ? 1 : 2;
    const l = n === 0 && s.runs.length === 0 ? lessons[1]
      : mix(lessons.filter((x) => !used.has(x.id))).sort((a, b) => value(a.id) - value(b.id))[0];
    used.add(l.id);
    run.items.push(practiceQuestion(l.id, tier).id);
  }

  function value(i: number) {
    const v = stats[i];
    return (v.count ? v.sum / v.count : 0.6) - (priority.includes(i) ? 2 : 0);
  }
  return run;
}
const integer = (n: unknown, min: number, max: number) =>
  typeof n === "number" && Number.isSafeInteger(n) && n >= min && n <= max;
const record = (o: unknown) =>
  o !== null && typeof o === "object" && !Array.isArray(o);
function validReview(value: any): value is FlashReview {
  return record(value) && integer(value.total, 1, cardCount) &&
    Array.isArray(value.queue) && value.queue.length <= value.total &&
    new Set(value.queue).size === value.queue.length &&
    value.queue.every((id: unknown) => integer(id, 0, cardCount - 1));
}
export function valid(s: any): s is State {
  if (
    !record(s) ||
    s.version !== 1 ||
    !integer(s.lesson, 0, 23) ||
    !record(s.checks) ||
    !record(s.due) ||
    !Array.isArray(s.runs) ||
    (s.review !== undefined && !validReview(s.review)) ||
    (s.examDate !== undefined && !validExamDate(s.examDate))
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
      (r.unscored === undefined || (r.mock && Array.isArray(r.unscored) &&
        r.unscored.length === 10 && new Set(r.unscored).size === 10 &&
        r.unscored.every((index: unknown) => integer(index, 0, r.items.length - 1)))) &&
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
