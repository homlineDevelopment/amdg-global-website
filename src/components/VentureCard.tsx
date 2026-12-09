/**
 * Venture flashcard: follows the mouse or a finger (usePointerTilt), flip to show details, and an
 * "Inquire" button that opens the enquiry form with this venture pre-filled.
 * Data type from "@/data/site". Uses CategoryIcon and StarBadge.
 */
import { useState } from "react";
import CategoryIcon from "@/components/icons";
import StarBadge from "@/components/StarBadge";
import { usePointerTilt } from "@/hooks/usePointerTilt";
import type { Venture } from "@/data/site";

export default function VentureCard({ venture, onInquire }: { venture: Venture; onInquire: (v: Venture) => void }) {
  const [flipped, setFlipped] = useState(false);
  const tilt = usePointerTilt();

  return (
    <div className="tilt-wrap" {...tilt}>
      <div className={`card-flip ${flipped ? "is-flipped" : ""}`}>
        <article className="glass card-face card-front">
          <span className="card-glare" aria-hidden="true" />
          <div className="card-top">
            <span className="card-icon"><CategoryIcon category={venture.category} /></span>
            <StarBadge rating={venture.rating} verified={venture.verified} />
          </div>
          <p className="card-category">{venture.category}</p>
          <h3 className="card-title">{venture.title}</h3>
          <p className="card-summary">{venture.summary}</p>
          {venture.portfolio && <a className="card-link" href={`#/${venture.portfolio}`}>See our work →</a>}
          <button type="button" className="btn btn-ghost" aria-expanded={flipped} onClick={() => setFlipped(true)}>
            View details
          </button>
        </article>

        <article className="glass card-face card-back" aria-hidden={!flipped}>
          <h3 className="card-title">{venture.title}</h3>
          <ul className="bullets">
            {venture.details.map((d) => <li key={d}>{d}</li>)}
          </ul>
          <ul className="chips" aria-label="Focus areas">
            {venture.tags.map((t) => <li key={t} className="chip">{t}</li>)}
          </ul>
          <div className="card-actions">
            <button type="button" className="btn btn-ghost card-back-btn" tabIndex={flipped ? 0 : -1} onClick={() => setFlipped(false)}>← Back</button>
            <button type="button" className="btn btn-primary" tabIndex={flipped ? 0 : -1} onClick={() => onInquire(venture)}>
              Inquire about {venture.title}
            </button>
            {venture.portfolio && (
              <a className="btn btn-ghost" tabIndex={flipped ? 0 : -1} href={`#/${venture.portfolio}`}>Recent works</a>
            )}
            {venture.url && (
              <a className="btn btn-ghost" tabIndex={flipped ? 0 : -1} href={venture.url} target="_blank" rel="noopener noreferrer">
                Visit site
              </a>
            )}
          </div>
        </article>
      </div>
    </div>
  );
}
