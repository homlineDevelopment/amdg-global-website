/**
 * Services module (AMDG MEDIA website format, section 3).
 *   ServicesPage       #/services: category filter and a card for every service
 *   ServiceDetailPage  #/services/<id>: banner, description, inclusions, deliverables,
 *                      timeline, price or Request a Quote, FAQs, Book This Service and
 *                      the booking form; #/services/<id>/book opens it at the form.
 * Data: `services` and `bookingSteps` in "@/data/site".
 */
import { useEffect, useState, type CSSProperties } from "react";
import Reveal from "@/components/Reveal";
import Section from "@/components/Section";
import ServiceEnquiryForm from "@/components/forms/ServiceEnquiryForm";
import { Banner, FaqList, PageHero, ServiceCard, Steps } from "@/components/ui";
import { bookingSteps, serviceCategories, services } from "@/data/site";
import { scrollToId } from "@/lib/scrollTo";

export function ServicesPage() {
  const [cat, setCat] = useState<string>("All");
  const shown = cat === "All" ? services : services.filter((s) => s.category === cat);
  return (
    <main id="main" className="page">
      <PageHero eyebrow="Our Services" title="What We Can Create for You" crumbs={[{ label: "Services", href: "#/services" }]}
        intro="Design, media, marketing and technology services from AMDG Media and AMDG Technologies. Open a service for details, or book it straight away.">
        <div className="pills filter" role="group" aria-label="Filter by category">
          {serviceCategories.map((c) => (
            <button key={c} type="button" className={`pill ${cat === c ? "is-on" : ""}`} aria-pressed={cat === c} onClick={() => setCat(c)}>{c}</button>
          ))}
        </div>
      </PageHero>
      <section className="section section-tight" aria-label="Services">
        <ul className="card-grid service-grid" key={cat}>
          {shown.map((s, i) => <li key={s.id} style={{ "--i": i } as CSSProperties}><ServiceCard service={s} /></li>)}
        </ul>
      </section>
      <Section id="how-booking-works" eyebrow="How Booking Works" title="From Enquiry to Delivery" intro="Every booking moves through the same simple stages, and we keep you updated at each one.">
        <Steps steps={bookingSteps} label="Booking stages" />
      </Section>
    </main>
  );
}

export function ServiceDetailPage({ id, sub }: { id: string; sub: string }) {
  const s = services.find((x) => x.id === id);

  useEffect(() => {
    if (s && sub === "book") requestAnimationFrame(() => scrollToId("book", 96));
  }, [s, sub]);

  if (!s) {
    return (
      <main id="main" className="page">
        <PageHero eyebrow="Services" title="Service not found" crumbs={[{ label: "Services", href: "#/services" }]} intro="This service may have moved. See all our services instead.">
          <a className="btn btn-primary" href="#/services">All services</a>
        </PageHero>
      </main>
    );
  }
  const others = services.filter((x) => x.id !== s.id).slice(0, 3);

  return (
    <main id="main" className="page">
      <PageHero eyebrow={`${s.division} · ${s.category}`} title={s.title} intro={s.short}
        crumbs={[{ label: "Services", href: "#/services" }, { label: s.title, href: `#/services/${s.id}` }]}>
        <a className="btn btn-primary" href={`#/services/${s.id}/book`} onClick={(e) => { e.preventDefault(); scrollToId("book", 96, true); }}>Book This Service</a>
        <a className="btn btn-outline" href="#/services">← Back to services</a>
      </PageHero>

      <section className="section section-tight">
        <Reveal><Banner accent={s.accent} glyph={s.glyph} label={s.division} big /></Reveal>
        <div className="detail-grid">
          <div className="prose">{s.description.map((p) => <p key={p}>{p}</p>)}</div>
          <aside className="glass panel facts-panel" aria-label="At a glance">
            <p className="label">Starting price</p>
            <p className="price-big">{s.price ? `From ${s.price}` : "Request a Quote"}</p>
            <p className="label">Estimated timeline</p>
            <p>{s.timeline}</p>
            <p className="meta">Final price and timeline are confirmed in your written quotation.</p>
          </aside>
        </div>
        <div className="grid-2 detail-lists">
          <article className="glass panel"><h3>What's included</h3><ul className="bullets">{s.inclusions.map((x) => <li key={x}>{x}</li>)}</ul></article>
          <article className="glass panel"><h3>Deliverables</h3><ul className="bullets">{s.deliverables.map((x) => <li key={x}>{x}</li>)}</ul></article>
        </div>
      </section>

      <Section id="service-faqs" eyebrow="FAQs" title={`Questions about ${s.title}`}>
        <FaqList items={s.faqs} />
        <a className="card-link more-link" href="#/faqs">More questions and answers →</a>
      </Section>

      <Section id="book" eyebrow="Book This Service" title="Tell Us About Your Project" intro="Fill in the form. It opens WhatsApp or your email app with everything filled in, ready for you to send.">
        <ServiceEnquiryForm service={s.title} />
        <h3 className="sub-heading">What happens after you book</h3>
        <Steps steps={bookingSteps} label="Booking stages" />
      </Section>

      <Section id="more-services" eyebrow="Explore More" title="Other Services">
        <ul className="card-grid service-grid">
          {others.map((o, i) => <li key={o.id} style={{ "--i": i } as CSSProperties}><ServiceCard service={o} /></li>)}
        </ul>
      </Section>
    </main>
  );
}
