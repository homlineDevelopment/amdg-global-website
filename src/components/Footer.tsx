/**
 * Footer: logo, company line, quick links, and the "Report an Issue" form.
 * Text from "@/data/site"; the form is in src/components/forms/IssueForm.tsx.
 */
import IssueForm from "@/components/forms/IssueForm";
import Logo3D from "@/components/Logo3D";
import { company, nav } from "@/data/site";

export default function Footer() {
  return (
    <footer className="site-footer glass">
      <div className="footer-grid">
        <div>
          <Logo3D imgClassName="logo logo-footer" motion="bob" />
          <p className="muted">Ideas That Inspire. Innovation That Creates Impact.</p>
          <p className="muted">Est. {company.founded} (formerly {company.formerName})</p>
        </div>
        <nav aria-label="Footer" className="footer-links">
          <p className="label">Quick links</p>
          {nav.map((n) => <a key={n.href} href={n.href}>{n.label}</a>)}
        </nav>
        <div>
          <p className="label">Report an Issue</p>
          <IssueForm />
        </div>
      </div>
      <p className="copyright">© 2013 to present {company.name}. All rights reserved.</p>
    </footer>
  );
}
