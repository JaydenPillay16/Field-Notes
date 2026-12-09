import { Flag } from "lucide-react";
import StudyIcon from "./StudyIcon";
import type { Ref } from "react";
import Terrain, { loopSteps } from "./Terrain";
import { domains, lessons, weights } from "./lessons";
const herbarium = new URL("./assets/herbarium-desk.webp", import.meta.url).href;

const examFocus = weights
  .map((weight, index) => ({ weight, index }))
  .sort((a, b) => b.weight - a.weight)
  .slice(0, 3);

type StudyDeskProps = {
  heading: Ref<HTMLHeadingElement>;
  current: (typeof lessons)[number];
  resumePractice: boolean;
  due: number;
  completed: number;
  daysToExam: number;
  reviewDomain?: number;
  mapStep: number;
  setMapStep: (step: number) => void;
  resume: () => void;
  openDomain: (domain: number) => void;
  openTool: (tool: "Flashcards" | "Practice" | "Cheat sheet") => void;
};

export default function StudyDesk({
  heading, current, resumePractice, due, completed, daysToExam,
  reviewDomain, mapStep, setMapStep, resume, openDomain, openTool,
}: StudyDeskProps) {
  const tools = [
    ["Flashcards", due === 1 ? "1 card due" : `${due} cards due`, "recall"],
    ["Practice", "10 exam scenarios", "practice"],
    ["Cheat sheet", "5-minute review", "reference"],
  ] as const;

  return (
    <>
      <section className="herbarium-hero" aria-labelledby="desk-title">
        <img className="herbarium-photo" src={herbarium} alt="" fetchPriority="high" />
        <div className="herbarium-opening desk-width">
          <div className="herbarium-title">
            <h1 id="desk-title" tabIndex={-1} ref={heading}>
              Your study <em>desk.</em>
            </h1>
            <p>Learn the concepts. Practise applying them.</p>
          </div>
          <div className="herbarium-resume">
            <StudyIcon kind="book" />
            <div>
              <h2>{resumePractice ? "Practice in progress" : current.title}</h2>
              {!resumePractice && <p>{domains[current.d]}</p>}
            </div>
            <button className="desk-primary" onClick={resume}>
              {resumePractice ? "Resume practice" : "Continue lesson"}
            </button>
          </div>
        </div>
      </section>

      <div className="desk-content desk-width">
        <section className="desk-study" aria-labelledby="study-tools-title">
          <div className="desk-section-header">
            <h2 id="study-tools-title">Study tools</h2>
            <p className="desk-deadline">
              <Flag size={17} aria-hidden="true" />
              <span>
                Exam goal <time dateTime="2026-12-31">31 December 2026</time>
                {daysToExam > 0 && <span className="desk-days"> · {daysToExam} days to go</span>}
              </span>
            </p>
          </div>
          <div className="desk-tool-grid">
            {tools.map(([title, detail, tone]) => (
              <button className={`desk-tool ${tone}`} key={title} onClick={() => openTool(title)}>
                <StudyIcon kind={tone === "recall" ? "brain" : tone === "practice" ? "practice" : "book"} />
                <span className="desk-tool-name">{title}</span>
                <span>{detail}</span>
              </button>
            ))}
          </div>
        </section>

        <div className="desk-reading-grid">
          <section className="desk-loop" aria-labelledby="desk-loop-title">
            <div className="desk-loop-art"><Terrain step={mapStep} /></div>
            <div className="desk-loop-copy">
              <h2 id="desk-loop-title">Walk the <em>agent loop.</em></h2>
              <div className="desk-loop-controls" role="group" aria-label="Agent loop steps">
                {loopSteps.map(([name], i) => (
                  <button key={name} aria-pressed={i === mapStep} onClick={() => setMapStep(i)}>
                    {name}
                  </button>
                ))}
              </div>
              <p className="desk-loop-note" aria-live="polite">
                <span key={mapStep}>{loopSteps[mapStep][1]}</span>
              </p>
            </div>
          </section>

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
        </div>

        <section className="desk-progress" aria-labelledby="desk-progress-title">
          <div>
            <h2 id="desk-progress-title">Your progress</h2>
            <p><strong>{completed} of {lessons.length}</strong> objectives checked</p>
          </div>
          <div className="desk-progress-meter">
            <progress aria-label="Objectives checked" value={completed} max={lessons.length} />
          </div>
          {reviewDomain !== undefined && (
            <button className="desk-text-button" onClick={() => openDomain(reviewDomain)}>
              Review {domains[reviewDomain]}
            </button>
          )}
        </section>
      </div>
    </>
  );
}
