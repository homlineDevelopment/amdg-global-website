/**
 * Pages from the AMDG MEDIA website format that reuse the home page's sections:
 *   AboutPage      #/about: overview, story and milestones, mission, values, team
 *   PortfolioPage  #/portfolio: every project, filtered by category, with links
 *   HomlinePage    #/homline: HOMline e-Service Hub, services, website link
 *   FaqsPage       #/faqs: services, internships, payments, delivery
 *   ContactPage    #/contact: details, enquiry form, WhatsApp, location
 *   PolicyPage     #/privacy and #/terms
 * Text from "@/data/site".
 */
import { useState, type CSSProperties } from "react";
import Section from "@/components/Section";
import WorkCard from "@/components/WorkCard";
import EnquiryForm, { type Prefill } from "@/components/forms/EnquiryForm";
import { About, Ethics, MissionValues, Objectives, Story, Team, WhyUs } from "@/components/sections";
import { FaqList, PageHero } from "@/components/ui";
import { company, faqGroups, homline, mediaCentre, mediaWorks, policies, techWorks } from "@/data/site";

export function AboutPage() {
  return (
    <main id="main" className="page">
      <PageHero eyebrow="About Us" title="Creating Creativity Since 2013" crumbs={[{ label: "About", href: "#/about" }]}
        intro="AMDG Group and its divisions, AMDG Media, AMDG Technologies and HOMline DiGi Connect, bring creativity, technology and opportunity together.">
        <a className="btn btn-primary" href="#/services">Explore Services</a>
        <a className="btn btn-outline" href="#founder">Meet our founder</a>
      </PageHero>
      <About />
      <Story />
      <MissionValues />
      <WhyUs />
      <Objectives />
      <Ethics />
      <Team />
    </main>
  );
}

const projects = [
  ...mediaWorks.map((w) => ({ ...w, cat: "Media" })),
  ...techWorks.map((w) => ({ ...w, cat: "Tech" })),
];
const projectCats = ["All", "Media", "Tech"];

export function PortfolioGallery() {
  const [cat, setCat] = useState("All");
  const shown = cat === "All" ? projects : projects.filter((p) => p.cat === cat);
  return (
    <main id="main" className="page">
      <PageHero eyebrow="Portfolio" title="Our Work" crumbs={[{ label: "Portfolio", href: "#/portfolio" }]}
        intro="Projects from AMDG Media and AMDG Technologies. Tap a card to flip it for details and links to the finished work.">
        <div className="pills filter" role="group" aria-label="Filter by category">
          {projectCats.map((c) => (
            <button key={c} type="button" className={`pill ${cat === c ? "is-on" : ""}`} aria-pressed={cat === c} onClick={() => setCat(c)}>{c}</button>
          ))}
        </div>
      </PageHero>
      <section className="section section-tight" aria-label="Projects">
        <ul className="card-grid work-grid" key={cat}>
          {shown.map((w, i) => <li key={w.id} style={{ "--i": i } as CSSProperties}><WorkCard work={w} index={i} /></li>)}
        </ul>
        <div className="link-row">
          <a className="btn btn-outline" href="#/media">AMDG Media posts →</a>
          <a className="btn btn-outline" href="#/tech">AMDG Tech posts →</a>
        </div>
      </section>
    </main>
  );
}

export function HomlinePage() {
  return (
    <main id="main" className="page">
      <PageHero eyebrow={homline.kicker} title={homline.name} intro={homline.intro} crumbs={[{ label: "HOMline", href: "#/homline" }]}>
        <a className="btn btn-primary" href={homline.url} target="_blank" rel="noopener noreferrer">Visit www.homline.in ↗</a>
        <a className="btn btn-outline" href="#/contact">Ask about HOMline</a>
      </PageHero>
      <Section id="homline-services" eyebrow="Services" title="What HOMline Offers">
        <ul className="values info-list">
          {homline.points.map((p, i) => (
            <li key={p.title} className="glass value"><p className="value-num">0{i + 1}</p><p className="value-title">{p.title}</p><p>{p.description}</p></li>
          ))}
        </ul>
      </Section>
    </main>
  );
}

export function FaqsPage() {
  return (
    <main id="main" className="page">
      <PageHero eyebrow="FAQs" title="Questions & Answers" crumbs={[{ label: "FAQs", href: "#/faqs" }]}
        intro="Common questions about our services, internships, payments and delivery. Can't find yours? Ask us.">
        <a className="btn btn-primary" href="#/contact">Contact Us</a>
      </PageHero>
      {faqGroups.map((g) => (
        <Section key={g.title} id={`faq-${g.title.toLowerCase()}`} eyebrow="FAQs" title={g.title}>
          <FaqList items={g.items} />
        </Section>
      ))}
    </main>
  );
}

const waNumber = mediaCentre.phones[1].replace(/\D/g, "");

export function ContactPage({ prefill }: { prefill: Prefill | null }) {
  return (
    <main id="main" className="page">
      <PageHero eyebrow="Contact Us" title="Have an Idea? Let's Talk." crumbs={[{ label: "Contact", href: "#/contact" }]}
        intro="Send an enquiry, message us on WhatsApp, or visit the AMDG MEDIA Centre.">
        <a className="btn btn-primary" href={`https://wa.me/${waNumber}?text=${encodeURIComponent("Hello AMDG, I have an enquiry.")}`} target="_blank" rel="noopener noreferrer">Chat on WhatsApp</a>
        <a className="btn btn-outline" href={mediaCentre.mapUrl} target="_blank" rel="noopener noreferrer">Get directions ↗</a>
      </PageHero>
      <section className="section section-tight" aria-label="Contact details">
        <ul className="contact-cards">
          <li className="glass panel">
            <h3>Visit</h3>
            <address>{mediaCentre.addressLines.map((l) => <span key={l}>{l}</span>)}<span>{mediaCentre.division}</span></address>
            <a className="card-link" href={mediaCentre.mapUrl} target="_blank" rel="noopener noreferrer">Open in Google Maps →</a>
          </li>
          <li className="glass panel">
            <h3>Call or WhatsApp</h3>
            {mediaCentre.phones.map((p) => <a key={p} className="contact-line" href={`tel:${p.replace(/[^\d+]/g, "")}`}>{p}</a>)}
            <p className="meta">A WhatsApp link opens a message for you to review and send; nothing is sent automatically.</p>
          </li>
          <li className="glass panel">
            <h3>Email</h3>
            <a className="contact-line" href={`mailto:${mediaCentre.email}`}>{mediaCentre.email}</a>
            <a className="contact-line" href={`mailto:${company.email}`}>{company.email}</a>
            <a className="card-link" href={mediaCentre.website} target="_blank" rel="noopener noreferrer">www.amdgmedia.co.in ↗</a>
          </li>
        </ul>
      </section>
      <Section id="enquiry" eyebrow="Enquiry Form" title="Send Us a Message">
        <EnquiryForm prefill={prefill} />
      </Section>
    </main>
  );
}

export function PolicyPage({ which }: { which: "privacy" | "terms" }) {
  const p = policies[which];
  return (
    <main id="main" className="page">
      <PageHero eyebrow="Policies" title={p.title} intro={`Last updated ${p.updated}.`} crumbs={[{ label: p.title, href: `#/${which}` }]} />
      <section className="section section-tight policy">
        {p.sections.map((s) => (
          <section key={s.h} className="glass panel"><h3>{s.h}</h3><p>{s.p}</p></section>
        ))}
      </section>
    </main>
  );
}
