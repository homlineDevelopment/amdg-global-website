/**
 * Footer, laid out as in the AMDG MEDIA website format: brand and division line, quick
 * links, services and opportunities, parent organisation and ventures, contact details,
 * the "Report an Issue" form, then copyright and policy links.
 * Text from "@/data/site"; the form is in src/components/forms/IssueForm.tsx.
 */
import type { ReactNode } from "react";
import IssueForm from "@/components/forms/IssueForm";
import Logo3D from "@/components/Logo3D";
import { company, mediaCentre } from "@/data/site";

const quick = [
  { label: "Home", href: "#/" },
  { label: "About Us", href: "#/about" },
  { label: "Our Services", href: "#/services" },
  { label: "Our Works", href: "#/portfolio" },
];
const opportunities = [
  { label: "Book a Service", href: "#/services" },
  { label: "Internships", href: "#/internships" },
  { label: "FAQs", href: "#/faqs" },
  { label: "Contact Us", href: "#/contact" },
];

/** A footer block that opens and closes with an arrow; blocks stack vertically. */
function Fold({ title, children }: { title: string; children: ReactNode }) {
  return (
    <details className="fold">
      <summary><span className="footer-head">{title}</span><span className="fold-arrow" aria-hidden="true">▾</span></summary>
      <div className="fold-body">{children}</div>
    </details>
  );
}

export default function Footer() {
  return (
    <footer className="site-footer glass">
      <div className="footer-brand">
        <Logo3D imgClassName="logo logo-footer" motion="bob" />
        <div>
          <p className="footer-name">{mediaCentre.name}</p>
          <p className="footer-tagline">{mediaCentre.tagline}</p>
          <p className="muted">{mediaCentre.division} · Est. {company.founded}</p>
        </div>
      </div>
      <hr className="footer-rule" />
      <div className="footer-acc">
        <Fold title="Quick Links">
          <nav aria-label="Quick links" className="footer-links">
            {quick.map((n) => <a key={n.label} href={n.href}>{n.label}</a>)}
          </nav>
        </Fold>
        <Fold title="Services & Opportunities">
          <nav aria-label="Services and opportunities" className="footer-links">
            {opportunities.map((n) => <a key={n.label} href={n.href}>{n.label}</a>)}
          </nav>
        </Fold>
        <Fold title="Parent Organisation">
          <div className="footer-links">
            <span>AMDG Group</span>
            <a className="accent" href="#/">www.amdggroup.in</a>
            <p className="footer-head footer-head-gap">Our Ventures</p>
            <span>HOMline DiGi Connect</span>
            <a className="accent" href="https://www.homline.in" target="_blank" rel="noopener noreferrer">www.homline.in</a>
          </div>
        </Fold>
        <Fold title="Contact">
          <div className="footer-links">
            <address className="footer-address">{mediaCentre.addressLines.map((l) => <span key={l}>{l}</span>)}</address>
            {mediaCentre.phones.map((p) => <a key={p} href={`tel:${p.replace(/[^\d+]/g, "")}`}>{p}</a>)}
            <a className="accent" href={`mailto:${mediaCentre.email}`}>{mediaCentre.email}</a>
          </div>
        </Fold>
        <Fold title="Report an Issue">
          <IssueForm />
        </Fold>
      </div>
      <hr className="footer-rule" />
      <div className="footer-bottom">
        <p>© {new Date().getFullYear()} {mediaCentre.name}, {company.name}. All rights reserved.</p>
        <p><a href="#/privacy">Privacy Policy</a> · <a href="#/terms">Terms & Conditions</a></p>
      </div>
    </footer>
  );
}
