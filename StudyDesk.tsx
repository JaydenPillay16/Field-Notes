import { Landscape } from "./Landscape";
import ClaudePixel from "./ClaudePixel";
import StudyIcon, { LessonIcon, StudyGlyph } from "./StudyIcon";
import { useRef, type Ref } from "react";
import AgentLoop from "./AgentLoop";
import { domains, lessons, weights } from "./lessons";
import { destination, followStudyLink, type StudyLocation } from "./study-navigation";
import { validExamDate } from "./state";
import { mobileHeroMedia, type HeroImages } from "./hero-images";
const herbarium = new URL("./assets/herbarium-desk.webp", import.meta.url).href;
const herbariumMobile = new URL("./assets/herbarium-desk-mobile.webp", import.meta.url).href;
const avif = import.meta.env.MODE === "portable" ? undefined : {
  desktop: new URL("./assets/herbarium-desk.avif", import.meta.url).href,
  mobile: new URL("./assets/herbarium-desk-mobile.avif", import.meta.url).href,
};

const examFocus = weights
  .map((weight, index) => ({ weight, index }))
  .sort((a, b) => b.weight - a.weight)
  .slice(0, 3);

type StudyDeskProps = {
  heading: Ref<HTMLHeadingElement>;
  next: { title: string; detail: string; label: string; route: StudyLocation; open: () => void };
  due: number;
  completed: number;
  examDate?: string;
  now: number;
  onExamDate: (date?: string) => void;
  heroImages?: HeroImages;
  reviewLesson?: (typeof lessons)[number];
  onReview: (lesson: number) => void;
  openDomain: (domain: number) => void;
  openTool: (tool: "Flashcards" | "Practice" | "Cheat sheet") => void;
};

export default function StudyDesk({
  heading, next, due, completed, examDate, now, onExamDate, heroImages,
  reviewLesson, onReview, openDomain, openTool,
}: StudyDeskProps) {
  const tools = [
    ["Flashcards", due === 1 ? "1 card due" : `${due} cards due`, "recall", "cards", "clay"],
    ["Practice", "10 exam scenarios", "practice", "practice", "wheat"],
    ["Cheat sheet", "5-minute review", "reference", "reference", "fern"],
  ] as const;
  const desktopAvif = heroImages?.desktopAvif ?? avif?.desktop;
  const mobileAvif = heroImages?.mobileAvif ?? avif?.mobile;
  const examInput = useRef<HTMLInputElement>(null);
  const date = examDate ? new Date(examDate + "T00:00:00Z") : null;
  const today = new Date(now);
  const days = date ? (date.getTime() - Date.UTC(today.getFullYear(), today.getMonth(), today.getDate())) / 86400000 : null;
  const nextLesson = next.route.page === "Syllabus" && next.route.lesson !== undefined ? lessons[next.route.lesson] : undefined;

  return (
    <>
      <section className="herbarium-hero" aria-labelledby="desk-title">
        <picture>
          {mobileAvif && <source type="image/avif" media={mobileHeroMedia} srcSet={mobileAvif} />}
          {desktopAvif && <source type="image/avif" media={`not all and ${mobileHeroMedia}`} srcSet={desktopAvif} />}
          <source media={mobileHeroMedia} srcSet={heroImages?.mobile ?? herbariumMobile} />
          <img className="herbarium-photo" src={heroImages?.desktop ?? herbarium} width={1774} height={887} alt="" fetchPriority="high" />
        </picture>
        <div className="ambient-sky" aria-hidden="true" />
        <div className="herbarium-opening desk-width">
          <div className="herbarium-title">
            <h1 id="desk-title" tabIndex={-1} ref={heading}>
              Your study <em>desk</em>
            </h1>
            <p>Prepare for Claude Certified Developer – Foundations.</p>
          </div>
          <div className="herbarium-resume">
            {nextLesson ? (
              <LessonIcon lesson={nextLesson} compact={false} />
            ) : (
              <StudyIcon kind={next.route.page === "Practice" ? "practice" : next.route.page === "Flashcards" ? "cards" : "book"} />
            )}
            <div>
              <h2>{next.title}</h2>
              <p>{next.detail}</p>
            </div>
            <a
              className="desk-primary"
              href={destination(next.route)}
              onClick={(event) => followStudyLink(event, next.open)}
            >
              {next.label}
            </a>
          </div>
          <a className="desk-map-link" href="#agent-loop">Explore the agent loop</a>
        </div>
      </section>

      <div className="desk-content desk-width">
        <AgentLoop />

        <section className="desk-study" aria-labelledby="study-tools-title">
          <div className="desk-section-header">
            <h2 id="study-tools-title" aria-label="Study tools">Study tools<ClaudePixel style="classic" /></h2>
            <a className="desk-date-link" href="#study-progress">
              <StudyGlyph kind="calendar" size={17} />
              {date ? "Exam plan" : "Set your exam date"}
            </a>
          </div>
          <div className="desk-tool-grid">
            {tools.map(([title, detail, style, icon, tone]) => (
              <a
                className={`desk-tool ${style}`}
                key={title}
                href={destination({ page: title })}
                onClick={(event) => followStudyLink(event, () => openTool(title))}
              >
                <Landscape section={title} />
                <StudyIcon kind={icon} tone={tone} />
                <span className="desk-tool-name">{title}</span>
                <span>{detail}</span>
              </a>
            ))}
          </div>
        </section>

        <div className="desk-reading-grid">
          <section className="desk-focus" aria-labelledby="desk-focus-title">
            <h2 id="desk-focus-title">Highest exam weight</h2>
            <ul>
              {examFocus.map(({ index, weight }) => (
                <li key={index}>
                  <button onClick={() => openDomain(index)}>
                    <span>{domains[index]}</span>
                    <strong aria-label={`${weight}% of the exam`}>{weight}%</strong>
                  </button>
                </li>
              ))}
            </ul>
            <button className="desk-text-button" onClick={() => openDomain(-1)}>View all domains</button>
          </section>
          <section className="desk-progress" id="study-progress" tabIndex={-1} aria-labelledby="desk-progress-title">
            <div className="progress-heading">
              <div>
                <h2 id="desk-progress-title">Your progress</h2>
                <p><strong>{completed} of {lessons.length}</strong> objectives checked</p>
              </div>
              <svg aria-hidden="true" width="78" height="76" viewBox="0 0 78 76" fill="none">
                <path d="M10 72Q40 55 57 14" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                {[ [22,64,-105], [27,59,16], [34,51,-99], [40,43,5], [46,35,-89], [51,26,-14], [55,19,-55] ].map(([x,y,angle], i) => (
                  <g key={i} transform={`translate(${x} ${y}) rotate(${angle})`}>
                    <path className="progress-leaf" d="M0 0Q8 -14 23 -5Q15 7 0 0Z" fill="currentColor"
                      opacity={.18 + .77 * Math.max(0, Math.min(1, completed * 7 / lessons.length - i))}
                      style={{ animationDelay: `${i * 45}ms` }} />
                    <path d="M0 0L17 -4" stroke="var(--study-paper)" strokeWidth=".9" />
                  </g>
                ))}
              </svg>
            </div>
            <div className="desk-progress-meter">
              <progress aria-label="Objectives checked" value={completed} max={lessons.length} />
            </div>
            {reviewLesson && (
              <div className="desk-review">
                <p>Suggested review</p>
                <a href={destination({ page: "Syllabus", lesson: reviewLesson.id })} onClick={(event) => followStudyLink(event, () => onReview(reviewLesson.id))}>
                  {reviewLesson.title}
                </a>
              </div>
            )}
            <div className="desk-exam">
              <label htmlFor="exam-date">Exam date</label>
              <input ref={examInput} id="exam-date" type="date" value={examDate ?? ""} onChange={(event) => {
                const value = event.currentTarget.value;
                if (!value || validExamDate(value)) onExamDate(value || undefined);
              }} />
              {date && <button type="button" onClick={() => {
                onExamDate();
                examInput.current?.focus();
              }}>Clear date</button>}
              <p role="status">
                {days === null ? "Optional. Set a date to see your countdown."
                  : days < 0 ? "The exam date has passed."
                    : days === 0 ? "Your exam is today."
                      : days === 1 ? "Your exam is tomorrow."
                        : `${days} days until your exam.`}
              </p>
            </div>
          </section>
        </div>
      </div>
    </>
  );
}
