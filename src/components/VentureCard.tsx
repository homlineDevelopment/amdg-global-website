/**
 * Venture card: follows the mouse or a finger (usePointerTilt). The button expands the
 * card in place to show the services and the actions (no fixed height, so there is no
 * blank space); pressing Close folds it back. "Inquire" opens the enquiry form with this
 * venture pre-filled. Data type from "@/data/site". Uses CategoryIcon and StarBadge.
 */
import { useState } from "react";
import CategoryIcon from "@/components/icons";
import StarBadge from "@/components/StarBadge";
import { usePointerTilt } from "@/hooks/usePointerTilt";
import type { Venture } from "@/data/site";

export default function VentureCard({ venture, onInquire }: { venture: Venture; onInquire: (v: Venture) => void }) {
  const [open, setOpen] = useState(false);
  const tilt = usePointerTilt();
  const panelId = `venture-${venture.id}`;

  return (
    <div className="tilt-wrap venture-wrap" {...tilt}>
      <article className={`glass venture-card ${open ? "is-open" : ""}`}>
        <span className="card-glare" aria-hidden="true" />
        {venture.image && <img className="venture-banner" src={venture.image} alt="" loading="lazy" />}
        <div className="card-top">
          <span className="card-icon"><CategoryIcon category={venture.category} /></span>
          <StarBadge rating={venture.rating} verified={venture.verified} />
        </div>
        <p className="card-category">{venture.subtitle ?? venture.category}</p>
        <h3 className="card-title">{venture.title}</h3>
        <p className="card-summary">{venture.summary}</p>

        <div id={panelId} className="venture-more" aria-hidden={!open}>
          <div className="venture-more-inner">
            <p className="venture-services-head">Services</p>
            <ul className="bullets">
              {venture.details.map((d) => <li key={d}>{d}</li>)}
            </ul>
            {venture.tags.length > 0 && (
              <ul className="chips" aria-label="Focus areas">
                {venture.tags.map((t) => <li key={t} className="chip">{t}</li>)}
              </ul>
            )}
            <div className="card-actions">
              <button type="button" className="btn btn-primary" tabIndex={open ? 0 : -1} onClick={() => onInquire(venture)}>
                Inquire about {venture.title}
              </button>
              {venture.portfolio && (
                <a className="btn btn-ghost" tabIndex={open ? 0 : -1} href={`#/${venture.portfolio}`}>See recent works</a>
              )}
            </div>
          </div>
        </div>

        <button type="button" className="btn btn-ghost venture-toggle" aria-expanded={open} aria-controls={panelId} aria-label={open ? "Close" : undefined} onClick={() => setOpen((o) => !o)}>
          {open ? "▲" : `${venture.exploreLabel ?? "View details"} ▼`}
        </button>
      </article>
    </div>
  );
}
