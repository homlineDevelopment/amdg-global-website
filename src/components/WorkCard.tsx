/**
 * Flashcard for the AMDG Media, AMDG Tech, and Internships rails. Follows the mouse or
 * a finger (usePointerTilt) and flips on click/tap to show the summary, tags, and links.
 * Data type from "@/data/site". Sample items carry a "Sample" badge. Internship cards
 * pass `viewLabel` and `applyHref` for a "View role" button and an "Apply now" link.
 */
import { useState, type CSSProperties } from "react";
import Picture from "@/components/Picture";
import { usePointerTilt } from "@/hooks/usePointerTilt";
import type { Work } from "@/data/site";

export default function WorkCard({ work, viewLabel = "View work", applyHref }: { work: Work; viewLabel?: string; applyHref?: string }) {
  const [flipped, setFlipped] = useState(false);
  const tilt = usePointerTilt();
  const style = { "--accent": work.accent } as CSSProperties;
  const tab = flipped ? 0 : -1;

  return (
    <div className="tilt-wrap work-card" style={style} {...tilt}>
      <div className={`card-flip ${flipped ? "is-flipped" : ""}`}>
        <article className="glass card-face card-front">
          <span className="card-glare" aria-hidden="true" />
          <div className="work-thumb" aria-hidden="true">
            {work.image ? <Picture src={work.image} alt="" loading="lazy" /> : <span>{work.title.slice(0, 1)}</span>}
          </div>
          <div className="card-top">
            {work.label && <p className="card-category">{work.label}</p>}
          </div>
          <h3 className="card-title">{work.title}</h3>
          {work.liveUrl ? (
            // Website project: text laid out like a project listing (summary, stack line, View Project ↗).
            <div className="project-text">
              <p className="project-summary">{work.summary}</p>
              <p className="project-stack">{work.tags.join(" · ")}</p>
              <a className="project-link" href={work.liveUrl} target="_blank" rel="noopener noreferrer">View project <span aria-hidden="true">↗</span></a>
            </div>
          ) : (
            <button type="button" className="btn btn-ghost" aria-expanded={flipped} onClick={() => setFlipped(true)}>
              {viewLabel}
            </button>
          )}
        </article>

        <article className="glass card-face card-back" aria-hidden={!flipped}>
          <span className="card-glare" aria-hidden="true" />
          {work.label && <p className="card-category">{work.label}</p>}
          <h3 className="card-title">{work.title}</h3>
          <p className="card-summary">{work.summary}</p>
          {work.details && (
            <ul className="bullets">
              {work.details.map((d) => <li key={d}>{d}</li>)}
            </ul>
          )}
          <ul className="chips" aria-label="Tags">
            {work.tags.map((t) => <li key={t} className="chip">{t}</li>)}
          </ul>
          <div className="card-actions">
            {applyHref && <a className="btn btn-primary btn-sm" tabIndex={tab} href={applyHref}>Apply now</a>}
            {work.liveUrl && (
              <a className="btn btn-primary btn-sm" tabIndex={tab} href={work.liveUrl} target="_blank" rel="noopener noreferrer">Live site</a>
            )}
            {work.githubUrl && (
              <a className="btn btn-ghost btn-sm" tabIndex={tab} href={work.githubUrl} target="_blank" rel="noopener noreferrer">GitHub</a>
            )}
            <button type="button" className="btn btn-ghost btn-sm" tabIndex={tab} aria-label="Back" onClick={() => setFlipped(false)}>←</button>
          </div>
        </article>
      </div>
    </div>
  );
}
