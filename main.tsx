import { Landscape } from "./Landscape";
import { useCardSwipe } from "./use-card-swipe";
import ClaudePixel from "./ClaudePixel";
import Syllabus from "./Syllabus";
import BrandMark from "./BrandMark";
import examBadge from "./assets/claude-certified-developer-foundations.png";
import entryBadge from "./assets/entry-badge.webp";
import StudyDesk from "./StudyDesk";
import NavTabs from "./NavTabs";
import ThemeToggle from "./ThemeToggle";
import StudyIcon, { StudyGlyph } from "./StudyIcon";
import Account from "./Account";
import { callApi, type CloudAccount } from "./cloud-backup";
import FileBackup from "./FileBackup";
import ResourceLibrary from "./ResourceLibrary";
import RoundReview from "./RoundReview";
import type { HeroImages } from "./hero-images";
import { useAutomaticBackup } from "./use-automatic-backup";
import { annotations } from "./annotations";
import React, { lazy, Suspense, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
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

const CheatSheet = lazy(() => import("./CheatSheet"));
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
  const heading = useRef<HTMLHeadingElement>(null);
  const header = useRef<HTMLElement>(null);
  useEffect(() => {
    if (!mobile) return;
    const dismiss = (event: Event) => {
      if (event.target instanceof Node && !header.current?.contains(event.target)) menu(false);
    };
    const desktop = matchMedia("(min-width: 761px)");
    const close = () => menu(false);
    document.addEventListener("pointerdown", dismiss);
    document.addEventListener("focusin", dismiss);
    desktop.addEventListener("change", close);
    return () => {
      document.removeEventListener("pointerdown", dismiss);
      document.removeEventListener("focusin", dismiss);
      desktop.removeEventListener("change", close);
    };
  }, [mobile]);
  const main = useRef<HTMLElement>(null);
  const previousLocation = useRef("");
  const focusOnChange = useRef<StudyLocation | null>(null);
  const page = route.page;
  const [user, setUser] = useState<CloudAccount | null>(null);
  const [sessionVersion, resetSession] = useState(0);
  const [leaving, setLeaving] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const [logoutError, setLogoutError] = useState("");
  const [discardPending, setDiscardPending] = useState(false);
  const entry = route.page === "Account" && !!route.mode && !user;
  useEffect(() => {
    if (!storageReady || page === "Account" || location.protocol !== "https:") return;
    let active = true;
    const refresh = () => void callApi<CloudAccount>("/api/account/session").then(result => {
      if (active) setUser(result.id && result.username ? result : null);
    }).catch(() => {});
    refresh();
    window.addEventListener("focus", refresh);
    return () => { active = false; window.removeEventListener("focus", refresh); };
  }, [storageReady, page === "Account"]);
  const automatic = useAutomaticBackup(s, storageReady, page !== "Account", page === "Study desk", restoreState);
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
    window.scrollTo({ top: 0, behavior: "instant" });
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
  function askSignOut() {
    menu(false);
    setDiscardPending(false);
    setLogoutError("");
    dialog.current?.showModal();
  }
  async function signOut(clear: boolean) {
    if (!user || leaving || automatic.writing) return;
    setLeaving(true);
    try {
      if (automatic.account === user.id && !await automatic.flush() && clear && !discardPending) {
        setDiscardPending(true);
        setLogoutError("Progress could not be synced. Cancel to review your backup, or confirm to discard unsaved changes.");
        return;
      }
      await callApi("/api/auth/sign-out", "POST");
      automatic.disable(user.id);
      if (clear) restoreState(fresh());
      setUser(null);
      resetSession(version => version + 1);
      dialog.current?.close();
      navigate({ page: "Account", mode: "sign-in" });
    } catch {
      setLogoutError("Couldn’t sign out. Check your connection and retry.");
    } finally { setLeaving(false); }
  }
  const cloudPanel = route.page === "Account" && (
    <Account key={(route.mode ?? "account") + sessionVersion} entry={!!route.mode} onSession={setUser} onSignOut={askSignOut} state={s} mode={route.mode ?? "sign-in"} navigate={navigate} restore={restoreState} automatic={automatic} />
  );
  return (
    <div className={entry ? "fieldnotes-app account-entry" : "fieldnotes-app"}>
      <div className="ambient-sky" aria-hidden="true" />
      <a className="skip-link" href="#main-content" tabIndex={0} onClick={(event) => followStudyLink(event, () => {
        main.current?.focus({ preventScroll: true });
        main.current?.scrollIntoView({ block: "start" });
      })}>Skip to content</a>
      <header
        ref={header}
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
          <ThemeToggle />
          <button
            className="fieldnotes-menu"
            aria-label={mobile ? "Close navigation" : "Open navigation"}
            aria-expanded={mobile}
            aria-controls="study-navigation"
            onClick={() => menu(!mobile)}
          >
            <StudyGlyph kind={mobile ? "close" : "menu"} size={21} />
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
            {user ? (
              <button className="fieldnotes-backup" aria-label="Sign out" onClick={askSignOut}>
                <AccessIcon out /><span>Sign out</span>
              </button>
            ) : (
              <a className="fieldnotes-backup" aria-label="Sign in" href="#/sign-in"
                onClick={event => followStudyLink(event, () => navigate({ page: "Account", mode: "sign-in" }))}>
                <AccessIcon /><span>Sign in</span>
              </a>
            )}
          </div>
        </div>
      </header>
      <dialog className="account-card logout-dialog" ref={dialog} aria-labelledby="logout-title" onCancel={e => { if (leaving) e.preventDefault(); }}>
        <h2 id="logout-title">Sign out of Fieldnotes?</h2>
        <p>On a shared computer, clear this browser’s progress. Any changes that haven’t synced will be lost.</p>
        {logoutError && <p role="alert">{logoutError}</p>}
        <div className="account-actions">
          <button className="primary" disabled={leaving || automatic.writing} onClick={() => void signOut(true)}>{leaving ? "Signing out…" : discardPending ? "Discard changes and sign out" : "Sign out and clear"}</button>
          <button disabled={leaving || automatic.writing} onClick={() => void signOut(false)}>Sign out and keep progress</button>
          <button disabled={leaving} onClick={() => dialog.current?.close()}>Cancel</button>
        </div>
      </dialog>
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
            {entry && <img src={entryBadge} width="64" height="64" alt="" />}
            {!openedLesson && runId === null && !entry && <Landscape section={page} />}
            <h1 tabIndex={-1} ref={heading}>
              {entry ? <>Claude Certified Developer <em>Foundations</em></> : openedLesson
                ? openedLesson.title
                : page === "Practice" && runId !== null
                  ? s.runs[runId].done ? "Practice results" : s.runs[runId].mock ? "Timed mock" : "Practice round"
                  : route.page === "Account"
                    ? user ? "Your progress" : route.mode === "sign-up" ? "Create an account" : route.mode ? "Sign in" : "Account"
                    : page}
            </h1>
            {openedLesson && <p>{domains[openedLesson.d]}</p>}
          </header>
        )}
        {route.page === "Account" && (
          <div className="account-layout">
            {cloudPanel}
            {entry && <a className="guest-link" href="#/" onClick={event => followStudyLink(event, () => goto("Study desk"))}>Continue as guest</a>}
            {!entry &&
            <FileBackup state={s} restore={(next) => {
              restoreState(next);
              goto("Study desk");
              msg("Progress restored.");
            }} />}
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
        {page === "Cheat sheet" && (
          <Suspense fallback={
            <div className="cheat-loading" role="status" aria-label="Loading cheat sheet">
              <span className="cheat-loading-copy" />
              <span className="cheat-loading-copy short" />
              <div className="cheat-loading-facts">
                <span /><span /><span />
              </div>
              <span className="cheat-loading-section" />
              <span className="cheat-loading-copy" />
              <span className="cheat-loading-copy short" />
            </div>
          }>
            <CheatSheet read={read} />
          </Suspense>
        )}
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
                    {m ? <StudyIcon kind="timer" tone="wheat" /> : <ClaudePixel style="runner" />}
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
                Aim for 85% across domains in practice. Fieldnotes gives partial credit for learning.
                The exam uses a scaled passing score of 720. Practice percentages don’t convert to that scale.
              </p>
              <h2>Study history</h2>
              {s.runs.length === 0 ? (
                <section className="practice-history-empty" aria-label="No practice history yet">
                  <svg viewBox="0 0 96 76" aria-hidden="true">
                    <path className="history-mountain" d="m4 63 23-30 13 16 15-24 37 38Z" />
                    <path className="history-page" d="M28 39h40a5 5 0 0 1 5 5v27H23V44a5 5 0 0 1 5-5Z" />
                    <path className="history-line" d="M33 49h30M33 57h22M33 64h16" />
                    <circle className="history-sun" cx="73" cy="19" r="9" />
                  </svg>
                  <div>
                    <strong>Your first scorecard starts here</strong>
                    <p>Finish a challenge or timed mock and your results will be saved here for review.</p>
                  </div>
                </section>
              ) : (
                s.runs.map((r, i) => (
                  <button key={i} className="domainrow" onClick={() => take(i)}>
                    <StudyIcon kind={r.mock ? "timer" : "practice"} tone={r.mock ? "wheat" : "fern"} compact />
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
        <footer className="fieldnotes-footer" aria-label="Fieldnotes study guide">
          <div className="exam-identity">
            <img src={examBadge} alt="" width="84" height="84" loading="lazy" />
            <div>
              <strong>Claude Certified Developer – Foundations</strong>
              <p>Fieldnotes is an independent study guide for this Anthropic exam.</p>
            </div>
          </div>
          <nav aria-label="Study shortcuts">
            <a href={guide} target="_blank" rel="noopener noreferrer">Official exam guide <small>PDF</small></a>
            <a href="#/account" onClick={event => followStudyLink(event, () => goto("Account"))}>Manage progress</a>
          </nav>
          <div className="footer-base">
            <a href="#/" onClick={event => followStudyLink(event, () => goto("Study desk"))}><BrandMark />Fieldnotes</a>
            <button type="button" onClick={() => {
              (heading.current ?? main.current)?.focus({ preventScroll: true });
              window.scrollTo({ top: 0 });
            }}>Back to top</button>
          </div>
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
        <StudyGlyph kind="syllabus" size={17} />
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
        <StudyGlyph kind="prompt" size={19} />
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
          <strong><StudyGlyph kind={choice === 0 ? "check" : "close"} size={16} />{choice === 0 ? "Correct" : "Incorrect"}</strong>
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
  const history = useRef<{ review: FlashReview; due: State["due"] }[]>([]);
  const { queue, total } = review;
  const c = cards.find((x) => x.id === queue[0]);
  function previous() {
    const last = history.current.pop();
    if (!last) return;
    setReview(last.review);
    set(state => ({ ...state, review: last.review, due: last.due }));
    flip(false);
    confirmReview("Previous rating undone.");
    requestAnimationFrame(() => prompt.current?.focus());
  }
  const backButton = history.current.length > 0 && (
    <button type="button" className="flash-previous" onClick={previous}>Previous card</button>
  );
  function rate(days: number) {
    if (!c) return;
    // Preserve queue order even when “Again” moved this card to the end.
    history.current.push({ review, due: s.due });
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
  function reveal() {
    if (show) return;
    flip(true);
    requestAnimationFrame(() => answer.current?.focus());
  }
  const swipe = useCardSwipe(review, rate, reveal);
  return c ? (
    <div className="flash-session">
      <div className="review-meter">
        <span>{queue.length === 1 ? "1 card left" : `${queue.length} cards left`}</span>
        <progress aria-label="Cards scheduled this session" value={total - queue.length} max={total} />
      </div>
      <div className="flash-confirmation" role="status">
        {confirmation && <span key={queue.join(",")}>{confirmation}</span>}
      </div>
      <div className="flash-stack">
      <section className="flash" aria-labelledby="flash-prompt" {...swipe}>
        <div className="swipe-label" aria-hidden="true" />
        <ClaudePixel style={show ? "reader" : "scholar"} />
        <h2 id="flash-prompt" tabIndex={-1} ref={prompt}>{c.front}</h2>
        {show ? (
          <p className="reveal" tabIndex={-1} ref={answer}>{c.back}</p>
        ) : (
          <button className="cream" onClick={reveal}>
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
      <p className="swipe-help">{!show && "Tap to reveal. "}Swipe left to try again or right to review <span>in a week.</span></p>
      {backButton}
    </div>
  ) : (
    <section className="panel flash-complete">
      <ClaudePixel style="graduate" />
      <h2 tabIndex={-1} ref={prompt}>Review complete</h2>
      <p role="status">Your next review dates are saved.</p>
      {backButton}
      <button onClick={() => {
        history.current = [];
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
              {v.includes(i) && <StudyGlyph kind="check" size={16} />}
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
              <strong><StudyGlyph kind={score === 1 ? "check" : score === 0 ? "close" : "partial"} size={16} />{label(score)}</strong>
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

function AccessIcon({out = false}: {out?: boolean}) {
  return <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    {out ? <path d="M10 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h5M10 12h11m-4-4 4 4-4 4"/> : <><circle cx="12" cy="7" r="4"/><path d="M4 21v-2a7 6 0 0 1 7-6h2a7 6 0 0 1 7 6v2Z"/></>}
  </svg>;
}
