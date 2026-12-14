import { useEffect, useRef, useState } from "react";
import { lessonGlyphs, StudyGlyph } from "./StudyIcon";
import {
  commonMistakes,
  domainNotes,
  foundations,
  guideEffective,
  quickDecisions,
  samplePatterns,
  twoDayPlan,
} from "./cheat-sheet-content";
import { recallScenarios } from "./cheat-sheet-practice";
import { domains, guide, lessons, weights } from "./lessons";
import { featuredVideos } from "./resources";
import { destination, followStudyLink } from "./study-navigation";
import "./cheat-sheet.css";

const topSections = [
  ["review", "Five-minute review"],
  ["two-day", "Two-day plan"],
  ["terms", "Core vocabulary"],
] as const;
const finalSections = [
  ["examples", "Worked examples"],
  ["mistakes", "Common mistakes"],
  ["recall", "Recall practice"],
  ["sources", "Official sources"],
] as const;
const highPriority = weights[0] + weights[1] + weights[5];
const samples = `${guide}#page=9`;
const practice = destination({ page: "Practice" });

const comparisons = [
  ["Fixed steps or approval", "Workflow", "Code controls order and gates"],
  ["Open-ended investigation", "Bounded agent", "The model chooses its next step"],
  ["Personalized output now", "Streaming Messages", "The UI can display incremental output"],
  ["Bulk output can wait", "Message Batches", "Process independent requests asynchronously"],
] as const;

function jumpTo(id: string) {
  const heading = document.getElementById(`ccdv-${id}`);
  heading?.focus({ preventScroll: true });
  heading?.scrollIntoView({ block: "start" });
}

function Recall({ scenario, index }: { scenario: (typeof recallScenarios)[number]; index: number }) {
  const [open, setOpen] = useState(false);
  const answerId = `ccdv-answer-${index}`;
  return (
    <article className="ccdv-card ccdv-recall">
      <h3>{scenario.title}</h3>
      {"trace" in scenario && <pre className="ccdv-trace">{scenario.trace}</pre>}
      <p>{scenario.prompt}</p>
      <button className="ccdv-reveal" type="button" aria-expanded={open} aria-controls={answerId} onClick={() => setOpen(!open)}>
        {open ? "Hide answer" : "Reveal answer"}<span className="sr-only"> for {scenario.title}</span>
      </button>
      <div className="ccdv-answer" id={answerId} hidden={!open}>
        <p><strong>{scenario.answer}</strong></p>
        <p>{scenario.why}</p>
      </div>
    </article>
  );
}

function SectionIndex() {
  const [active, setActive] = useState("review");
  const index = useRef<HTMLElement>(null);
  useEffect(() => {
    const headings = Array.from(document.querySelectorAll<HTMLElement>(".ccdv-content h2[id]"));
    let frame = 0;
    const track = () => {
      frame = 0;
      const threshold = Math.max(144, innerHeight * .22);
      let current = headings[0];
      for (const heading of headings) {
        if (heading.getBoundingClientRect().top > threshold) break;
        current = heading;
      }
      if (scrollY + innerHeight >= document.documentElement.scrollHeight - 2) current = headings.at(-1)!;
      setActive(current.id.slice(5));
    };
    const schedule = () => { if (!frame) frame = requestAnimationFrame(track); };
    const observer = new ResizeObserver(schedule);
    observer.observe(document.querySelector(".ccdv-content")!);
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      cancelAnimationFrame(frame);
    };
  }, []);
  useEffect(() => {
    const nav = index.current;
    const button = nav?.querySelector<HTMLElement>('[aria-current="location"]');
    if (!nav || !button || !nav.clientHeight || nav.contains(document.activeElement)) return;
    const y = button.offsetTop;
    if (y < nav.scrollTop) nav.scrollTop = y;
    if (y + button.offsetHeight > nav.scrollTop + nav.clientHeight)
      nav.scrollTop = y + button.offsetHeight - nav.clientHeight;
  }, [active]);
  const current = (id: string) => active === id ? "location" as const : undefined;
  return <>
    <nav ref={index} className="ccdv-index" aria-label="Cheat sheet sections">
      <strong>On this sheet</strong>
      {topSections.map(([id, label]) => <button key={id} aria-current={current(id)} type="button" onClick={() => jumpTo(id)}>{label}</button>)}
      <strong>Exam domains</strong>
      {domainNotes.map((domain, index) => (
        <button key={domain.id} aria-current={current(domain.id)} type="button" onClick={() => jumpTo(domain.id)}>{domain.shortName}<span>{weights[index]}%</span></button>
      ))}
      <div className="ccdv-index-end">
        {finalSections.map(([id, label]) => <button key={id} aria-current={current(id)} type="button" onClick={() => jumpTo(id)}>{label}</button>)}
      </div>
    </nav>
    <label className="ccdv-mobile-index">
      <span className="sr-only">Jump to a cheat sheet section</span>
      <select value={active} onChange={event => {
        const id = event.currentTarget.value;
        jumpTo(id === "restart" ? active : id);
      }}>
        <option value="restart">Back to section start</option>
        {topSections.map(([id, label]) => <option key={id} value={id}>{label}</option>)}
        <optgroup label="Exam domains">
          {domainNotes.map((domain, index) => <option key={domain.id} value={domain.id}>{domain.shortName} · {weights[index]}%</option>)}
        </optgroup>
        {finalSections.map(([id, label]) => <option key={id} value={id}>{label}</option>)}
      </select>
    </label>
  </>;
}

export default function CheatSheet({ read }: { read: (id: number) => void }) {
  return (
    <div className="ccdv-sheet">
      <div className="ccdv-intro">
        <div>
          <p>Use this guide to learn the essentials in two days or refresh your memory after studying. Start with the five-minute review, then use the domain notes and recall questions to check what you remember.</p>
          <small>CCDV-F · Exam guide v1.1 · Effective {guideEffective}</small>
        </div>
        <button type="button" className="ccdv-print" onClick={() => window.print()}><StudyGlyph kind="print" size={17} /> Print cheat sheet</button>
        <dl className="ccdv-facts">
          <div><dt>Scenario questions</dt><dd>70</dd></div>
          <div><dt>Time limit</dt><dd>120 min</dd></div>
          <div><dt>Passing score, scaled</dt><dd>720</dd></div>
        </dl>
      </div>

      <div className="ccdv-layout">
        <SectionIndex />
        <div className="ccdv-content">
          <section aria-labelledby="ccdv-review">
            <h2 id="ccdv-review" tabIndex={-1}>Five-minute review</h2>
            <p className="ccdv-callout"><strong>Start where the exam puts the most weight.</strong> Applications and Integration, Agents and Workflows, and Prompt and Context Engineering account for about {highPriority}% of scored questions.</p>
            <ul className="ccdv-decisions">
              {quickDecisions.map(([label, description]) => <li key={label}><strong>{label}</strong><span>{description}</span></li>)}
            </ul>
            <table className="ccdv-comparison" aria-label="Choosing an architecture or API mode">
              <thead><tr><th scope="col">When you need</th><th scope="col">Choose</th><th scope="col">Why</th></tr></thead>
              <tbody>
                {comparisons.map(([need, choice, reason]) => <tr key={need}><th scope="row">{need}</th><td data-label="Choose">{choice}</td><td data-label="Why">{reason}</td></tr>)}
              </tbody>
            </table>
          </section>

          <section aria-labelledby="ccdv-two-day">
            <h2 id="ccdv-two-day" tabIndex={-1}>Two-day plan</h2>
            <div className="ccdv-plan">
              {twoDayPlan.map(({ day, title, steps }) => (
                <div className="ccdv-card" key={day}>
                  <h3>{day} · {title}</h3>
                  <ol>{steps.map((step) => <li key={step}>{step}</li>)}</ol>
                </div>
              ))}
            </div>
            <div className="ccdv-exam-tip">
              <h3>Hands-on rehearsal</h3>
              <p>Build a small order tracker with a read-only lookup tool and sample data. Run three cases, one with a valid order, one missing its ID and one belonging to another customer. Check the tool arguments, result ID and final answer. The last two cases should ask for clarification or deny access without exposing another order.</p>
            </div>
            <div className="ccdv-exam-tip">
              <h3>During the exam</h3>
              <p>Allow about 100 seconds per question on average. Check how many answers to select, then find the hard constraint and choose the fix that addresses the stated failure. Treat every question equally because the 10 unscored items are unidentified. The passing mark of 720 uses a 100–1,000 scale.</p>
            </div>
            <ul className="ccdv-links" aria-label="Recommended YouTube videos for the two-day plan">
              <li><a href={featuredVideos[0].url}>Watch first · freeCodeCamp course</a></li>
              <li><a href={featuredVideos[1].url}>Quick review · SquareBrackets in one hour</a></li>
            </ul>
          </section>

          <section aria-labelledby="ccdv-terms">
            <h2 id="ccdv-terms" tabIndex={-1}>Core vocabulary</h2>
            <dl className="ccdv-terms">
              {foundations.map(([term, definition]) => <div key={term}><dt>{term}</dt><dd>{definition}</dd></div>)}
            </dl>
            <figure className="ccdv-flow">
              <figcaption>One client tool turn</figcaption>
              <ol>
                <li>Model proposes a tool call</li>
                <li>App validates and runs it</li>
                <li>App returns the matching result</li>
                <li>Model continues or answers</li>
              </ol>
            </figure>
          </section>

          {domainNotes.map(({ id, objectives, sources }, index) => (
            <section className="ccdv-domain" key={id} aria-labelledby={`ccdv-${id}`}>
              <div className="ccdv-domain-head">
                <h2 id={`ccdv-${id}`} tabIndex={-1}>{domains[index]}</h2>
                <span aria-label={`${weights[index]} percent of scored questions`}>{weights[index]}%</span>
              </div>
              {objectives.map(({ lesson, points, cue }) => (
                <article className="ccdv-objective" key={lesson}>
                  <h3>{lessons[lesson].title}</h3>
                  <ul>{points.map((point) => <li key={point}>{point}</li>)}</ul>
                  <p className="ccdv-cue"><strong>Exam cue</strong> {cue}</p>
                  <a className="ccdv-lesson" href={destination({ page: "Syllabus", lesson })} onClick={(event) => followStudyLink(event, () => read(lesson))}>
                    <StudyGlyph kind={lessonGlyphs[lesson]} size={17} /> Review lesson<span className="sr-only"> on {lessons[lesson].title}</span>
                  </a>
                </article>
              ))}
              <ul className="ccdv-links" aria-label={`Documentation for ${domains[index]}`}>
                {sources.map(({ url, label }) => <li key={url}><a href={url}>{label}</a></li>)}
              </ul>
            </section>
          ))}

          <section aria-labelledby="ccdv-examples">
            <h2 id="ccdv-examples" tabIndex={-1}>Worked examples</h2>
            <p>The official samples cover streaming, prompt caching, and tool design. Practice spotting the evidence that makes one fix fit.</p>
            <div className="ccdv-examples">
              {samplePatterns.map(({ title, signal, decision }) => (
                <article className="ccdv-card" key={title}>
                  <h3>{title}</h3>
                  <p>{signal}</p>
                  <p><strong>{decision}</strong></p>
                </article>
              ))}
            </div>
          </section>

          <section aria-labelledby="ccdv-mistakes">
            <h2 id="ccdv-mistakes" tabIndex={-1}>Common mistakes</h2>
            <ul className="ccdv-decisions ccdv-mistakes">
              {commonMistakes.map(([mistake, correction]) => <li key={mistake}><strong>{mistake}</strong><span>{correction}</span></li>)}
            </ul>
          </section>

          <section aria-labelledby="ccdv-recall">
            <h2 id="ccdv-recall" tabIndex={-1}>Recall practice</h2>
            <p>Say or write your answer first, then reveal the reasoning. These original drills cover all eight domains.</p>
            <div className="ccdv-recalls">
              {recallScenarios.map((scenario, index) => <Recall key={scenario.title} scenario={scenario} index={index} />)}
            </div>
            <a className="ccdv-practice" href={practice}>Start a practice round</a>
          </section>

          <section aria-labelledby="ccdv-sources">
            <h2 id="ccdv-sources" tabIndex={-1}>Official sources</h2>
            <p>Anthropic publishes approximate weights by domain and three sample questions with answer explanations. Use the weights to prioritize study and the samples to practice the exam format.</p>
            <ul className="ccdv-links">
              <li><a href={guide}>Read Anthropic’s exam guide (PDF)</a></li>
              <li><a href={samples}>Try the three official sample questions (PDF)</a></li>
            </ul>
          </section>
        </div>
      </div>
    </div>
  );
}
