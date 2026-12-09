import { memo, useMemo, useRef, useState, type Ref } from "react";
import StudyIcon from "./StudyIcon";
import { domains, lessons, weights } from "./lessons";
import { grade } from "./questions";
import { isScored, questions, type Run } from "./state";
import { destination, followStudyLink } from "./study-navigation";

type Filter = "review" | "all" | "unscored";
type Outcome = "correct" | "partial" | "incorrect" | "unanswered";

const labels: Record<Outcome, string> = {
  correct: "Correct",
  partial: "Partially correct",
  incorrect: "Incorrect",
  unanswered: "Unanswered",
};

function report(run: Run) {
  const entries = run.items.map((id, index) => {
    const question = questions[id];
    const response = run.responses[index];
    const score = response ? grade(question, response) : 0;
    const outcome: Outcome = !response ? "unanswered" : score === 1 ? "correct" : score === 0 ? "incorrect" : "partial";
    return { question, response, score, outcome, number: index + 1, scored: isScored(run, index) };
  });
  const scored = entries.filter((entry) => entry.scored);
  const missed = scored.filter((entry) => entry.score < 1);
  const counts = { correct: 0, partial: 0, incorrect: 0, unanswered: 0 };
  for (const entry of scored) counts[entry.outcome]++;
  const accuracy = Math.round(100 * scored.reduce((sum, entry) => sum + entry.score, 0) / scored.length);
  const coverage = domains.flatMap((name, id) => {
    const items = scored.filter(({ question }) => lessons[question.lesson].d === id);
    if (items.length === 0) return [];
    return [{
      id,
      name,
      accuracy: Math.round(100 * items.reduce((sum, entry) => sum + entry.score, 0) / items.length),
    }];
  }).sort((a, b) => a.accuracy - b.accuracy || weights[b.id] - weights[a.id]);
  const priorities = [...new Set(missed.map(({ question }) => question.lesson))];
  return { entries, scored, missed, counts, accuracy, coverage, priorities };
}

type Props = {
  run: Run;
  heading: Ref<HTMLHeadingElement>;
  read: (lesson: number) => void;
  again: (lessons: number[]) => void;
};

type AnswerEntry = ReturnType<typeof report>["entries"][number];

const ReviewAnswer = memo(function ReviewAnswer({ entry, read }: { entry: AnswerEntry; read: Props["read"] }) {
  const [showExplanation, setShowExplanation] = useState(false);
  const { question, response, outcome, number, scored } = entry;
  const lesson = lessons[question.lesson];
  return (
    <details className="round-answer">
      <summary onClick={() => setShowExplanation(true)}>
        <span>Question {number}<small>{lesson.title}</small></span>
        <span className="round-outcome" data-outcome={outcome}>{labels[outcome]}{!scored && " · unscored"}</span>
      </summary>
      {showExplanation && (
        <div className="round-answer-copy">
          <p>{question.text}</p>
          <dl>
            <div><dt>Your answer</dt><dd>{response?.map((id) => question.options[id]).join(" / ") || "Unanswered"}</dd></div>
            <div><dt>Expected answer</dt><dd>{question.key.map((id) => question.options[id]).join(" / ")}</dd></div>
          </dl>
          <p>{question.why}</p>
          <a href={destination({ page: "Syllabus", lesson: lesson.id })} onClick={(event) => followStudyLink(event, () => read(lesson.id))}>
            Review {lesson.title}
          </a>
        </div>
      )}
    </details>
  );
});

export default function RoundReview({ run, heading, read, again }: Props) {
  const round = useMemo(() => report(run), [run]);
  const [filter, setFilter] = useState<Filter>(round.missed.length ? "review" : "all");
  const [domain, setDomain] = useState<number | null>(null);
  const [allDomains, setAllDomains] = useState(false);
  const answerHeading = useRef<HTMLHeadingElement>(null);
  const inDomain = domain === null ? round.entries : round.entries.filter(({ question }) => lessons[question.lesson].d === domain);
  const missed = inDomain.filter((entry) => entry.scored && entry.score < 1);
  const unscored = inDomain.filter((entry) => !entry.scored);
  const visible = filter === "review" ? missed : filter === "unscored" ? unscored : inDomain;
  const shownDomains = allDomains ? round.coverage : round.coverage.slice(0, 2);
  const filters: { id: Filter; label: string; count: number }[] = [
    { id: "review", label: "Needs review", count: missed.length },
    { id: "all", label: "All answers", count: inDomain.length },
  ];
  if (run.mock) filters.push({ id: "unscored", label: "Unscored", count: unscored.length });

  function reviewDomain(id: number | null) {
    setDomain(id === domain ? null : id);
    requestAnimationFrame(() => answerHeading.current?.focus());
  }

  return (
    <section className="round-review" aria-labelledby="round-review-title">
      <div className="round-summary">
        <div>
          <StudyIcon kind="complete" />
          <h2 id="round-review-title" tabIndex={-1} ref={heading}>Round complete</h2>
          <p>Practice accuracy across {round.scored.length} scored scenarios.</p>
          <dl className="round-breakdown">
            {([
              ["correct", "Correct"],
              ["partial", "Partial"],
              ["incorrect", "Incorrect"],
              ["unanswered", "Unanswered"],
            ] as const).map(([key, label]) => (
              <div key={key}><dt>{label}</dt><dd>{round.counts[key]}</dd></div>
            ))}
          </dl>
          <button className="primary" type="button" onClick={() => again(round.priorities)}>
            {round.missed.length ? "Practice these topics" : "Start another challenge"}
          </button>
        </div>
        <div className="round-score">
          <svg viewBox="0 0 120 120" aria-hidden="true">
            <circle cx="60" cy="60" r="53" className="round-score-track" />
            {round.accuracy > 0 && (
              <circle cx="60" cy="60" r="53" pathLength="100" strokeDasharray={`${round.accuracy} 100`} transform="rotate(-90 60 60)" className="round-score-fill" />
            )}
          </svg>
          <span>{round.accuracy}%</span>
        </div>
      </div>
      <div className="round-content">
        <aside className="round-plan" aria-labelledby="round-plan-title">
          <h3 id="round-plan-title">Where to study next</h3>
          <ul className="round-coverage" id="round-domain-list">
            {shownDomains.map((entry) => (
              <li key={entry.id}>
                <button type="button" aria-pressed={domain === entry.id} aria-controls="round-answer-list" onClick={() => reviewDomain(entry.id)}>
                  <span>{entry.name}</span><strong>{entry.accuracy}<span className="sr-only"> percent accuracy</span><span aria-hidden="true">%</span></strong>
                </button>
              </li>
            ))}
          </ul>
          {round.coverage.length > 2 && (
            <button type="button" className="round-domain-toggle" aria-expanded={allDomains} aria-controls="round-domain-list" onClick={() => setAllDomains(!allDomains)}>
              {allDomains ? "Show fewer domains" : "Show all domain scores"}
            </button>
          )}
        </aside>
        <section className="round-answers" aria-labelledby="round-answers-title">
          <h3 id="round-answers-title" tabIndex={-1} ref={answerHeading}>Answer review</h3>
          {domain !== null && (
            <div className="round-answer-scope">
              <strong>{domains[domain]}</strong>
              <button type="button" onClick={() => reviewDomain(null)}>Clear domain filter</button>
            </div>
          )}
          <div className="round-filters" role="group" aria-label="Filter reviewed answers">
            {filters.map(({ id, label, count }) => (
              <button key={id} type="button" aria-pressed={filter === id} onClick={() => setFilter(id)}>
                {label} <span>{count}</span>
              </button>
            ))}
          </div>
          <p className="sr-only" role="status">{visible.length} {visible.length === 1 ? "answer" : "answers"} shown{domain === null ? "" : ` for ${domains[domain]}`}</p>
          <div id="round-answer-list">
            {visible.length === 0 && <p>{filter === "unscored" ? "Choose a different domain to see unscored questions." : "Every scored answer here was correct."}</p>}
            {visible.map((entry) => <ReviewAnswer key={entry.question.id} entry={entry} read={read} />)}
          </div>
        </section>
      </div>
    </section>
  );
}
