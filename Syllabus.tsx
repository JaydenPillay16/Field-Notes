import { useRef } from "react";
import ClaudePixel from "./ClaudePixel";
import Primer from "./Primer";
import { LessonIcon, StudyGlyph } from "./StudyIcon";
import { domains, lessons, weights } from "./lessons";
import { destination, followStudyLink } from "./study-navigation";
import type { State } from "./state";

type Props = {
  state: State;
  domain: number;
  search: string;
  onDomain: (domain: number) => void;
  onSearch: (search: string) => void;
  onLesson: (lesson: number) => void;
};

export default function Syllabus({ state, domain, search, onDomain, onSearch, onLesson }: Props) {
  const searchInput = useRef<HTMLInputElement>(null);
  const term = search.trim().toLocaleLowerCase();
  const completed = lessons.filter((lesson) => state.checks[lesson.id] === 0).length;
  const chapters = domains.map((name, index) => {
    const all = lessons.filter((lesson) => lesson.d === index);
    return {
      name,
      index,
      total: all.length,
      done: all.filter((lesson) => state.checks[lesson.id] === 0).length,
      matches: all.filter((lesson) => `${name} ${lesson.title}`.toLocaleLowerCase().includes(term)),
    };
  });
  const visible = chapters.filter((chapter) =>
    (domain === -1 || chapter.index === domain) && chapter.matches.length,
  );
  const matches = visible.reduce((count, chapter) => count + chapter.matches.length, 0);

  return (
    <div className="syllabus-layout">
      <aside className="syllabus-index" aria-label="Syllabus filters">
        <div className="syllabus-progress">
          <p><strong>{completed} of {lessons.length}</strong> lessons checked</p>
          <progress aria-label="Lessons checked" value={completed} max={lessons.length} />
        </div>
        <div className="syllabus-picker">
          <label htmlFor="syllabus-domain">Domain</label>
          <select id="syllabus-domain" value={domain} onChange={(event) => onDomain(Number(event.target.value))}>
            <option value={-1}>All domains</option>
            {chapters.map((chapter) => (
              <option key={chapter.index} value={chapter.index}>{chapter.name}</option>
            ))}
          </select>
        </div>
        <div className="syllabus-domains" role="group" aria-label="Filter by domain">
          <button type="button" aria-pressed={domain === -1} onClick={() => onDomain(-1)}>
            <span>All domains</span>
            <span aria-hidden="true">{completed}/{lessons.length}</span>
          </button>
          {chapters.map((chapter) => (
            <button
              key={chapter.index}
              type="button"
              aria-pressed={chapter.index === domain}
              onClick={() => onDomain(chapter.index)}
            >
              <span>{chapter.name}</span>
              <span aria-label={`${chapter.done} of ${chapter.total} checked`}>{chapter.done}/{chapter.total}</span>
            </button>
          ))}
        </div>
      </aside>
      <div className="syllabus-lessons">
        <label className="syllabus-search">
          Find a lesson
          <input ref={searchInput} type="search" placeholder="Try tools or context" value={search} onChange={(event) => onSearch(event.target.value)} />
        </label>
        <p className="syllabus-count" role="status">{matches === 1 ? "1 lesson" : `${matches} lessons`}</p>
        {visible.length === 0 && (
          <div className="syllabus-empty">
            <h2>No lessons match</h2>
            <button type="button" onClick={() => {
              onSearch("");
              onDomain(-1);
              searchInput.current?.focus();
            }}>Clear filters</button>
          </div>
        )}
        {visible.map((chapter) => (
          <section className="chapter" key={chapter.index} aria-labelledby={`domain-${chapter.index}`}>
            <div className="sectionhead">
              <h2 id={`domain-${chapter.index}`} aria-label={chapter.name}>{chapter.name}{chapter.name === "Claude Code" && <ClaudePixel style="coder" />}</h2>
              <span>{weights[chapter.index]}% of exam</span>
            </div>
            <ul className="chapter-lessons">
              {chapter.matches.map((lesson) => {
                const checked = state.checks[lesson.id] === 0;
                const current = lesson.id === state.lesson;
                return (
                  <li key={lesson.id}>
                    <a
                      className="chapter-lesson"
                      href={destination({ page: "Syllabus", lesson: lesson.id })}
                      data-current={current}
                      onClick={(event) => followStudyLink(event, () => onLesson(lesson.id))}
                    >
                      <LessonIcon lesson={lesson} />
                      <strong>{lesson.title}</strong>
                      {(checked || current) && (
                        <span className="chapter-status" data-checked={checked}>
                          {checked && <StudyGlyph kind="check" size={15} />}
                          {checked ? "Checked" : "Current lesson"}
                        </span>
                      )}
                    </a>
                  </li>
                );
              })}
            </ul>
            <a className="chapter-resources" href={destination({ page: "Resources", domain: chapter.index })} aria-label={`Study resources for ${chapter.name}`}>
              Study resources
            </a>
          </section>
        ))}
        <Primer />
      </div>
    </div>
  );
}
