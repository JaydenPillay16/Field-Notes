import Syllabus from "./Syllabus";
import BrandMark from "./BrandMark";
import StudyDesk from "./StudyDesk";
import NavTabs from "./NavTabs";
import StudyIcon from "./StudyIcon";
import Account from "./Account";
import ResourceLibrary from "./ResourceLibrary";
import RoundReview from "./RoundReview";
import type { HeroImages } from "./hero-images";
import { useAutomaticBackup } from "./use-automatic-backup";
import { annotations } from "./annotations";
import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import {
  BookOpen,
  NotebookPen,
  Library,
  Compass,
  Check,
  Menu,
  X,
  Download,
  Upload,
} from "lucide-react";
import { lessons, domains, starterCards, guide } from "./lessons";
import {
  fresh,
  expireMocks,
  makeRun,
  questions,
  scores,
  valid,
  type FlashReview,
  type State,
  type Run,
} from "./state";
import { grade } from "./questions";
import { destination, followStudyLink, historyRun, pages, parseLocation, type Page, type StudyLocation } from "./study-navigation";

const key = "fieldnotes.ccdv.v1";
const locationKey = () => `${window.location.hash}|${historyRun(window.history.state) ?? ""}`;
function load() {
  try {
    const v = JSON.parse(localStorage.getItem(key) || "null");
    if (valid(v)) return v;
  } catch {}
  return fresh();
}
export default function App({ heroImages, requestedMenu = false }: { heroImages?: HeroImages; requestedMenu?: boolean }) {
  const [s, set] = useState<State>(fresh),
    [storageReady, setStorageReady] = useState(false),
    [now, setNow] = useState(0),
    [route, setRoute] = useState<StudyLocation>({ page: "Study desk" }),
    [mobile, menu] = useState(false),
    [notice, msg] = useState(""),
    [lessonSearch, searchLessons] = useState("");
  const file = useRef<HTMLInputElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const main = useRef<HTMLElement>(null);
  const previousLocation = useRef("");
  const focusOnChange = useRef<StudyLocation | null>(null);
  const page = route.page;
  const automatic = useAutomaticBackup(s, storageReady, page !== "Account");
  const openedLesson = route.page === "Syllabus" && route.lesson !== undefined ? lessons[route.lesson] : null;
  const filter = route.page === "Syllabus" ? route.domain ?? -1 : -1;
  const runId = route.page === "Practice" && route.run !== undefined && s.runs[route.run] ? route.run : null;
  useLayoutEffect(() => {
    const time = Date.now();
    const saved = expireMocks(load(), time);
    const incoming = parseLocation(window.location.hash, window.history.state);
    if (requestedMenu && incoming.page === "Study desk") menu(true);
    previousLocation.current = locationKey();
    if (incoming.page === "Syllabus" && incoming.lesson !== undefined) saved.lesson = incoming.lesson;
    set(saved);
    setNow(time);
    if (incoming.page !== "Study desk") {
      focusOnChange.current = incoming;
      setRoute(incoming);
    }
    setStorageReady(true);
    function syncLocation() {
      const nextKey = locationKey();
      if (nextKey === previousLocation.current) return;
      previousLocation.current = nextKey;
      const next = parseLocation(window.location.hash, window.history.state);
      const inPage = window.location.hash && !window.location.hash.startsWith("#/");
      focusOnChange.current = inPage ? null : next;
      setRoute(next);
      menu(false);
      if (next.page === "Syllabus" && next.lesson !== undefined) {
        const lesson = next.lesson;
        set((state) => state.lesson === lesson ? state : { ...state, lesson });
      }
    }
    window.addEventListener("popstate", syncLocation);
    window.addEventListener("hashchange", syncLocation);
    return () => {
      window.removeEventListener("popstate", syncLocation);
      window.removeEventListener("hashchange", syncLocation);
    };
  }, [requestedMenu]);
  useLayoutEffect(() => {
    if (storageReady) document.documentElement.classList.remove("study-link-opening");
  }, [storageReady]);
  const wakeAt = Math.min(
    ...s.runs.filter((item) => item.mock && !item.done).map((item) => item.end),
    ...Object.values(s.due).filter((time) => time > now),
    s.examDate ? new Date(now).setHours(24, 0, 0, 0) : Infinity,
  );
  useEffect(() => {
    if (!storageReady) return;
    const refreshClock = () => {
      const time = Date.now();
      setNow(time);
      set((state) => expireMocks(state, time));
    };
    const wake = Number.isFinite(wakeAt)
      ? window.setTimeout(refreshClock, Math.max(0, Math.min(2147483647, wakeAt - Date.now())))
      : undefined;
    document.addEventListener("visibilitychange", refreshClock);
    return () => {
      window.clearTimeout(wake);
      document.removeEventListener("visibilitychange", refreshClock);
    };
  }, [storageReady, wakeAt]);
  useLayoutEffect(() => {
    if (focusOnChange.current !== route) return;
    focusOnChange.current = null;
    window.scrollTo(0, 0);
    heading.current?.focus({ preventScroll: true });
  }, [route]);
  useEffect(() => {
    if (!storageReady) return;
    try {
      localStorage.setItem(key, JSON.stringify(s));
    } catch {
      msg(
        "Browser storage is unavailable. Export a backup to keep this session.",
      );
    }
  }, [s, storageReady]);
  const navigate = (next: StudyLocation, focus = true) => {
    const hash = destination(next);
    const run = next.page === "Practice" ? next.run : undefined;
    if (window.location.hash !== hash || historyRun(window.history.state) !== run) {
      window.history.pushState(run === undefined ? null : { fieldnotesRun: run }, "", hash);
    }
    previousLocation.current = locationKey();
    focusOnChange.current = focus ? next : null;
    setRoute(next);
    menu(false);
  };
  const goto = (page: Page) => navigate({ page });
  const read = (i: number) => {
    set((a) => ({ ...a, lesson: i }));
    navigate({ page: "Syllabus", lesson: i, domain: filter });
  };
  const take = (i: number) => navigate({ page: "Practice", run: i });
  const start = (mock: boolean) => {
    const currentState = expireMocks(s, Date.now());
    const i = currentState.runs.findIndex((r) => r.mock === mock && !r.done);
    if (i >= 0) return take(i);
    set({ ...currentState, runs: [...currentState.runs, makeRun(currentState, mock)] });
    take(s.runs.length);
  };
  const stats = useMemo(() => scores(s), [s]);
  const timed = s.runs.findIndex((r) => r.mock && !r.done && r.end > now);
  const active = timed >= 0 ? timed : s.runs.findIndex((r) => !r.mock && !r.done);
  const activeRun = s.runs[active];
  const nextLesson = s.checks[s.lesson] !== 0
    ? lessons[s.lesson]
    : lessons.find((lesson) => lesson.id > s.lesson && s.checks[lesson.id] !== 0)
      ?? lessons.find((lesson) => s.checks[lesson.id] !== 0);
  const resumeReview = s.review?.queue.length ?? 0;
  const started = Object.keys(s.checks).length > 0 || s.lesson !== 0;
  const next = activeRun
    ? {
        title: activeRun.mock ? "Timed mock in progress" : "Practice in progress",
        detail: `Question ${activeRun.cursor + 1} of ${activeRun.items.length}`,
        label: activeRun.mock ? "Resume timed mock" : "Resume practice",
        route: { page: "Practice" } as const,
        open: () => take(active),
      }
    : resumeReview
      ? {
          title: "Flashcard review in progress",
          detail: resumeReview === 1 ? "1 card left" : `${resumeReview} cards left`,
          label: "Resume flashcards",
          route: { page: "Flashcards" } as const,
          open: () => goto("Flashcards"),
        }
      : nextLesson
        ? {
            title: nextLesson.title,
            detail: domains[nextLesson.d],
            label: nextLesson.id === s.lesson && started ? "Continue lesson" : started ? "Next lesson" : "Start lesson",
            route: { page: "Syllabus", lesson: nextLesson.id } as const,
            open: () => read(nextLesson.id),
          }
        : {
            title: "All lessons checked",
            detail: "Apply what you learned to exam scenarios.",
            label: "Open practice",
            route: { page: "Practice" } as const,
            open: () => goto("Practice"),
          };
  const tested = stats
      .map((v, i) => ({ ...v, i }))
      .filter((v) => v.count)
      .sort((a, b) => a.sum / a.count - b.sum / b.count);
  const completed = Object.entries(s.checks).filter(([, v]) => v === 0).length,
    review = tested.find((v) => v.sum < v.count),
    cards = [
      ...starterCards.map(([front, back], id) => ({ id, front, back })),
      ...lessons
        .filter((l) => Object.hasOwn(s.checks, l.id) || l.id === s.lesson ||
          Object.hasOwn(s.due, starterCards.length + l.id) ||
          s.review?.queue.includes(starterCards.length + l.id))
        .map((l) => ({
          id: starterCards.length + l.id,
          front: l.prompt,
          back: l.choices[0] + ". " + l.body,
        })),
    ],
    due = cards.filter((c) => (s.due[c.id] || 0) <= now);
  function restoreState(state: State) {
    const time = Date.now();
    setNow(time);
    set(expireMocks(state, time));
  }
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
        restoreState(v);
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
      <a className="skip-link" href="#main-content" tabIndex={0} onClick={(event) => followStudyLink(event, () => {
        main.current?.focus({ preventScroll: true });
        main.current?.scrollIntoView({ block: "start" });
      })}>Skip to content</a>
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
          <a className="fieldnotes-brand" href="#/" onClick={(event) => followStudyLink(event, () => goto("Study desk"))} aria-label="Fieldnotes home">
            <BrandMark />
            <span>Fieldnotes</span>
          </a>
          <button
            className="fieldnotes-menu"
            aria-label={mobile ? "Close navigation" : "Open navigation"}
            aria-expanded={mobile}
            aria-controls="study-navigation"
            onClick={() => menu(!mobile)}
          >
            {mobile ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}
          </button>
          <div className={mobile ? "fieldnotes-nav-wrap is-open" : "fieldnotes-nav-wrap"}>
            <NavTabs
              items={pages}
              selected={page}
              hrefFor={(entry) => destination({ page: entry })}
              onSelect={(entry) => {
                if (entry === "Syllabus") {
                  searchLessons("");
                }
                goto(entry);
              }}
            />
            <a
              className="fieldnotes-backup"
              href={destination({ page: "Account" })}
              aria-label="Cloud backup"
              aria-current={page === "Account" ? "page" : undefined}
              onClick={(event) => followStudyLink(event, () => goto("Account"))}
            >
              <Download size={18} aria-hidden="true" />
              <span>Backup</span>
            </a>
          </div>
        </div>
      </header>
      <main key={page} id="main-content" ref={main} tabIndex={-1} className={`page-entry ${page === "Study desk" ? "fieldnotes-desk" : "fieldnotes-page"}`}>
        {notice && (
          <p role="status" className="notice">
            {notice} <button onClick={() => msg("")}>Dismiss</button>
          </p>
        )}
        {page !== "Account" && (automatic.issue === "conflict" || automatic.issue === "session") && (
          <p role="status" className="notice">
            {automatic.issue === "conflict" ? "A newer cloud backup is available." : "Sign in again to resume automatic backup."}{" "}
            <a href={destination({ page: "Account" })} onClick={(event) => followStudyLink(event, () => goto("Account"))}>Review backup</a>
          </p>
        )}
        {page === "Study desk" ? (
          <StudyDesk
            heading={heading}
            next={next}
            due={due.length}
            completed={completed}
            examDate={s.examDate}
            now={now}
            onExamDate={(examDate) => set((state) => ({ ...state, examDate }))}
            heroImages={heroImages}
            reviewLesson={review ? lessons[review.i] : undefined}
            onReview={read}
            openDomain={(index) => {
              searchLessons("");
              navigate({ page: "Syllabus", domain: index });
            }}
            openTool={goto}
          />
        ) : (
          <header className="pagehead">
            <h1 tabIndex={-1} ref={heading}>
              {openedLesson
                ? openedLesson.title
                : page === "Practice" && runId !== null
                  ? s.runs[runId].done ? "Practice results" : s.runs[runId].mock ? "Timed mock" : "Practice round"
                  : route.page === "Account"
                    ? route.mode === "sign-up" ? "Create an account" : route.mode === "sign-in" ? "Sign in" : "Cloud backup"
                    : page}
            </h1>
            {openedLesson && <p>{domains[openedLesson.d]}</p>}
          </header>
        )}
        {route.page === "Account" && (
          <div className="account-layout">
            <Account key={route.mode ?? "account"} state={s} mode={route.mode ?? "sign-in"} navigate={navigate} restore={restoreState} automatic={automatic} />
            <section className="account-card account-file" aria-labelledby="file-backup-title">
              <h2 id="file-backup-title">File backup</h2>
              <p>Download a copy of your progress, or restore a Fieldnotes file from another device.</p>
              <div className="account-actions">
                <button type="button" onClick={exportFile}><Download size={18} aria-hidden="true" /> Export backup</button>
                <button type="button" onClick={() => file.current?.click()}><Upload size={18} aria-hidden="true" /> Restore backup</button>
              </div>
              <input hidden type="file" ref={file} accept=".json,application/json" onChange={(event) => restore(event.target.files?.[0])} />
            </section>
          </div>
        )}
        {page === "Syllabus" &&
          (openedLesson ? (
            <Lesson
              key={openedLesson.id}
              lesson={openedLesson}
              s={s}
              set={set}
              read={read}
              back={() => navigate({ page: "Syllabus", domain: filter })}
            />
          ) : (
            <Syllabus state={s} domain={filter} search={lessonSearch} onDomain={(domain) => navigate({ page: "Syllabus", domain }, false)} onSearch={searchLessons} onLesson={read} />
          ))}
        {page === "Flashcards" && <Cards cards={cards} due={due.map((card) => card.id)} s={s} set={set} />}
        {page === "Cheat sheet" && <Cheat read={read} />}
        {route.page === "Resources" && (
          <ResourceLibrary domain={route.domain ?? -1} onDomain={(domain) => navigate({ page: "Resources", domain }, false)} />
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
                    <StudyIcon kind={m ? "practice" : "brain"} />
                    <h2>{m ? "Timed mock" : "Ten-question challenge"}</h2>
                    <p>
                      {m
                        ? "70 scenarios in 120 minutes. Each form follows the exam blueprint and mixes in 10 unscored items."
                        : "Start easy, then choose actions and reasons in progressively harder scenarios."}
                    </p>
                    <button className="primary" onClick={() => start(m)}>
                      {s.runs.some((r) => r.mock === m && !r.done)
                        ? m ? "Resume timed mock" : "Resume challenge"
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
                    <StudyIcon kind="practice" className="study-icon--compact" />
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
              again={(priority) => {
                set((v) => ({
                  ...v,
                  runs: [...v.runs, makeRun(v, false, priority)],
                }));
                take(s.runs.length);
              }}
            />
          ))}
        <footer className="fieldnotes-footer">
          <span><BookOpen size={15} aria-hidden="true" /> Fieldnotes</span>
          <span>Independent study guide for Claude Certified Developer – Foundations</span>
        </footer>
      </main>
    </div>
  );
}
type Shared = { s: State; set: React.Dispatch<React.SetStateAction<State>> };
function Lesson({
  lesson: l,
  s,
  set,
  read,
  back,
}: Shared & { lesson: (typeof lessons)[number]; read: (id: number) => void; back: () => void }) {
  const [step, go] = useState(0),
    [choice, choose] = useState<number | undefined>(s.checks[l.id]);
  const order = [(l.id + 1) % 3, (l.id + 2) % 3, l.id % 3];
  return (
    <article className="reading lesson-reading">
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
          aria-pressed={choice === i}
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
        <a href={destination({ page: "Resources", domain: l.d })}>Resources for this domain</a>
      </div>
    </article>
  );
}
function Cards({
  cards,
  due,
  s,
  set,
}: Shared & { cards: { id: number; front: string; back: string }[]; due: number[] }) {
  const [review, setReview] = useState<FlashReview>(
      () => s.review?.queue.length ? s.review : { queue: due, total: due.length },
    ),
    [show, flip] = useState(false),
    [confirmation, confirmReview] = useState("");
  const prompt = useRef<HTMLHeadingElement>(null);
  const answer = useRef<HTMLParagraphElement>(null);
  const { queue, total } = review;
  const c = cards.find((x) => x.id === queue[0]);
  function rate(days: number) {
    if (!c) return;
    const next = { total, queue: days ? queue.slice(1) : [...queue.slice(1), c.id] };
    set((a) => ({
      ...a,
      due: { ...a.due, [c.id]: days ? Date.now() + days * 86400000 : 0 },
      review: next,
    }));
    setReview(next);
    flip(false);
    confirmReview(
      days === 0 ? "Card moved to the end of the queue."
        : days === 1 ? "Scheduled for tomorrow."
        : "Scheduled for next week.",
    );
    requestAnimationFrame(() => prompt.current?.focus());
  }
  return c ? (
    <div className="flash-session">
      <div className="review-meter">
        <span>{queue.length === 1 ? "1 card left" : `${queue.length} cards left`}</span>
        <progress aria-label="Cards scheduled this session" value={total - queue.length} max={total} />
      </div>
      <div className="flash-confirmation" role="status">
        {confirmation && <span key={queue.join(",")}>{confirmation}</span>}
      </div>
      <section className="flash" aria-labelledby="flash-prompt">
        <StudyIcon kind="layers" />
        <h2 id="flash-prompt" tabIndex={-1} ref={prompt}>{c.front}</h2>
        {show ? (
          <p className="reveal" tabIndex={-1} ref={answer}>{c.back}</p>
        ) : (
          <button className="cream" onClick={() => {
            flip(true);
            requestAnimationFrame(() => answer.current?.focus());
          }}>
            Reveal answer
          </button>
        )}
        {show && (
          <div className="flash-rating" role="group" aria-label="Schedule this card">
            <button onClick={() => rate(0)}>Again</button>
            <button onClick={() => rate(1)}>Tomorrow</button>
            <button onClick={() => rate(7)}>In a week</button>
          </div>
        )}
      </section>
    </div>
  ) : (
    <section className="panel flash-complete">
      <Check aria-hidden="true" />
      <h2 tabIndex={-1} ref={prompt}>Review complete</h2>
      <p role="status">Your next review dates are saved.</p>
      <button onClick={() => {
        confirmReview("");
        const next = { queue: cards.map((x) => x.id), total: cards.length };
        setReview(next);
        set((state) => ({ ...state, review: next }));
        requestAnimationFrame(() => prompt.current?.focus());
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
  again: (priority: number[]) => void;
}) {
  const [sel, pick] = useState<number[]>([]),
    [now, tick] = useState(Date.now);
  const promptRef = useRef<HTMLHeadingElement>(null);
  const feedbackRef = useRef<HTMLDivElement>(null);
  const wasDone = useRef(r.done);
  useEffect(() => {
    if (!r.mock || r.done) return;
    const id = setInterval(() => tick(Date.now()), 1000);
    return () => clearInterval(id);
  }, [r.mock, r.done]);
  useEffect(() => {
    if (r.done && !wasDone.current) promptRef.current?.focus();
    wasDone.current = r.done;
  }, [r.done]);
  const q = questions[r.items[r.cursor]],
    ans = r.responses[r.cursor],
    v = ans ?? sel;
  const score = ans ? grade(q, ans) : 0;
  const label = (v: number) =>
    v === 1 ? "Correct" : v === 0 ? "Incorrect" : "Partially correct";
  if (r.done) {
    return <RoundReview run={r} heading={promptRef} read={read} again={again} />;
  }
  const secondsLeft = Math.max(0, Math.ceil((r.end - now) / 1000));
  const minutes = Math.floor(secondsLeft / 60);
  const seconds = String(secondsLeft % 60).padStart(2, "0");

  function next(responses = r.responses) {
    pick([]);
    update(
      r.cursor === r.items.length - 1
        ? { ...r, responses, done: true }
        : { ...r, responses, cursor: r.cursor + 1 },
    );
    requestAnimationFrame(() => promptRef.current?.focus());
  }
  function submitAnswer() {
    const responses = [...r.responses, sel];
    if (r.mock) {
      if (Date.now() >= r.end) update({ ...r, done: true });
      else next(responses);
      return;
    }
    update({ ...r, responses });
    requestAnimationFrame(() => feedbackRef.current?.focus());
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
          <span className="mock-timer" role="timer" aria-label="Time remaining">{minutes}:{seconds} left</span>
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
      <progress aria-label="Round progress" value={r.cursor + 1} max={r.items.length} />
      <h2 className="question-prompt" tabIndex={-1} ref={promptRef}>
        {q.text}
      </h2>
      {(r.mock || q.mode !== "single") && (
        <p>
          {q.mode === "pair"
            ? "Choose one decision and one reason."
            : q.mode === "multi" ? "Choose two answers." : "Choose one answer."}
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
            <b>
              <span className={v.includes(i) ? "sr-only" : undefined}>{String.fromCharCode(65 + i)}</span>
              {v.includes(i) && <Check size={16} aria-hidden="true" />}
            </b>
            {o}
          </button>
        </React.Fragment>
      ))}
      {!ans ? (
        <button
          className="primary"
          disabled={sel.length !== q.key.length}
          onClick={submitAnswer}
        >
          {r.mock ? r.cursor === r.items.length - 1 ? "Finish mock" : "Save and continue" : "Check answer"}
        </button>
      ) : (
        <>
          {!r.mock && (
            <div
              role="status"
              className="feedback"
              tabIndex={-1}
              ref={feedbackRef}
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
          <button className="primary" onClick={() => next()}>
            {r.cursor === r.items.length - 1 ? "View results" : "Next question"}
          </button>
        </>
      )}
    </section>
  );
}
function Cheat({ read }: { read: (id: number) => void }) {
  const sections = [
    ["sheet-decisions", "Key concepts"],
    ["sheet-examples", "Worked examples"],
    ["sheet-comparison", "Agent vs. workflow"],
    ["sheet-mistakes", "Common mistakes"],
  ];
  return (
    <article className="reading sheet">
      <div className="sheet-intro">
        <p>
          Claude reasons over the information your application supplies. Your code
          connects it to the world, enforces permissions, and checks whether the
          result is useful.
        </p>
        <div className="sheet-index" role="group" aria-label="Jump to a cheat sheet section">
          {sections.map(([id, label]) => (
            <button key={id} type="button" onClick={() => {
              const heading = document.getElementById(id);
              heading?.focus({ preventScroll: true });
              heading?.scrollIntoView({ block: "start" });
            }}>
              {label}
            </button>
          ))}
        </div>
      </div>
      <h2 id="sheet-decisions" tabIndex={-1}>Eight decisions to remember</h2>
      <ul className="sheet-decisions">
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
      <h2 id="sheet-examples" tabIndex={-1}>Three worked examples</h2>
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
      <h2 id="sheet-comparison" tabIndex={-1}>Who does what?</h2>
      <table>
        <thead>
          <tr>
            <th scope="col">Decision</th>
            <th scope="col">Workflow</th>
            <th scope="col">Agent</th>
          </tr>
        </thead>
        <tbody>
          {[
            ["Next step", "Application rules", "Model chooses"],
            ["Tool execution", "Runtime", "Runtime"],
            ["Finish", "Final stage", "Goal or runtime limit"],
          ].map((r) => (
            <tr key={r[0]}>
              <th scope="row">{r[0]}</th>
              <td>{r[1]}</td>
              <td>{r[2]}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <h2 id="sheet-mistakes" tabIndex={-1}>Three common mistakes</h2>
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
