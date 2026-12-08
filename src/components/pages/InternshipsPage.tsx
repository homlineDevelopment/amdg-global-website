/**
 * Internship module (AMDG MEDIA website format, section 4), #/internships.
 * Programme cards for Web Development, App Development, Digital Marketing and Graphic
 * Designing; Apply Now pre-selects the department in the application form below.
 * #/internships/<id> opens the page at the form with that programme chosen.
 * States clearly that applying does not guarantee selection.
 */
import { useEffect, useState, type CSSProperties } from "react";
import Section from "@/components/Section";
import ApplicationForm from "@/components/forms/ApplicationForm";
import { PageHero, ProgrammeCard, Steps } from "@/components/ui";
import { applicationSteps, internshipTerms, internshipsIntro, programmes, type Programme } from "@/data/site";
import { scrollToId } from "@/lib/scrollTo";

export default function InternshipsPage({ param }: { param: string }) {
  const preset = programmes.find((p) => p.id === param);
  const [department, setDepartment] = useState(preset?.department ?? "");

  useEffect(() => {
    if (preset) requestAnimationFrame(() => scrollToId("apply", 96));
  }, [preset]);

  function apply(p: Programme) {
    setDepartment(p.department);
    window.history.replaceState(null, "", `#/internships/${p.id}`);
    scrollToId("apply", 96, true);
  }

  return (
    <main id="main" className="page">
      <PageHero eyebrow="Internships & Opportunities" title={internshipsIntro.headline} intro={internshipsIntro.body} crumbs={[{ label: "Internships", href: "#/internships" }]}>
        <a className="btn btn-primary" href="#/internships" onClick={(e) => { e.preventDefault(); scrollToId("apply", 96, true); }}>Apply for Internship</a>
        <a className="btn btn-outline" href="#programmes" onClick={(e) => { e.preventDefault(); scrollToId("programmes", 96, true); }}>See programmes</a>
      </PageHero>

      <Section id="programmes" eyebrow="Programmes" title="Choose Your Department" intro="Web and App Development are open to MCA and BCA students. Digital Marketing and Graphic Designing welcome every stream.">
        <ul className="card-grid programme-grid">
          {programmes.map((p, i) => <li key={p.id} style={{ "--i": i } as CSSProperties}><ProgrammeCard programme={p} onApply={apply} /></li>)}
        </ul>
      </Section>

      <Section id="how-applying-works" eyebrow="How It Works" title="From Application to Decision">
        <Steps steps={applicationSteps} label="Application stages" />
        <ul className="checklist notice-list">
          {internshipTerms.map((t) => <li key={t} className="glass check">{t}</li>)}
        </ul>
      </Section>

      <Section id="apply" eyebrow="Apply Now" title="Internship Application" intro="Fill in the form. It opens WhatsApp or your email app with your application filled in, ready for you to send.">
        <ApplicationForm department={department} />
      </Section>
    </main>
  );
}
