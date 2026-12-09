import { lessons } from "./lessons";
import type { State } from "./state";

const examDateFormat = new Intl.DateTimeFormat(undefined, { dateStyle: "medium", timeZone: "UTC" });

export default function ProgressSummary({ state }: { state: State }) {
  const checked = Object.values(state.checks).filter((value) => value === 0).length;
  const rounds = state.runs.filter((run) => run.done).length;
  const queued = state.review?.queue.length ?? 0;
  return (
    <>
      <p>{checked} {checked === 1 ? "lesson" : "lessons"} checked · {rounds} completed {rounds === 1 ? "round" : "rounds"}</p>
      <p>Current lesson <strong>{lessons[state.lesson].title}</strong></p>
      {queued > 0 && <p>{queued} {queued === 1 ? "flashcard" : "flashcards"} left in review</p>}
      {state.examDate && <p>Exam date <time dateTime={state.examDate}>{examDateFormat.format(new Date(state.examDate + "T00:00:00Z"))}</time></p>}
    </>
  );
}
