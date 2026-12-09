type Shape = { line: string; inlay?: string };

// Fieldnotes icons share a 24-unit grid and a single inlay within the drawing.
const shapes = {
  architecture: {
    line: "M9 3.5h6v5H9zM12 8.5v4m-6 3v-3h12v3M3 15.5h6v5H3zm12 0h6v5h-6z",
    inlay: "M9 3.5h6v5H9z",
  },
  loop: {
    line: "M19.5 9A8 8 0 0 0 5 8.5M19.5 4.5V9H15M4.5 15A8 8 0 0 0 19 15.5M4.5 19.5V15H9",
    inlay: "m12 9 3 3-3 3-3-3z",
  },
  diagnose: {
    line: "M16 10.5a5.5 5.5 0 1 1-11 0 5.5 5.5 0 0 1 11 0Zm-1.5 4 5 5m-12-9h6",
    inlay: "M16 10.5a5.5 5.5 0 1 1-11 0 5.5 5.5 0 0 1 11 0Z",
  },
  messages: {
    line: "M5 4h12a2 2 0 0 1 2 2v7a2 2 0 0 1-2 2H9l-5 3v-4a2 2 0 0 1-1-1.7V6a2 2 0 0 1 2-2Zm2 4.25h8m-8 3.1h4m10-2v7.5a2 2 0 0 1-2 2h-2v2.25l-3.5-2.25H10",
    inlay: "M5 4h12a2 2 0 0 1 2 2v7a2 2 0 0 1-2 2H9l-5 3v-4a2 2 0 0 1-1-1.7V6a2 2 0 0 1 2-2Z",
  },
  boundary: {
    line: "M10 5H5a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h5m4-14h5a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2h-5M12 3v18M6.5 12h2m7-2h2m-2 4h2",
    inlay: "M14 5h5a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2h-5z",
  },
  release: {
    line: "M12 3 4 7.5v9L12 21l8-4.5v-9L12 3Zm-8 4.5 8 4.5 8-4.5M12 12v9M8 5.25l8 4.5v3.5",
    inlay: "m4 7.5 8-4.5 8 4.5-8 4.5z",
  },
  resilient: {
    line: "M4 16v2.5A1.5 1.5 0 0 0 5.5 20h13a1.5 1.5 0 0 0 1.5-1.5V16M4 8V5.5A1.5 1.5 0 0 1 5.5 4h13A1.5 1.5 0 0 1 20 5.5V8M3 12h4l2.5-4.5 3.5 9 2.5-4.5H21",
    inlay: "M7 12 9.5 7.5l3.5 9 2.5-4.5Z",
  },
  terminal: {
    line: "M5 4.5h14a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-11a2 2 0 0 1 2-2Zm-2 4h18m-14 3 2.5 2.25L7 16m5.5 0h4.5",
    inlay: "M5 4.5h14a2 2 0 0 1 2 2v2H3v-2a2 2 0 0 1 2-2Z",
  },
  extension: {
    line: "M10 5H5v5a2.5 2.5 0 1 1 0 5v4h4.5a2.5 2.5 0 1 1 5 0H19v-4.5a2.5 2.5 0 1 0 0-5V5h-4a2.5 2.5 0 0 0-5 0Z",
    inlay: "M10 5H5v5a2.5 2.5 0 1 1 0 5v4h4.5a2.5 2.5 0 1 1 5 0H19v-4.5a2.5 2.5 0 1 0 0-5V5h-4a2.5 2.5 0 0 0-5 0Z",
  },
  evaluation: {
    line: "M5 5h14a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2Zm3.5 8 2.25 2.25 4.75-5m-8 6.75h9",
    inlay: "M5 5h14a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2Z",
  },
  trace: {
    line: "M7.5 5.5H11v4.75m3 3.75h4.5v3m-11-11.5a2 2 0 1 1-4 0 2 2 0 0 1 4 0Zm1.5 4.75h5v5h-5zM18.5 17a2 2 0 1 1 0 4 2 2 0 0 1 0-4Z",
    inlay: "M9 10.25h5v5H9z",
  },
  generation: {
    line: "M4 6h6m4 0h6M4 12h10m4 0h2M4 18h2m4 0h10m-6-12a2 2 0 1 1-4 0 2 2 0 0 1 4 0Zm4 6a2 2 0 1 1-4 0 2 2 0 0 1 4 0Zm-8 6a2 2 0 1 1-4 0 2 2 0 0 1 4 0Z",
    inlay: "M18 12a2 2 0 1 1-4 0 2 2 0 0 1 4 0Z",
  },
  model: {
    line: "m12 3.5 8.5 4.25L12 12 3.5 7.75 12 3.5Zm-8.5 8.75L12 16.5l8.5-4.25M3.5 16.75 12 21l8.5-4.25",
    inlay: "m12 3.5 8.5 4.25L12 12 3.5 7.75Z",
  },
  cost: {
    line: "M4 17a8 8 0 1 1 16 0H4Zm8 0 3.5-5m-9.75 1.5h1.5m4.75-5V10m4.75 3.5h1.5M7 20h10",
    inlay: "M4 17a8 8 0 1 1 16 0H4Z",
  },
  context: {
    line: "M7.5 4.5H5a1 1 0 0 0-1 1v13a1 1 0 0 0 1 1h2.5m9-15H19a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1h-2.5M8 8h8m-8 4h8m-8 4h5",
    inlay: "M8 6.5h8a1.5 1.5 0 0 1 0 3H8a1.5 1.5 0 1 1 0-3Z",
  },
  prompt: {
    line: "M12 5H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h1v3l4-3h6a2 2 0 0 0 2-2v-2.5m-9.5 1.25.5-3 6-6a1.75 1.75 0 0 1 2.5 2.5l-6 6-3 .5ZM15 6l2.5 2.5",
    inlay: "m9.5 13.75.5-3 6-6a1.75 1.75 0 0 1 2.5 2.5l-6 6-3 .5Z",
  },
  validation: {
    line: "M8 5H7a2 2 0 0 0-2 2v3l-2 2 2 2v3a2 2 0 0 0 2 2h1m8-14h1a2 2 0 0 1 2 2v3l2 2-2 2v3a2 2 0 0 1-2 2h-1m-7-7 2 2 4-4",
    inlay: "M12 7.25a4.75 4.75 0 1 1 0 9.5 4.75 4.75 0 0 1 0-9.5Z",
  },
  citation: {
    line: "M6 5.5h11a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-9a2 2 0 0 1 2-2Zm4.25 4c-1.5.5-2.25 1.35-2.25 3.25h2.25m4.5-3.25c-1.5.5-2.25 1.35-2.25 3.25h2.25M8 16h7",
    inlay: "M6 5.5h11a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-9a2 2 0 0 1 2-2Z",
  },
  untrusted: {
    line: "M11 4H6a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-2m-7-12 7 7h-5a2 2 0 0 1-2-2V4ZM8 13h2m-2 3h5M21 6v3.5m0 3h.01",
    inlay: "m11 4 7 7h-5a2 2 0 0 1-2-2Z",
  },
  shield: {
    line: "M12 3.5 5 6v5.5c0 4.25 2.5 7.5 7 9 4.5-1.5 7-4.75 7-9V6l-7-2.5Zm-3 8.5 2.2 2.2 4.3-4.35",
    inlay: "M12 3.5 5 6v5.5c0 4.25 2.5 7.5 7 9 4.5-1.5 7-4.75 7-9V6l-7-2.5Z",
  },
  key: {
    line: "M14.5 4a5 5 0 0 0-4.6 7L4 17v3h3l1.75-1.75v-2.5h2.5l2-2a5 5 0 1 0 1.25-9.75Zm.75 4h.01",
    inlay: "M14.5 4a5 5 0 1 1-.01 10 5 5 0 0 1 .01-10Z",
  },
  tool: {
    line: "M20 6 16.5 9.5 14 7l3.5-3.5a5 5 0 0 0-6.25 6.75L4.5 17a2 2 0 1 0 2.8 2.8l6.75-6.75A5 5 0 0 0 20 6Z",
    inlay: "M20 6 16.5 9.5 14 7l3.5-3.5a5 5 0 0 0-6.25 6.75l2.8 2.8A5 5 0 0 0 20 6Z",
  },
  plug: {
    line: "M8.5 4v5m7-5v5M6 9h12v2.5a6 6 0 0 1-12 0V9Zm6 8.5V21m-3.25-9.25h6.5",
    inlay: "M6 9h12v2.5a6 6 0 0 1-12 0Z",
  },
  capability: {
    line: "M4 4h6v6H4zm10 10h6v6h-6zM4 14h6v6H4zm13-9v5m-2.5-2.5h5",
    inlay: "M4 4h6v6H4zm10 10h6v6h-6z",
  },
  book: {
    line: "M12 7.5c-2.75-2-5.5-2.6-9-1.5v12c3.5-1.1 6.25-.5 9 1.5 2.75-2 5.5-2.6 9-1.5V6c-3.5-1.1-6.25-.5-9 1.5Zm0 0v12m.1-5.5c.55-2.4 2.25-3.7 4.9-3.65-.45 2.4-2.1 3.7-4.9 3.65Z",
    inlay: "M12.1 14c.55-2.4 2.25-3.7 4.9-3.65-.45 2.4-2.1 3.7-4.9 3.65Z",
  },
  cards: {
    line: "M6 7.5V5a2 2 0 0 1 2-2h11a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2h-1.5M5 7.5h10.5a2 2 0 0 1 2 2V19a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V9.5a2 2 0 0 1 2-2ZM7 12h6.5M7 16h4",
    inlay: "M6 7.5V5a2 2 0 0 1 2-2h11a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2h-1.5V9.5a2 2 0 0 0-2-2Z",
  },
  practice: {
    line: "M9 5H6.5a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h11a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2H15M9 3.5h6v4H9zM8 12h8m-8 4h5",
    inlay: "M9 3.5h6v4H9z",
  },
  timer: {
    line: "M12 6a7.5 7.5 0 1 1 0 15 7.5 7.5 0 0 1 0-15Zm0 4v3.5l2 1.5M9.5 3h5m-2.5 0v3m5.5 2 1.5-1.5",
    inlay: "M12 6a7.5 7.5 0 1 1 0 15 7.5 7.5 0 0 1 0-15Z",
  },
  reference: {
    line: "M14 4H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V9l-5-5Zm0 0v4a1 1 0 0 0 1 1h4M9 12.5h6m-6 3.5h6",
    inlay: "M14 4v4a1 1 0 0 0 1 1h4Z",
  },
  video: {
    line: "M5 5.5h14a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-9a2 2 0 0 1 2-2ZM10 9l5 3-5 3Z",
    inlay: "M10 9l5 3-5 3Z",
  },
  credential: {
    line: "M12 3.5a5.5 5.5 0 1 1 0 11 5.5 5.5 0 0 1 0-11Zm-3.5 9.75L6 20l3.5-1 2.5 2 2.5-2 3.5 1-2.5-6.75M10 9l1.3 1.3L14 7.75",
    inlay: "M12 3.5a5.5 5.5 0 1 1 0 11 5.5 5.5 0 0 1 0-11Z",
  },
  complete: {
    line: "M12 3.5a8.5 8.5 0 1 1 0 17 8.5 8.5 0 0 1 0-17Zm-4 8.75 2.75 2.75 5.25-5.5",
    inlay: "M12 3.5a8.5 8.5 0 1 1 0 17 8.5 8.5 0 0 1 0-17Z",
  },
  check: { line: "m5 12.5 4.25 4.25L19 7.25" },
  partial: { line: "M12 4a8 8 0 1 1 0 16 8 8 0 0 1 0-16Zm-3.5 8h7" },
  calendar: { line: "M5 5.5h14a2 2 0 0 1 2 2v10.75a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7.5a2 2 0 0 1 2-2Zm-2 5h18M8 3.75v4m8-4v4m-7 7h.01m3 0h.01m3 0h.01" },
  backup: { line: "M7 17.5H6a4 4 0 0 1-.75-7.9 6.25 6.25 0 0 1 12.05-1.1 4.5 4.5 0 0 1 .7 9h-1m-5-5v7.5m-2.75-2.75L12 20l2.75-2.75" },
  export: { line: "M4 14.75v3.5a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-3.5M12 3.75v11m-4-4 4 4 4-4" },
  import: { line: "M4 14.75v3.5a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-3.5M12 14.75v-11m-4 4 4-4 4 4" },
  print: { line: "M7 9V4h10v5M7 17H5a2 2 0 0 1-2-2v-4a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2h-2m-10-3h10v6H7zM7 12h.01" },
  menu: { line: "M4.5 8h15m-15 4h15m-15 4h15" },
  close: { line: "m6 6 12 12m0-12L6 18" },
  syllabus: { line: "M5 5h14M5 12h14M5 19h14M5 5v14m4-14v14" },
} satisfies Record<string, Shape>;

type Glyph = keyof typeof shapes;
type Tone = "fern" | "wheat" | "clay" | "mist";

export const lessonGlyphs = [
  "architecture", "loop", "diagnose", "messages", "boundary", "release", "resilient", "terminal",
  "extension", "evaluation", "trace", "generation", "model", "cost", "context", "prompt",
  "validation", "citation", "untrusted", "shield", "key", "tool", "plug", "capability",
] as const satisfies readonly Glyph[];

const domainTones: readonly Tone[] = ["fern", "mist", "wheat", "fern", "wheat", "mist", "clay", "fern"];

export function StudyGlyph({ kind, size = 18 }: { kind: Glyph; size?: number }) {
  const { line, inlay }: Shape = shapes[kind];
  return (
    <svg className="study-glyph" data-glyph={kind} viewBox="0 0 24 24" width={size} height={size} aria-hidden="true" focusable="false">
      {inlay && <path className="study-glyph__inlay" d={inlay} />}
      <path className="study-glyph__line" d={line} />
    </svg>
  );
}

export default function StudyIcon({ kind, tone = "fern", compact = false }: { kind: Glyph; tone?: Tone; compact?: boolean }) {
  return (
    <span className={`study-icon${compact ? " study-icon--compact" : ""}`} data-tone={tone} aria-hidden="true">
      <StudyGlyph kind={kind} />
    </span>
  );
}

export function LessonIcon({ lesson, compact = true }: { lesson: { id: number; d: number }; compact?: boolean }) {
  return <StudyIcon kind={lessonGlyphs[lesson.id]} tone={domainTones[lesson.d]} compact={compact} />;
}
