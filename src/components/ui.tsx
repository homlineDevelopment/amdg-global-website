/**
 * Building blocks for the pages added from the AMDG MEDIA website format, made from the
 * site's own pieces so they share its look and motion: liquid glass, pointer tilt with
 * glare and sheen (usePointerTilt + .tilt-wrap), and the replaying scroll reveals
 * (Reveal, and the item stagger in useScrollMotion).
 *   PageHero     page title block with breadcrumb, eyebrow, intro and actions
 *   ServiceCard  service flashcard: View Details and Book This Service
 *   ProgrammeCard internship programme card: details and Apply Now
 *   Steps        numbered workflow (booking, application)
 *   FaqList      accordion of questions
 */
import type { CSSProperties, ReactNode } from "react";
import Reveal from "@/components/Reveal";
import { usePointerTilt } from "@/hooks/usePointerTilt";
import type { Faq, Programme, ServiceItem } from "@/data/site";

export function PageHero({ eyebrow, title, intro, crumbs = [], children }: { eyebrow: string; title: string; intro?: string; crumbs?: { label: string; href: string }[]; children?: ReactNode }) {
  return (
    <header className="page-hero">
      <span className="page-hero-glow" aria-hidden="true" />
      <nav aria-label="Breadcrumb" className="crumbs">
        <a href="#/">Home</a>
        {crumbs.map((c) => <span key={c.href}><span aria-hidden="true">›</span><a href={c.href}>{c.label}</a></span>)}
      </nav>
      <Reveal variant="head">
        <p className="eyebrow">{eyebrow}</p>
        <h1>{title}</h1>
      </Reveal>
      {intro && <Reveal variant="sub"><p className="section-intro page-intro">{intro}</p></Reveal>}
      {children && <Reveal variant="sub" className="page-hero-actions">{children}</Reveal>}
    </header>
  );
}

/** Gradient banner with a large glyph, tinted per service or programme. */
export function Banner({ accent, glyph, label, big = false }: { accent: string; glyph: string; label?: string; big?: boolean }) {
  return (
    <div className={`svc-banner ${big ? "is-big" : ""}`} style={{ "--accent": accent } as CSSProperties} aria-hidden="true">
      <span className="svc-glyph">{glyph}</span>
      {label && <span className="svc-banner-label">{label}</span>}
    </div>
  );
}

export function ServiceCard({ service }: { service: ServiceItem }) {
  const tilt = usePointerTilt();
  return (
    <div className="tilt-wrap info-card" style={{ "--accent": service.accent } as CSSProperties} {...tilt}>
      <div className="card-flip">
        <article className="glass card-face card-front">
          <span className="card-glare" aria-hidden="true" />
          <Banner accent={service.accent} glyph={service.glyph} label={service.division} />
          <p className="card-category">{service.category}</p>
          <h3 className="card-title">{service.title}</h3>
          <p className="card-summary">{service.short}</p>
          <p className="price-tag">{service.price ? `From ${service.price}` : "Request a Quote"}</p>
          <div className="card-actions">
            <a className="btn btn-outline btn-sm" href={`#/services/${service.id}`}>View Details</a>
            <a className="btn btn-primary btn-sm" href={`#/services/${service.id}/book`}>Book This Service</a>
          </div>
        </article>
      </div>
    </div>
  );
}

export function ProgrammeCard({ programme, onApply }: { programme: Programme; onApply: (p: Programme) => void }) {
  const tilt = usePointerTilt();
  const p = programme;
  return (
    <div className="tilt-wrap info-card programme-card" style={{ "--accent": p.accent } as CSSProperties} {...tilt}>
      <div className="card-flip">
        <article className="glass card-face card-front">
          <span className="card-glare" aria-hidden="true" />
          <Banner accent={p.accent} glyph={p.glyph} label={p.forMcaBca ? "MCA / BCA" : "All streams"} />
          <p className="card-category">{p.department}</p>
          <h3 className="card-title">{p.title}</h3>
          <p className="card-summary">{p.description}</p>
          <details className="more">
            <summary>Programme details</summary>
            <dl className="facts">
              <dt>Learning outcomes</dt><dd><ul className="bullets">{p.outcomes.map((o) => <li key={o}>{o}</li>)}</ul></dd>
              <dt>Eligibility</dt><dd>{p.eligibility}</dd>
              <dt>Required skills</dt><dd><ul className="chips">{p.skills.map((s) => <li key={s} className="chip">{s}</li>)}</ul></dd>
              <dt>Mode</dt><dd>{p.mode}</dd>
              <dt>Duration and schedule</dt><dd>{p.duration}</dd>
              {p.deadline && <><dt>Application deadline</dt><dd>{p.deadline}</dd></>}
              {p.seats && <><dt>Available seats</dt><dd>{p.seats}</dd></>}
              <dt>Certificate</dt><dd>{p.certificate}</dd>
            </dl>
          </details>
          <div className="card-actions">
            <button type="button" className="btn btn-primary btn-sm" onClick={() => onApply(p)}>Apply Now</button>
          </div>
        </article>
      </div>
    </div>
  );
}

export function Steps({ steps, label }: { steps: string[]; label: string }) {
  return (
    <ol className="steps" aria-label={label}>
      {steps.map((s, i) => <li key={s} className="glass"><span className="step-num">{i + 1}</span><span>{s}</span></li>)}
    </ol>
  );
}

export function FaqList({ items }: { items: Faq[] }) {
  return (
    <ul className="faq-list">
      {items.map((f) => (
        <li key={f.q} className="glass faq">
          <details>
            <summary><span>{f.q}</span><span className="faq-icon" aria-hidden="true" /></summary>
            <p>{f.a}</p>
          </details>
        </li>
      ))}
    </ul>
  );
}
