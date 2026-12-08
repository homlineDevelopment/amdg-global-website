/**
 * Content sections in brief order: Hero (logo + caption), About, Story, Mission & Values,
 * Why Us, Ventures, AMDG Media work, AMDG Tech work, Objectives, Ethics, Internships,
 * Team, Call to action, Contact. Founder is an overlay opened only from the nav (#founder).
 * Text comes from "@/data/site". Card and form components live in src/components.
 */
import { useEffect, useRef, type CSSProperties, type RefObject } from "react";
import Logo3D from "@/components/Logo3D";
import Picture from "@/components/Picture";
import Reveal from "@/components/Reveal";
import Section from "@/components/Section";
import VentureCard from "@/components/VentureCard";
import WorkCard from "@/components/WorkCard";
import { useHash } from "@/hooks/useHash";
import ApplicationForm from "@/components/forms/ApplicationForm";
import EnquiryForm, { type Prefill } from "@/components/forms/EnquiryForm";
import { company, ctaBand, ethics, founder, hero, internships, internshipsIntro, mediaWorks, mission, objectives, story, techWorks, ventures, whyUs, type Venture, type Work } from "@/data/site";

export function Hero() {
  return (
    <section id="top" className="hero">
      {/* Spatial layers: useScrollMotion writes --sx/--sy (cursor) on .hero-inner. */}
      <div className="hero-inner">
        <span className="hero-glow" aria-hidden="true" />
        <div className="hero-layer hero-layer-logo"><Logo3D imgClassName="hero-logo" alt={company.name} motion="float" /></div>
        <div className="hero-layer hero-layer-caption"><SplitCaption text={hero.headline} /></div>
      </div>
    </section>
  );
}

/**
 * Paragraph whose words brighten from faint to full as it scrolls into view
 * (useScrollMotion writes --p 0..1 on .scroll-text; styles.css maps it per word).
 */
function ScrollText({ text, className = "" }: { text: string; className?: string }) {
  const words = text.split(" ");
  return (
    <p className={`scroll-text ${className}`} style={{ "--n": words.length } as CSSProperties}>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">
        {words.map((w, i) => (
          <span key={i} className="sw" style={{ "--wi": i } as CSSProperties}>{w} </span>
        ))}
      </span>
    </p>
  );
}

/** Caption that rises in letter by letter out of a blur (styles.css .char). */
function SplitCaption({ text }: { text: string }) {
  let n = 0;
  return (
    <h1 className="hero-caption" aria-label={text}>
      {text.split(" ").map((word, w) => (
        <span key={w} className="word" aria-hidden="true">
          {[...word].map((ch, c) => {
            const style = { "--c": n++, "--w": w } as CSSProperties;
            return <span key={c} className="char" style={style}>{ch}</span>;
          })}
        </span>
      ))}
    </h1>
  );
}

export function About() {
  return (
    <Section id="about" eyebrow={hero.eyebrow} title={company.name}>
      <ScrollText text={hero.body} className="lead-text about-text" />
    </Section>
  );
}

export function Story() {
  return (
    <Section id="story" eyebrow="Our Story" title={story.headline}>
      <div className="prose">
        {story.paragraphs.map((p) => <ScrollText key={p} text={p} />)}
      </div>
      <ol className="timeline">
        {story.timeline.map((t) => (
          <li key={t.year}><p className="timeline-year">{t.year}</p><p>{t.event}</p></li>
        ))}
      </ol>
    </Section>
  );
}

export function MissionValues() {
  return (
    <Section id="mission" eyebrow="Who We Are" title="Our Mission, Vision & Values">
      <div className="grid-2">
        <article className="glass panel"><h3>Our Mission</h3><ScrollText text={mission.mission} /></article>
        <article className="glass panel"><h3>Our Vision</h3><ScrollText text={mission.vision} /></article>
      </div>
      <h3 className="sub-heading">Our Values</h3>
      <ul className="values">
        {mission.values.map((v) => (
          <li key={v.title} className="glass value"><p className="value-title">{v.title}</p><p>{v.description}</p></li>
        ))}
      </ul>
    </Section>
  );
}

export function WhyUs() {
  return (
    <Section id="why" eyebrow="Why AMDG Group?" title={whyUs.headline} intro={whyUs.intro}>
      <ul className="checklist">
        {whyUs.points.map((p) => <li key={p} className="glass check">{p}</li>)}
      </ul>
    </Section>
  );
}

export function Ventures({ onInquire }: { onInquire: (v: Venture) => void }) {
  return (
    <Section id="ventures" eyebrow="Our Services & Ventures" title="Discover What We Do" intro="Hover a card to tilt it, then select View details to flip it and see what we deliver.">
      <ul className="card-grid">
        {ventures.map((v) => (
          <li key={v.id}><VentureCard venture={v} onInquire={onInquire} /></li>
        ))}
      </ul>
    </Section>
  );
}

/** Horizontal rail of work cards with previous/next buttons; swipe or scroll sideways too. */
/** Previous/next buttons for a sideways rail; scrolls by one card. */
function RailControls({ railId, label, rail }: { railId: string; label: string; rail: RefObject<HTMLUListElement | null> }) {
  function step(dir: 1 | -1) {
    const ul = rail.current;
    if (!ul) return;
    const items = ul.children as HTMLCollectionOf<HTMLElement>;
    const amount = items.length > 1 ? items[1].offsetLeft - items[0].offsetLeft : 340;
    ul.scrollBy({ left: dir * amount, behavior: "smooth" });
  }
  return (
    <div className="rail-controls">
      <button type="button" className="rail-btn" aria-label={`Previous ${label}`} aria-controls={railId} onClick={() => step(-1)}>←</button>
      <button type="button" className="rail-btn" aria-label={`Next ${label}`} aria-controls={railId} onClick={() => step(1)}>→</button>
    </div>
  );
}

/** Horizontal rail of work cards with previous/next buttons; swipe or scroll sideways too. */
function WorkSection({ id, eyebrow, title, intro, works }: { id: "media" | "tech"; eyebrow: string; title: string; intro: string; works: Work[] }) {
  const rail = useRef<HTMLUListElement>(null);
  return (
    <Section id={id} eyebrow={eyebrow} title={title} intro={intro} aside={<RailControls railId={`${id}-rail`} label={`${eyebrow} work`} rail={rail} />}>
      <ul id={`${id}-rail`} ref={rail} className="work-rail" data-anim="rail">
        {works.map((w, i) => (
          <li key={w.id} style={{ "--i": i } as CSSProperties}><WorkCard work={w} index={i} /></li>
        ))}
      </ul>
      <a className="btn btn-ghost portfolio-link" href={`#/${id}`}>View all {works.length} posts on {eyebrow} →</a>
    </Section>
  );
}

export function MediaWorks() {
  return <WorkSection id="media" eyebrow="AMDG Media" title="Media Work" intro="Art, design, branding, and media production. Sample work shown until projects are added." works={mediaWorks} />;
}

export function TechWorks() {
  return <WorkSection id="tech" eyebrow="AMDG Tech" title="Tech Work" intro="Websites built for an institute, a non-profit, and a business. Tap a card to flip it." works={techWorks} />;
}

/** Founder overlay. Hidden from the scroll; opens only when the nav selects #founder. */
export function Founder() {
  const [hash, setHash] = useHash();
  const ref = useRef<HTMLDialogElement>(null);
  const open = hash === "#founder";
  const initials = founder.name.split(" ").map((p) => p[0]).join("").slice(0, 2);

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);

  function close() {
    setHash("");
  }

  return (
    <dialog
      ref={ref}
      className="glass founder-dialog"
      aria-labelledby="founder-title"
      onClose={() => { if (window.location.hash === "#founder") close(); }}
      onClick={(e) => { if (e.target === e.currentTarget) close(); }}
    >
      <div className="founder-dialog-body">
      <button type="button" className="popup-close" aria-label="Close founder" onClick={close}>✕</button>
      <p className="eyebrow">Meet Our Founder</p>
      <h2 id="founder-title">{founder.name}</h2>
      <div className="founder">
        <div className="glass avatar" aria-label={`${founder.name} initials`}>
          {founder.imagePath ? <Picture src={founder.imagePath} alt={founder.name} /> : <span>{initials}</span>}
        </div>
        <div className="prose">
          <p className="founder-role">{founder.designation}</p>
          {founder.message.map((p) => <p key={p}>{p}</p>)}
        </div>
      </div>
      </div>
    </dialog>
  );
}

export function Objectives() {
  return (
    <Section id="objectives" eyebrow="Our Objectives" title="What We Aim to Achieve">
      <ul className="values">
        {objectives.map((o, i) => (
          <li key={o.title} className="glass value"><p className="value-num">0{i + 1}</p><p className="value-title">{o.title}</p><p>{o.description}</p></li>
        ))}
      </ul>
    </Section>
  );
}

export function Ethics() {
  return (
    <Section id="ethics" eyebrow="Our Code of Ethics" title={ethics.headline} intro={ethics.intro}>
      <ul className="checklist grid-3">
        {ethics.principles.map((p) => <li key={p} className="glass check strong">{p}</li>)}
      </ul>
    </Section>
  );
}

/** Internship roles as a sideways rail (like Media/Tech), linking to the #/internships post page. */
export function Internships() {
  const rail = useRef<HTMLUListElement>(null);
  return (
    <Section id="internships" eyebrow="Internships & Opportunities" title={internshipsIntro.headline} intro={internshipsIntro.body}
      aside={<RailControls railId="internships-rail" label="internship" rail={rail} />}>
      <ul id="internships-rail" ref={rail} className="work-rail job-rail" data-anim="rail">
        {internships.map((r, i) => {
          const meta = [r.duration, r.mode].filter((v) => !v.startsWith("TODO")).join(" · ");
          return (
            <li key={r.title} style={{ "--i": i } as CSSProperties}>
              <article className="glass job">
                <p className="card-category">{r.division}</p>
                <h3 className="card-title">{r.title}</h3>
                <p className="card-summary">{r.description}</p>
                {meta && <p className="meta">{meta}</p>}
                <ul className="chips">{r.skills.map((s) => <li key={s} className="chip">{s}</li>)}</ul>
                <a className="btn btn-ghost" href="#join">Apply now</a>
              </article>
            </li>
          );
        })}
      </ul>
      <a className="btn btn-ghost portfolio-link" href="#/internships">View all {internships.length} internships as posts →</a>
      <div id="join" className="join">
        <h3 className="sub-heading">Join Our Team</h3>
        <p className="section-intro">Share your details and skills. We will reach out when a suitable opportunity opens.</p>
        <ApplicationForm />
      </div>
    </Section>
  );
}

export function Team() {
  return (
    <Section id="team" eyebrow="Our Team" title="The People Behind Our Progress">
      {/* Team profiles are added in src/data/site.ts once the client supplies them. */}
      <p className="glass panel empty">Team profiles will appear here.</p>
    </Section>
  );
}

export function CallToAction({ onConnect }: { onConnect: () => void }) {
  return (
    <section className="cta-band">
      <Reveal>
        <h2>{ctaBand.headline}</h2>
        <button type="button" className="btn btn-cta" onClick={onConnect}>{ctaBand.button}</button>
      </Reveal>
    </section>
  );
}

export function Contact({ prefill }: { prefill: Prefill | null }) {
  return (
    <Section id="contact" eyebrow="Contact Us" title="Have an Idea? Let's Talk." intro="Send an enquiry and we will reply on WhatsApp or by email.">
      <div className="contact">
        <div className="contact-details">
          <p><span className="label">Email</span><a href={`mailto:${company.email}`}>{company.email}</a></p>
          {company.phone && (
            <p>
              <span className="label">Phone / WhatsApp</span>
              <a href={`https://wa.me/${company.phone.replace(/\D/g, "")}`} target="_blank" rel="noopener noreferrer">{company.phone}</a>
            </p>
          )}
          <p><span className="label">Location</span>{company.address}</p>
        </div>
        <EnquiryForm prefill={prefill} />
      </div>
    </Section>
  );
}
