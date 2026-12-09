type StudyIconProps = {
  kind: "book" | "brain" | "practice" | "layers";
  className?: string;
};

/** Original Fieldnotes study marks: hand-built vector art, with no icon font dependency. */
export default function StudyIcon({ kind, className = "" }: StudyIconProps) {
  return (
    <span className={`study-icon study-icon--${kind} ${className}`} aria-hidden="true">
      <svg viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
        {kind === "book" && (
          <>
            <path d="M8.5 12.4c5.7-2.1 10.9-.8 15.5 3.2v23c-4.6-4-9.8-5.3-15.5-3.2v-23Z" className="study-icon__fill" />
            <path d="M39.5 12.4c-5.7-2.1-10.9-.8-15.5 3.2v23c4.6-4 9.8-5.3 15.5-3.2v-23Z" className="study-icon__fill-soft" />
            <path d="M8.5 12.4c5.7-2.1 10.9-.8 15.5 3.2m0 0c4.6-4 9.8-5.3 15.5-3.2v23c-5.7-2.1-10.9-.8-15.5 3.2-4.6-4-9.8-5.3-15.5-3.2v-23Z" className="study-icon__line" />
            <path d="M24 15.6v23M13 18.2c2.6-.4 4.9 0 7 1.1m-7 4.2c2.6-.4 4.9 0 7 1.1m15-6.4c-2.6-.4-4.9 0-7 1.1m7 3.1c-2.6-.4-4.9 0-7 1.1" className="study-icon__detail" />
            <path d="M23.9 19c.1-3.5 2-6 5.5-7.2-.1 3.4-2 5.8-5.5 7.2Z" className="study-icon__accent" />
          </>
        )}
        {kind === "brain" && (
          <>
            <path d="M23.7 11.5c-2.1-3-7.1-2.1-8 1.5-4 .2-6.2 4.7-4.2 8-3.2 2.8-2.2 7.7 1.6 9.1-.2 4.1 4.1 6.7 7.8 4.6.9 1.8 2.1 2.8 4.1 2.8V11.5h-1.3Z" className="study-icon__fill-soft" />
            <path d="M24.3 11.5c2.1-3 7.1-2.1 8 1.5 4 .2 6.2 4.7 4.2 8 3.2 2.8 2.2 7.7-1.6 9.1.2 4.1-4.1 6.7-7.8 4.6-.9 1.8-2.1 2.8-4.1 2.8V11.5h1.3Z" className="study-icon__fill" />
            <path d="M24 11.4v26m-.2-20.1c-2-2.9-6.4-2.5-7.4.6m7.3 5.2c-3.2-2.5-7.1-.6-7.3 2.3m7.4 4c-2.5-2.7-6.2-1.7-7.4.8m7.8-12.3c2-2.9 6.4-2.5 7.4.6m-7.3 5.2c3.2-2.5 7.1-.6 7.3 2.3m-7.4 4c2.5-2.7 6.2-1.7 7.4.8" className="study-icon__line" />
            <path d="M31.5 8.3c2.2 1.2 3.3 2.9 3.3 5.3-2.7-.2-4.1-1.9-4.4-4.9l1.1-.4Z" className="study-icon__accent" />
          </>
        )}
        {kind === "practice" && (
          <>
            <path d="M17 11.2h-3.4a3 3 0 0 0-3 3v22.3a3 3 0 0 0 3 3h20.8a3 3 0 0 0 3-3V14.2a3 3 0 0 0-3-3H31" className="study-icon__fill-soft" />
            <path d="M17 11.2h-3.4a3 3 0 0 0-3 3v22.3a3 3 0 0 0 3 3h20.8a3 3 0 0 0 3-3V14.2a3 3 0 0 0-3-3H31" className="study-icon__line" />
            <path d="M18 8.5h12a2 2 0 0 1 2 2v4H16v-4a2 2 0 0 1 2-2Z" className="study-icon__fill" />
            <path d="M18 8.5h12a2 2 0 0 1 2 2v4H16v-4a2 2 0 0 1 2-2Z" className="study-icon__line" />
            <path d="m17 24 3.1 3.1 5.5-6.2m-8.6 12h14" className="study-icon__detail" />
            <path d="M36.8 10.3c2 .2 3.4 1.5 4 3.8-2.7.5-4.3-.6-4.8-3.2l.8-.6Z" className="study-icon__accent" />
          </>
        )}
        {kind === "layers" && (
          <>
            <path d="m8 17 16-8 16 8-16 8-16-8Z" className="study-icon__fill" />
            <path d="m8 24 16 8 16-8M8 30l16 8 16-8" className="study-icon__line" />
            <path d="M24 26v-8m0 3c.5-3.5 2.5-5.3 6-5.7-.2 3.7-2.2 5.6-6 5.7Z" className="study-icon__accent" />
            <path d="M24 26v-8" className="study-icon__detail" />
          </>
        )}
      </svg>
    </span>
  );
}
