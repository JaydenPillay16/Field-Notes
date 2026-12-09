import Primer from "./Primer";
import BrandMark from "./BrandMark";
import StudyDesk from "./StudyDesk";
import { resources } from "./resources";
import { annotations } from "./annotations";
import React, { useEffect, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  BookOpen,
  NotebookPen,
  Library,
  Layers,
  ClipboardCheck,
  Compass,
  Clock3,
  Check,
  Menu,
  X,
  Download,
  Upload,
  Play,
  GraduationCap,
  FileText,
} from "lucide-react";
import "@fontsource-variable/source-sans-3/index.css";
import "@fontsource/ibm-plex-mono/latin-400.css";
import "./style.css";
import "./herbarium.css";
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
    <div className="fieldnotes-app">
      <a className="skip-link" href="#main-content">Skip to content</a>
      <header
        className="fieldnotes-header"
        onKeyDown={(event) => {
          if (event.key === "Escape" && mobile) {
            menu(false);
            event.currentTarget.querySelector<HTMLButtonElement>(".fieldnotes-menu")?.focus();
          }
        }}
      >
        <div className="fieldnotes-header-inner">
          <button className="fieldnotes-brand" onClick={() => goto("Study desk")} aria-label="Fieldnotes home">
            <BrandMark />
            <span>Fieldnotes</span>
          </button>
          <button
            className="fieldnotes-menu"
            aria-label={mobile ? "Close navigation" : "Open navigation"}
            aria-expanded={mobile}
            aria-controls="study-navigation"
            onClick={() => menu(!mobile)}
          >
            {mobile ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}
          </button>
          <nav
            id="study-navigation"
            className={mobile ? "fieldnotes-nav is-open" : "fieldnotes-nav"}
            aria-label="Main navigation"
          >
            {pages.map((entry) => (
              <button
                key={entry}
                aria-current={entry === page ? "page" : undefined}
                onClick={() => {
                  if (entry === "Syllabus") domain(-1);
                  goto(entry);
                }}
              >
                {entry}
              </button>
            ))}
            <button
              className="fieldnotes-backup"
              aria-label="Progress backup"
              aria-expanded={backup}
              aria-controls="progress-backup"
              onClick={() => {
                settings(!backup);
                menu(false);
              }}
            >
              <Download size={18} aria-hidden="true" />
              <span>Backup</span>
            </button>
          </nav>
        </div>
      </header>
      <main id="main-content" tabIndex={-1} className={page === "Study desk" ? "fieldnotes-desk" : "fieldnotes-page"}>
        {backup && (
          <section className="backupbox" id="progress-backup">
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
        {page === "Study desk" ? (
          <StudyDesk
            heading={heading}
            current={current}
            resumePractice={active >= 0}
            due={due.length}
            completed={completed}
            daysToExam={daysToExam}
            reviewDomain={review?.i}
            mapStep={mapStep}
            setMapStep={setMapStep}
            resume={() => (active >= 0 ? take(active) : read(s.lesson))}
            openDomain={(index) => {
              domain(index);
              goto("Syllabus");
            }}
            openTool={goto}
          />
        ) : (
          <header className="pagehead">
            <h1 tabIndex={-1} ref={heading}>
              {lessonOpen
                ? current.title
                : page === "Practice" && runId !== null
                  ? s.runs[runId].mock ? "Timed mock" : "Practice round"
                  : page}
            </h1>
            {lessonOpen && <p>{domains[current.d]}</p>}
          </header>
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
          key={choice}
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
    [show, flip] = useState(false),
    [confirmation, confirmReview] = useState("");
  const c = cards.find((x) => x.id === queue[0]);
  function rate(days: number) {
    if (!c) return;
    set((a) => ({
      ...a,
      due: { ...a.due, [c.id]: days ? Date.now() + days * 86400000 : 0 },
    }));
    queueSet(days ? queue.slice(1) : [...queue.slice(1), c.id]);
    flip(false);
    confirmReview(
      days === 0 ? "Card moved to the end of the queue."
        : days === 1 ? "Scheduled for tomorrow."
        : "Scheduled for next week.",
    );
  }
  return c ? (
    <div className="reading">
      <div className="flash-confirmation" role="status">
        {confirmation && <span key={queue.join(",")}>{confirmation}</span>}
      </div>
      <div className="flash">
        <Layers />
        <span>{queue.length} in this review</span>
        <h2>{c.front}</h2>
        {show ? (
          <p className="reveal" aria-live="polite">{c.back}</p>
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
    <section className="panel flash-complete" role="status">
      <Check aria-hidden="true" />
      <h2>Review complete</h2>
      <p>Your next review dates are saved.</p>
      <button onClick={() => {
        confirmReview("");
        queueSet(cards.map((x) => x.id));
      }}>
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
                    <strong>Missing:</strong>{" "}
                    {q.key
                      .filter((k) => !ans.includes(k))
                      .map((k) => q.options[k])
                      .join(" / ")}
                  </p>
                  <p>
                    <strong>Incorrect selection:</strong>{" "}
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
