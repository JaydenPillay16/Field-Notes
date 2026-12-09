import Primer from "./Primer";
import BrandMark from "./BrandMark";
import { resources } from "./resources";
import { annotations } from "./annotations";
import React, { useEffect, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  BookOpen,
  NotebookPen,
  House,
  NotebookTabs,
  Library,
  Layers,
  ClipboardCheck,
  ListChecks,
  BookMarked,
  BookText,
  Compass,
  Clock3,
  Check,
  Menu,
  X,
  Flag,
  RotateCcw,
  Download,
  Upload,
  Play,
  PanelLeft,
  GraduationCap,
  FileText,
} from "lucide-react";
import "@fontsource-variable/source-sans-3/index.css";
import "@fontsource/ibm-plex-mono/latin-400.css";
import "./style.css";
import Terrain, { loopSteps } from "./Terrain";
import { lessons, domains, weights, starterCards, guide } from "./lessons";
import {
  fresh,
  makeRun,
  questions,
  scores,
  valid,
  type State,
  type Run,
} from "./state";
import { grade } from "./questions";
const pages = [
  "Study desk",
  "Syllabus",
  "Flashcards",
  "Practice",
  "Cheat sheet",
  "Resources",
] as const;
type Page = (typeof pages)[number];
const icons = [
  House,
  NotebookTabs,
  Layers,
  ListChecks,
  BookText,
  Compass,
];
const focusDomains = weights
  .map((weight, index) => ({ weight, index }))
  .sort((a, b) => b.weight - a.weight)
  .slice(0, 3);
const key = "fieldnotes.ccdv.v1";
function load() {
  try {
    const v = JSON.parse(localStorage.getItem(key) || "null");
    if (valid(v)) return v;
  } catch {}
  return fresh();
}
function App() {
  const [s, set] = useState<State>(load),
    [page, p] = useState<Page>("Study desk"),
    [mobile, menu] = useState(false),
    [lessonOpen, open] = useState(false),
    [runId, run] = useState<number | null>(null),
    [notice, msg] = useState(""),
    [backup, settings] = useState(false),
    [mapStep, setMapStep] = useState(0),
    [filter, domain] = useState(-1),
    [resourceDomain, selectResource] = useState(-1);
  const file = useRef<HTMLInputElement>(null),
    heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(s));
    } catch {
      msg(
        "Browser storage is unavailable. Export a backup to keep this session.",
      );
    }
  }, [s]);
  const goto = (v: Page) => {
    p(v);
    menu(false);
    open(false);
    run(null);
    settings(false);
    window.scrollTo(0, 0);
    requestAnimationFrame(() => heading.current?.focus());
  };
  const read = (i: number) => {
    goto("Syllabus");
    set((a) => ({ ...a, lesson: i }));
    open(true);
  };
  const take = (i: number) => {
    goto("Practice");
    run(i);
  };
  const start = (mock: boolean) => {
    const i = s.runs.findIndex((r) => r.mock === mock && !r.done);
    if (i >= 0) return take(i);
    set({ ...s, runs: [...s.runs, makeRun(s, mock)] });
    take(s.runs.length);
  };
  const current = lessons[s.lesson],
    active = s.runs.findIndex((r) => !r.done),
    stats = scores(s),
    tested = stats
      .map((v, i) => ({ ...v, i }))
      .filter((v) => v.count)
      .sort((a, b) => a.sum / a.count - b.sum / b.count);
  const completed = Object.entries(s.checks).filter(([, v]) => v === 0).length,
    next = lessons.find((l) => s.checks[l.id] !== 0),
    review = tested.find((v) => v.sum < v.count),
    cards = [
      ...starterCards.map(([front, back], id) => ({ id, front, back })),
      ...lessons
        .filter((l) => Object.hasOwn(s.checks, l.id) || l.id === s.lesson)
        .map((l) => ({
          id: 20 + l.id,
          front: l.prompt,
          back: l.choices[0] + ". " + l.body,
        })),
    ],
    due = cards.filter((c) => (s.due[c.id] || 0) <= Date.now());
  const today = new Date();
  const daysToExam = Math.max(
    0,
    Math.ceil(
      (Date.UTC(2026, 11, 31) -
        Date.UTC(today.getFullYear(), today.getMonth(), today.getDate())) /
        86400000,
    ),
  );
  function exportFile() {
    const u = URL.createObjectURL(
      new Blob([JSON.stringify(s)], { type: "application/json" }),
    );
    const a = document.createElement("a");
    a.href = u;
    a.download = "fieldnotes-progress.json";
    a.click();
    setTimeout(() => URL.revokeObjectURL(u), 500);
  }
  async function restore(f?: File) {
    if (!f) return;
    try {
      const v = JSON.parse(await f.text());
      if (!valid(v)) throw Error();
      if (
        window.confirm(
          "Replace this browser’s progress with the selected backup?",
        )
      ) {
        set(v);
        goto("Study desk");
        msg("Progress restored.");
      }
    } catch {
      msg("This backup is invalid. Choose a Fieldnotes progress JSON file.");
    }
    if (file.current) file.current.value = "";
  }
  return (
    <div className="shell">
      <a className="skip-link" href="#main-content">
        Skip to content
      </a>
      <button
        className="mobile-bar"
        onClick={() => menu(!mobile)}
        aria-expanded={mobile}
        aria-controls="study-navigation"
      >
        <BrandMark /> Fieldnotes {mobile ? <X /> : <Menu />}
      </button>
      <aside
        id="study-navigation"
        className={mobile ? "sidebar shown" : "sidebar"}
      >
        <button
          className="brand"
          onClick={() => goto("Study desk")}
          aria-label="Fieldnotes home"
        >
          <BrandMark />
          Fieldnotes
        </button>
        <nav aria-label="Main navigation">
          {pages.map((v, i) => {
            const I = icons[i];
            return (
              <button
                key={v}
                aria-current={v === page ? "page" : undefined}
                className={v === page ? "active" : ""}
                onClick={() => goto(v)}
              >
                <span className="nav-icon">
                  <I aria-hidden="true" size={19} strokeWidth={1.8} />
                </span>
                {v}
              </button>
            );
          })}
        </nav>
        <button
          className="quiet backup"
          onClick={() => {
            settings(!backup);
            menu(false);
          }}
        >
          <PanelLeft size={16} />
          Progress backup
        </button>
      </aside>
      <main id="main-content" tabIndex={-1}>
        <div className="utility">
          <span>Claude Developer Foundations</span>
          <span className="exam-date">
            <span className="deadline-icon"><Flag aria-hidden="true" size={14} strokeWidth={2} /></span>{" "}
            <time
              dateTime="2026-12-31"
              aria-label="Exam deadline, 31 December 2026"
            >
              31 December 2026
            </time>
            <span className="exam-days">{daysToExam} days away</span>
          </span>
        </div>
        {backup && (
          <section className="backupbox">
            <h2>Progress backup</h2>
            <p>
              Your progress is saved in this browser. Export a copy to move it
              to another device.
            </p>
            <button onClick={exportFile}>
              <Download /> Export backup
            </button>{" "}
            <button onClick={() => file.current?.click()}>
              <Upload /> Restore backup
            </button>
            <button onClick={() => settings(false)}>Close</button>
            <input
              hidden
              type="file"
              ref={file}
              accept=".json"
              onChange={(e) => restore(e.target.files?.[0])}
            />
          </section>
        )}
        {notice && (
          <p role="status" className="notice">
            {notice} <button onClick={() => msg("")}>Dismiss</button>
          </p>
        )}
        <header className="pagehead">
          <h1 tabIndex={-1} ref={heading}>
            {lessonOpen
              ? current.title
              : page === "Practice" && runId !== null
                ? s.runs[runId].mock
                  ? "Timed mock"
                  : "Practice round"
                : page === "Study desk"
                  ? "Your study desk"
                  : page}
          </h1>
          <p>
            {lessonOpen
              ? domains[current.d]
              : {
                  "Study desk":
                    "Pick up where you left off in your certification field guide.",
                  Syllabus:
                    "Eight domains, 24 objectives. Choose a lesson to study.",
                  Flashcards:
                    "Recall the answer, reveal it, then choose when to review.",
                  Practice: "Build confidence one scenario at a time.",
                  "Cheat sheet":
                    "Your five-minute review before a practice round.",
                  Resources:
                    "Official guides and videos, selected for the topics you’re studying.",
                }[page]}
          </p>
        </header>
        {page === "Study desk" && (
          <>
            <section className="hero">
              <div className="hero-copy">
                <h2>{active >= 0 ? "Resume your practice" : current.title}</h2>
                <span className="hero-meta">
                  {active >= 0 ? "Practice in progress" : domains[current.d]}
                </span>
                <p>
                  {active >= 0
                    ? "Your answers are saved. Continue from the question you last saw."
                    : current.id === 1
                      ? "Follow a tool call from decision to result, and learn how an agent knows when to stop."
                      : current.body.split(". ")[0] + "."}
                </p>
                <button
                  className="primary"
                  onClick={() => (active >= 0 ? take(active) : read(s.lesson))}
                >
                  <BookOpen aria-hidden="true" size={17} />
                  {active >= 0 ? "Continue practice" : "Continue lesson"}
                </button>
              </div>
              <div
                className="map-art"
                role="group"
                aria-label="Explore the agent loop"
              >
                <Terrain step={mapStep} />
                <div className="map-controls">
                  {(active >= 0 || current.id !== 1) && (
                    <p className="map-title">Explore the agent loop</p>
                  )}
                  <div className="map-switch">
                    {loopSteps.map(([name], i) => (
                      <button
                        key={name}
                        aria-pressed={i === mapStep}
                        onClick={() => setMapStep(i)}
                      >
                        <span aria-hidden="true">{i + 1}</span>
                        {name}
                      </button>
                    ))}
                  </div>
                  <p className="map-note" aria-live="polite">
                    {loopSteps[mapStep][1]}
                  </p>
                </div>
              </div>
            </section>
            <div className="sectionhead">
              <h2>Study tools</h2>
            </div>
            <div className="tools">
              {(
                [
                  [
                    Layers,
                    "Flashcards",
                    due.length + " cards ready for review",
                    "peach",
                  ],
                  [
                    ClipboardCheck,
                    "Practice",
                    "10 questions per round",
                    "lavender",
                  ],
                  [BookMarked, "Cheat sheet", "5-minute exam review", "honey"],
                ] as const
              ).map(([I, t, sub, c], index) => (
                <button className={"tool " + c} key={t} onClick={() => goto(t)}>
                  <span className="tool-number" aria-hidden="true">0{index + 1}</span>
                  <span className="iconbox">
                    <I aria-hidden="true" size={24} strokeWidth={1.8} />
                  </span>
                  <strong>{t}</strong>
                  <span>{sub}</span>
                </button>
              ))}
            </div>
            <div className="desk-overview">
              <section className="desk-panel">
                <div className="sectionhead">
                  <h2>Highest-weighted domains</h2>
                  <button
                    className="quiet"
                    onClick={() => {
                      domain(-1);
                      goto("Syllabus");
                    }}
                  >
                    View all domains
                  </button>
                </div>
                {focusDomains.map(({ index, weight }) => (
                  <button
                    className="domainrow"
                    key={index}
                    onClick={() => {
                      goto("Syllabus");
                      domain(index);
                    }}
                  >
                    <span className="num">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <strong>{domains[index]}</strong>
                    <span className="domain-meter" aria-hidden="true">
                      <i style={{ width: `${weight * 4}%` }} />
                    </span>
                    <span
                      className="domain-weight"
                      aria-label={`${weight}% of exam`}
                    >
                      {weight}%
                    </span>
                  </button>
                ))}
              </section>
              <section className="desk-panel progress-panel">
                <h2>Your progress</h2>
                <div className="progress-total">
                  <div className="progress-ring" style={{ "--progress": `${Math.round((100 * completed) / lessons.length)}%` } as React.CSSProperties}>
                    <span>{completed}</span>
                  </div>
                  <div className="progress-summary">
                    <strong>{completed} <span>/ {lessons.length}</span></strong>
                    objectives checked
                  </div>
                </div>
                <progress
                  aria-label="Objectives checked"
                  value={completed}
                  max={lessons.length}
                />
                {next && (
                  <button
                    className="progress-link"
                    onClick={() => read(next.id)}
                  >
                    <BookOpen aria-hidden="true" />{" "}
                    <span>
                      Next objective<strong>{next.title}</strong>
                    </span>
                  </button>
                )}
                {review && (
                  <button
                    className="progress-link"
                    onClick={() => read(review.i)}
                  >
                    <RotateCcw aria-hidden="true" />{" "}
                    <span>
                      Review this topic
                      <strong>{lessons[review.i].title}</strong>
                    </span>
                  </button>
                )}
              </section>
            </div>
          </>
        )}
        {page === "Syllabus" &&
          (lessonOpen ? (
            <Lesson
              key={current.id}
              s={s}
              set={set}
              read={read}
              back={() => open(false)}
            />
          ) : (
            <>
              <Primer />
              <label className="select">
                Chapter{" "}
                <select
                  value={filter}
                  onChange={(e) => domain(+e.target.value)}
                >
                  <option value={-1}>All domains</option>
                  {domains.map((d, i) => (
                    <option key={d} value={i}>
                      {d}
                    </option>
                  ))}
                </select>
              </label>
              {domains.map(
                (d, i) =>
                  (filter === -1 || filter === i) && (
                    <section className="chapter" key={d}>
                      <div className="sectionhead">
                        <h2>
                          {i + 1}. {d}
                        </h2>
                        <span>{weights[i]}% of exam</span>
                      </div>
                      {lessons
                        .filter((l) => l.d === i)
                        .map((l) => (
                          <button
                            className="domainrow"
                            key={l.id}
                            onClick={() => read(l.id)}
                          >
                            <BookOpen size={17} />
                            <strong>{l.title}</strong>
                            <span>
                              {s.checks[l.id] === 0
                                ? "Checked"
                                : l.id === s.lesson
                                  ? "In progress"
                                  : "Study"}
                            </span>
                          </button>
                        ))}
                    </section>
                  ),
              )}
            </>
          ))}
        {page === "Flashcards" && <Cards cards={cards} s={s} set={set} />}
        {page === "Cheat sheet" && <Cheat read={read} />}
        {page === "Resources" && (
          <>
            <label className="select">
              Topic{" "}
              <select
                value={resourceDomain}
                onChange={(e) => selectResource(+e.target.value)}
              >
                <option value={-1}>All domains</option>
                {domains.map((d, i) => (
                  <option key={d} value={i}>
                    {d}
                  </option>
                ))}
              </select>
            </label>
            <div className="resource-list">
              {resources
                .filter(
                  (v) =>
                    resourceDomain === -1 || v.domains.includes(resourceDomain),
                )
                .map((v) => (
                  <a
                    href={v.url}
                    target="_blank"
                    rel="noreferrer"
                    key={v.title}
                  >
                    <span className={"resource-icon" + (v.video ? " video-icon" : " document-icon")}>
                      {v.video ? <Play aria-hidden="true" /> : <FileText aria-hidden="true" />}
                    </span>
                    <div>
                      <strong>{v.title}</strong>
                      <p>{v.why}</p>
                    </div>
                    <span>{v.video ? "YouTube" : "Read"}</span>
                  </a>
                ))}
            </div>
          </>
        )}
        {page === "Practice" &&
          (runId === null ? (
            <>
              <div className="practicegrid">
                {[false, true].map((m) => (
                  <section
                    className={
                      m
                        ? "panel honey practice-mode"
                        : "panel lavender practice-mode"
                    }
                    key={+m}
                  >
                    <span className="iconbox">
                      {m ? (
                        <Clock3 aria-hidden="true" />
                      ) : (
                        <GraduationCap aria-hidden="true" />
                      )}
                    </span>
                    <h2>{m ? "Timed mock" : "Ten-question challenge"}</h2>
                    <p>
                      {m
                        ? "70 original scenarios in 120 minutes. Review feedback after finishing."
                        : "Start easy, then choose actions and reasons in progressively harder scenarios."}
                    </p>
                    <button className="primary" onClick={() => start(m)}>
                      {s.runs.some((r) => r.mock === m && !r.done)
                        ? "Resume"
                        : m
                          ? "Start timed mock"
                          : "Start challenge"}
                    </button>
                  </section>
                ))}
              </div>
              <p className="benchmark">
                Your study target is 85% on representative practice across
                domains. The exam uses a scaled passing score of 720.
              </p>
              <h2>Study history</h2>
              {s.runs.length === 0 ? (
                <p>Your completed rounds will appear here.</p>
              ) : (
                s.runs.map((r, i) => (
                  <button key={i} className="domainrow" onClick={() => take(i)}>
                    <ClipboardCheck />
                    <strong>
                      {r.mock ? "Timed mock" : "Practice round"} {i + 1}
                    </strong>
                    <span>{r.done ? "Review results" : "Resume"}</span>
                  </button>
                ))
              )}
            </>
          ) : (
            <Quiz
              key={runId}
              r={s.runs[runId]}
              update={(r) =>
                set((v) => ({
                  ...v,
                  runs: v.runs.map((old, i) => (i === runId ? r : old)),
                }))
              }
              read={read}
              again={() => {
                set((v) => ({
                  ...v,
                  runs: [
                    ...v.runs,
                    makeRun(
                      v,
                      false,
                      v.runs[runId].items
                        .filter(
                          (id, i) =>
                            !v.runs[runId].responses[i] ||
                            grade(questions[id], v.runs[runId].responses[i]) <
                              1,
                        )
                        .map((id) => questions[id].lesson),
                    ),
                  ],
                }));
                run(s.runs.length);
              }}
            />
          ))}
        <footer>
          <BookOpen size={15} /> Fieldnotes{" "}
          <span>Claude Developer Foundations</span>
        </footer>
      </main>
    </div>
  );
}
type Shared = { s: State; set: React.Dispatch<React.SetStateAction<State>> };
function Lesson({
  s,
  set,
  read,
  back,
}: Shared & { read: (id: number) => void; back: () => void }) {
  const l = lessons[s.lesson],
    [step, go] = useState(0),
    [choice, choose] = useState<number | undefined>(s.checks[l.id]);
  const order = [(l.id + 1) % 3, (l.id + 2) % 3, l.id % 3];
  return (
    <article className="reading">
      <button className="quiet" onClick={back}>
        <Library size={16} />
        All lessons
      </button>
      <p className="lead">{l.body}</p>
      <h2>In practice</h2>
      <p>{l.example}</p>
      <div className="diagram">
        <h3>Step through the process</h3>
        <div className="steps">
          {l.steps.map((v, i) => (
            <button key={v} aria-pressed={step === i} onClick={() => go(i)}>
              <small>{i + 1}</small>
              {v}
            </button>
          ))}
        </div>
        <p aria-live="polite" key={step}>
          {annotations[l.id][step]}
        </p>
      </div>
      <aside className="sticky">
        <NotebookPen size={19} />
        <span>
          <strong>Field note</strong>
          {l.choices[0]}.
        </span>
      </aside>
      <h2>Knowledge check</h2>
      <p>
        {l.id === 1
          ? "An agent has the correct customer record but keeps repeating the lookup. What should the harness do?"
          : l.prompt}
      </p>
      {order.map((i) => (
        <button
          key={i}
          className={"option " + (choice === i ? "selected" : "")}
          onClick={() => {
            choose(i);
            set((a) => ({ ...a, checks: { ...a.checks, [l.id]: i } }));
          }}
        >
          {l.id === 1
            ? [
                "Stop when the goal is met and enforce an iteration limit",
                "Keep retrying until the output budget is exhausted",
                "Enable caching for repeated requests",
              ][i]
            : l.choices[i]}
        </button>
      ))}
      {choice !== undefined && (
        <div
          role="status"
          className="feedback"
          data-result={choice === 0 ? "correct" : "incorrect"}
        >
          <strong>{choice === 0 ? "Correct" : "Incorrect"}</strong>
          <p>
            {l.id === 1
              ? "The harness checks the successful result and exits the loop. A maximum iteration count also bounds failed attempts."
              : l.body}
          </p>
        </div>
      )}
      <div className="actions">
        {l.id < 23 && (
          <button className="primary" onClick={() => read(l.id + 1)}>
            Next lesson
          </button>
        )}
        <a
          href={guide + "#page=" + [4, 5, 5, 6, 6, 7, 7, 8][l.d]}
          target="_blank"
          rel="noreferrer"
        >
          Exam objective
        </a>
      </div>
    </article>
  );
}
function Cards({
  cards,
  s,
  set,
}: Shared & { cards: { id: number; front: string; back: string }[] }) {
  const [queue, queueSet] = useState(() =>
      cards.filter((c) => (s.due[c.id] || 0) <= Date.now()).map((c) => c.id),
    ),
    [show, flip] = useState(false);
  const c = cards.find((x) => x.id === queue[0]);
  function rate(days: number) {
    if (!c) return;
    set((a) => ({
      ...a,
      due: { ...a.due, [c.id]: days ? Date.now() + days * 86400000 : 0 },
    }));
    queueSet(days ? queue.slice(1) : [...queue.slice(1), c.id]);
    flip(false);
  }
  return c ? (
    <div className="reading">
      <div className="flash">
        <Layers />
        <span>{queue.length} in this review</span>
        <h2>{c.front}</h2>
        {show ? (
          <p className="reveal">{c.back}</p>
        ) : (
          <button className="cream" onClick={() => flip(true)}>
            Reveal answer
          </button>
        )}
      </div>
      {show && (
        <div className="actions">
          <button onClick={() => rate(0)}>Again</button>
          <button onClick={() => rate(1)}>Tomorrow</button>
          <button onClick={() => rate(7)}>In a week</button>
        </div>
      )}
    </div>
  ) : (
    <section className="panel">
      <Check />
      <h2>Review complete</h2>
      <p>Your next review dates are saved.</p>
      <button onClick={() => queueSet(cards.map((x) => x.id))}>
        Review all cards
      </button>
    </section>
  );
}
function Quiz({
  r,
  update,
  read,
  again,
}: {
  r: Run;
  update: (v: Run) => void;
  read: (i: number) => void;
  again: () => void;
}) {
  const [sel, pick] = useState<number[]>([]),
    [now, tick] = useState(Date.now);
  useEffect(() => {
    if (!r.mock || r.done) return;
    const id = setInterval(() => tick(Date.now()), 1000);
    return () => clearInterval(id);
  }, [r.mock, r.done]);
  useEffect(() => {
    if (r.mock && !r.done && now >= r.end) update({ ...r, done: true });
  }, [now, r.end, r.done]);
  const q = questions[r.items[r.cursor]],
    ans = r.responses[r.cursor],
    v = ans ?? sel;
  const score = ans ? grade(q, ans) : 0;
  const label = (v: number) =>
    v === 1 ? "Correct" : v === 0 ? "Incorrect" : "Partially correct";
  const result = (i: number) => {
    const a = r.responses[i];
    return a ? grade(questions[r.items[i]], a) : 0;
  };
  if (r.done) {
    const scored = r.items
        .map((_, i) => i)
        .filter((i) => !r.mock || i % 7 !== 6),
      pct = Math.round(
        (100 * scored.reduce((n, i) => n + result(i), 0)) / scored.length,
      );
    return (
      <section className="result-screen">
        <h2>Round complete</h2>
        <p className="lead result-score">
          {pct}% practice accuracy across {scored.length} scored scenarios.
        </p>
        <button className="primary" onClick={again}>
          Practice these topics
        </button>
        <h3>Domain accuracy</h3>
        <div className="result-domains">
          {domains.map((d, n) => {
            const ids = scored.filter(
              (i) => lessons[questions[r.items[i]].lesson].d === n,
            );
            if (!ids.length) return null;
            const pct = Math.round(
              (100 * ids.reduce((a, i) => a + result(i), 0)) / ids.length,
            );
            return (
              <div className="result-domain" key={d}>
                <span>{d}</span>
                <strong>{pct}%</strong>
                <progress aria-label={`${d} accuracy`} value={pct} max={100} />
              </div>
            );
          })}
        </div>
        <h3>Answer review</h3>
        {r.items.map((id, i) => {
          const x = questions[id];
          return (
            <details key={id}>
              <summary>
                Question {i + 1} ·{" "}
                {r.responses[i] ? label(result(i)) : "Unanswered"}
              </summary>
              <p>{x.text}</p>
              <p>
                Your answer:{" "}
                {r.responses[i]?.map((k) => x.options[k]).join(" / ") ||
                  "Unanswered"}
              </p>
              <p>Expected: {x.key.map((k) => x.options[k]).join(" / ")}</p>
              <p>{x.why}</p>
              <button onClick={() => read(x.lesson)}>
                Review {lessons[x.lesson].title}
              </button>
            </details>
          );
        })}
      </section>
    );
  }
  function next() {
    pick([]);
    update(
      r.cursor === r.items.length - 1
        ? { ...r, done: true }
        : { ...r, cursor: r.cursor + 1 },
    );
  }
  function select(i: number) {
    if (ans) return;
    if (q.mode === "single") pick([i]);
    else if (q.mode === "pair")
      pick([...sel.filter((k) => k < 3 !== i < 3), i]);
    else
      pick(
        sel.includes(i)
          ? sel.filter((k) => k !== i)
          : sel.length < 2
            ? [...sel, i]
            : sel,
      );
  }
  return (
    <section className={"reading panel quiz" + (r.mock ? " mock-quiz" : "")}>
      <div className="quizmeta">
        <strong>
          Question {r.cursor + 1} of {r.items.length}
        </strong>
        {r.mock ? (
          <span>{Math.max(0, Math.ceil((r.end - now) / 60000))} min left</span>
        ) : (
          <span>
            {r.cursor < 3
              ? "Foundation"
              : r.cursor < 7
                ? "Applied"
                : "Diagnosis"}
          </span>
        )}
      </div>
      <progress value={r.cursor + 1} max={r.items.length} />
      <h2 className="question-prompt" aria-live="polite" aria-atomic="true">
        {q.text}
      </h2>
      {q.mode !== "single" && (
        <p>
          {q.mode === "pair"
            ? "Choose one decision and one reason."
            : "Choose two answers."}
        </p>
      )}
      {q.options.map((o, i) => (
        <React.Fragment key={i}>
          {q.mode === "pair" && (i === 0 || i === 3) && (
            <h3>{i === 0 ? "Decision" : "Reason"}</h3>
          )}
          <button
            disabled={!!ans}
            aria-pressed={v.includes(i)}
            className={"option " + (v.includes(i) ? "selected" : "")}
            onClick={() => select(i)}
          >
            <b>{String.fromCharCode(65 + i)}</b>
            {o}
          </button>
        </React.Fragment>
      ))}
      {!ans ? (
        <button
          className="primary"
          disabled={sel.length !== q.key.length}
          onClick={() => {
            if (!r.mock || Date.now() < r.end)
              update({ ...r, responses: [...r.responses, sel] });
            else update({ ...r, done: true });
          }}
        >
          {r.mock ? "Save answer" : "Check answer"}
        </button>
      ) : (
        <>
          {!r.mock && (
            <div
              role="status"
              className="feedback"
              data-result={
                score === 1 ? "correct" : score === 0 ? "incorrect" : "partial"
              }
            >
              <strong>{label(score)}</strong>
              <p>{q.why}</p>
              {score < 1 && (
                <>
                  <p>
                    Missing:{" "}
                    {q.key
                      .filter((k) => !ans.includes(k))
                      .map((k) => q.options[k])
                      .join(" / ")}
                  </p>
                  <p>
                    Incorrect selection:{" "}
                    {ans
                      .filter((k) => !q.key.includes(k))
                      .map((k) => q.options[k])
                      .join(" / ")}
                  </p>
                </>
              )}
            </div>
          )}
          <button className="primary" onClick={next}>
            {r.cursor === r.items.length - 1 ? "View results" : "Next question"}
          </button>
        </>
      )}
    </section>
  );
}
function Cheat({ read }: { read: (id: number) => void }) {
  return (
    <article className="reading sheet">
      <p className="lead">
        Claude reasons over the information your application supplies. Your code
        connects it to the world, enforces permissions, and checks whether the
        result is useful.
      </p>
      <h2>Eight decisions to remember</h2>
      <ul>
        {[
          [
            0,
            "Architecture",
            "Fix the sequence in code for auditable tasks. Let an agent choose steps for open-ended work.",
          ],
          [
            6,
            "API responses",
            "Read the stop reason and carry tool results into the next turn.",
          ],
          [
            7,
            "Claude Code",
            "Check the effective settings and instruction scope when behaviour differs by machine.",
          ],
          [
            9,
            "Evaluation",
            "Test representative examples and calibrate subjective judgments against human labels.",
          ],
          [
            12,
            "Model choice",
            "Measure cost, latency and quality against the task’s requirements.",
          ],
          [
            14,
            "Context",
            "Keep active constraints and relevant evidence when compressing long sessions.",
          ],
          [
            19,
            "Permissions",
            "Enforce sensitive-action checks in the runtime with scoped credentials.",
          ],
          [
            21,
            "Tools",
            "Describe the expected arguments, validate them and return recoverable errors.",
          ],
        ].map(([id, t, b]) => (
          <li key={id}>
            <button className="textlink" onClick={() => read(+id)}>
              {t}
            </button>{" "}
            — {b}
          </li>
        ))}
      </ul>
      <h2>Three worked examples</h2>
      <p>
        <b>Loan application.</b> Identity, affordability and credit checks must
        run in order. Use a logged workflow so an auditor can verify each step.
      </p>
      <p>
        <b>Missing order ID.</b> Ask for the identifier before calling the
        lookup. A name can match several customers.
      </p>
      <p>
        <b>Clipped response.</b> A streaming UI stops after one content block.
        Keep reading until message_stop and inspect the stop reason to detect
        truncation.
      </p>
      <h2>Who does what?</h2>
      <table>
        <thead>
          <tr>
            <th>Decision</th>
            <th>Workflow</th>
            <th>Agent</th>
          </tr>
        </thead>
        <tbody>
          {[
            ["Next step", "Application rules", "Model chooses"],
            ["Tool execution", "Runtime", "Runtime"],
            ["Finish", "Final stage", "Goal or runtime limit"],
          ].map((r) => (
            <tr key={r[0]}>
              {r.map((v, i) => (
                <td key={i}>{v}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      <h2>Three common mistakes</h2>
      <ol>
        <li>
          Trusting a prompt to enforce permissions. Check authorisation before
          execution.
        </li>
        <li>
          Ending a stream at the first block boundary. Wait for the whole
          message to finish.
        </li>
        <li>
          Caching after a unique question. Place the breakpoint after reusable
          input.
        </li>
      </ol>
    </article>
  );
}
createRoot(document.getElementById("root")!).render(<App />);
