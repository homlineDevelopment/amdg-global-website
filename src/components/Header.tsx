/**
 * Sticky glass header with the AMDG logo and section navigation.
 * Nav items and the logo path come from "@/data/site".
 */
import { company, nav } from "@/data/site";

export default function Header() {
  return (
    <header className="site-header glass">
      <a href="#top" className="brand" aria-label={`${company.name} home`}>
        <img src={company.logo} alt="AMDG Group logo" className="logo" />
      </a>
      <nav aria-label="Main" className="nav">
        {nav.map((n) => <a key={n.href} href={n.href}>{n.label}</a>)}
      </nav>
    </header>
  );
}
