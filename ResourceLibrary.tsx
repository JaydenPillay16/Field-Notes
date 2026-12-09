import { useRef, useState } from "react";
import StudyIcon, { StudyGlyph } from "./StudyIcon";
import { domains, guide } from "./lessons";
import { resources } from "./resources";

const formats = [
  ["all", "All resources"],
  ["reading", "Reading"],
  ["video", "YouTube"],
] as const;

export default function ResourceLibrary({ domain, onDomain }: { domain: number; onDomain: (next: number) => void }) {
  const [format, setFormat] = useState<(typeof formats)[number][0]>("all");
  const count = useRef<HTMLParagraphElement>(null);
  const entries = resources.filter((resource) => (domain === -1 || resource.domains.includes(domain)) &&
    (format === "all" || Boolean(resource.video) === (format === "video")));

  return (
    <>
      <section className="resource-library" aria-label="Learning resources">
        <a className="resource-exam-guide" href={guide} target="_blank" rel="noreferrer">
          <StudyGlyph kind="reference" size={17} /> Official exam guide
        </a>
        <div className="resource-controls">
          <label htmlFor="resource-domain">
            Exam domain
            <select id="resource-domain" value={domain} onChange={(event) => onDomain(Number(event.currentTarget.value))}>
              <option value={-1}>All domains</option>
              {domains.map((name, index) => <option key={name} value={index}>{name}</option>)}
            </select>
          </label>
          <div className="resource-formats" role="group" aria-label="Resource format">
            {formats.map(([id, label]) => (
              <button type="button" key={id} aria-pressed={format === id} onClick={() => setFormat(id)}>{label}</button>
            ))}
          </div>
        </div>
        <p className="resource-count" role="status" tabIndex={-1} ref={count}>{entries.length} {entries.length === 1 ? "resource" : "resources"}</p>
        {domain === -1 && format !== "reading" && (
          <p className="resource-video-note">Both featured videos were recorded before the December exam update. Use the official guide above for current weights and pacing. YouTube engagement checked 9 Dec 2026.</p>
        )}
        {entries.length > 0 ? (
          <div className="resource-list">
            {entries.map((item) => (
              <a href={item.url} target="_blank" rel="noreferrer" key={item.url} data-video-pick={item.feature?.label}>
                <StudyIcon kind={item.video ? "video" : "reference"} tone={item.feature?.label === "Watch first" ? "wheat" : item.video ? "clay" : "fern"} compact />
                <div>
                  {item.feature && <span className="resource-video-label">{item.feature.label}</span>}
                  <strong>{item.title}</strong>
                  <p>{item.why}</p>
                  {item.feature && (
                    <small className="resource-video-meta">
                      <span>YouTube · {item.feature.channel} · <time dateTime={item.feature.date}>{item.feature.published}</time></span>
                      <span>{item.feature.engagement}</span>
                    </small>
                  )}
                </div>
                {!item.feature && <span>{item.video ? "YouTube" : "Read"}</span>}
              </a>
            ))}
          </div>
        ) : (
          <div className="resource-empty">
            <p>Browse the reading for this domain or see videos across all domains.</p>
            <button type="button" onClick={() => { setFormat("reading"); count.current?.focus(); }}>See reading</button>
            <button type="button" onClick={() => { onDomain(-1); count.current?.focus(); }}>See all videos</button>
          </div>
        )}
      </section>
      <section className="credential-card resource-credential" aria-labelledby="credential-title">
        <StudyIcon kind="credential" tone="wheat" />
        <div>
          <h2 id="credential-title">Claude Certified Developer – Foundations</h2>
          <p>Fieldnotes is an independent study guide for this Anthropic certification.</p>
          <ul>
            <li><a href="https://anthropic-partners.skilljar.com/claude-certified-developer-foundations-certification">Prep courses and registration</a></li>
            <li><a href="https://www.credly.com/org/anthropic/badge/claude-certified-developer-foundations">Official credential badge</a></li>
            <li><a href="https://claude.com/">Claude by Anthropic</a></li>
          </ul>
        </div>
      </section>
    </>
  );
}
