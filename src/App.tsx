/**
 * AMDG Group website. On arrival a fluid veil (EntryVeil) swirls open once per
 * session; then only the Intro (water, logo, Get Started →) shows;
 * pressing Get Started drops water into a still lake and reveals the site. A deep
 * link with a hash (e.g. /#contact, /#/services) skips the intro.
 *
 * Pages (useRoute, hash based so GitHub Pages needs no rewrites):
 *   home   — hero, About preview, Services preview, Ventures, AMDG Media + Tech work,
 *            Story, values, Internships banner, HOMline, Team, call to action, Contact
 *   #/services, #/services/<id>, #/portfolio, #/about, #/internships, #/homline,
 *   #/faqs, #/contact, #/privacy, #/terms — pages from the AMDG MEDIA website format
 *   (src/components/pages), with the same glass, tilt and scroll reveals as home.
 *   #/media, #/tech — post pages: only the nav and a post grid that fills the screen.
 * Every logo turns toward the cursor in 3D (Logo3D + useLogoTilt); a liquid glass lens
 * follows the mouse everywhere (LiquidCursor).
 * Founder is an overlay opened from the nav. The dark/light theme (useTheme) is shared
 * by the toggles and the water. Venture and portfolio "Enquire" buttons pre-fill the
 * enquiry form. There is no backend: forms open WhatsApp or the mail app.
 * Components live in "@/components"; text in "@/data/site".
 */
import { useEffect, useState } from "react";
import RiverBackground from "@/components/RiverBackground";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import EntryVeil, { shouldPlayEntry } from "@/components/EntryVeil";
import Intro from "@/components/Intro";
import LiquidCursor from "@/components/LiquidCursor";
import PortfolioPage from "@/components/PortfolioPage";
import { ServiceDetailPage, ServicesPage } from "@/components/pages/ServicesPages";
import InternshipsPage from "@/components/pages/InternshipsPage";
import { AboutPage, ContactPage, FaqsPage, HomlinePage, PolicyPage, PortfolioGallery } from "@/components/pages/InfoPages";
import { useLogoTilt } from "@/hooks/useLogoTilt";
import { isPostGrid, useRoute, type Route } from "@/hooks/useRoute";
import { useScrollMotion } from "@/hooks/useScrollMotion";
import { useTheme } from "@/hooks/useTheme";
import { About, CallToAction, Contact, Ethics, Founder, Hero, HomlineFeature, Internships, MediaWorks, MissionValues, Objectives, ServicesPreview, Story, Team, TechWorks, Ventures, WhyUs } from "@/components/sections";
import { company, ecosystem, portfolios, services, type Portfolio, type Venture, type Work } from "@/data/site";
import { scrollToId } from "@/lib/scrollTo";
import type { Prefill } from "@/components/forms/EnquiryForm";

/** Page titles for SEO and the browser tab. */
function titleFor(r: Route): string {
  const titles: Record<string, string> = {
    services: "Services", portfolio: "Portfolio", about: "About Us", internships: "Internships", homline: "HOMline DiGi Connect",
    faqs: "FAQs", contact: "Contact Us", privacy: "Privacy Policy", terms: "Terms & Conditions", media: "AMDG Media Posts", tech: "AMDG Tech Posts",
  };
  if (r.page === "home") return `${company.name} | Ideas That Inspire`;
  const service = r.page === "services" && r.param ? services.find((s) => s.id === r.param)?.title : undefined;
  return `${service ?? titles[r.page]} | ${company.name}`;
}

/** The page for a route (everything except home and the post grids). */
function RoutePage({ route, prefill }: { route: Route; prefill: Prefill | null }) {
  switch (route.page) {
    case "services": return route.param ? <ServiceDetailPage id={route.param} sub={route.sub} /> : <ServicesPage />;
    case "internships": return <InternshipsPage param={route.param} />;
    case "portfolio": return <PortfolioGallery />;
    case "about": return <AboutPage />;
    case "homline": return <HomlinePage />;
    case "faqs": return <FaqsPage />;
    case "contact": return <ContactPage prefill={prefill} />;
    case "privacy": return <PolicyPage which="privacy" />;
    case "terms": return <PolicyPage which="terms" />;
    default: return null;
  }
}

export default function App() {
  const [prefill, setPrefill] = useState<Prefill | null>(null);
  const [entered, setEntered] = useState(() => window.location.hash.length > 1);
  const [introDone, setIntroDone] = useState(entered);
  // Entry animation (fluid veil) once per session; the intro waits until it is half open.
  const [veilOn, setVeilOn] = useState(shouldPlayEntry);
  const [introReady, setIntroReady] = useState(() => !veilOn);
  const [theme, toggleTheme] = useTheme();
  const route = useRoute();
  const page = route.page;
  const grid = isPostGrid(page);
  useScrollMotion(entered && !grid, route.key);
  useLogoTilt();

  useEffect(() => {
    document.title = titleFor(route);
  }, [route]);

  // Page changes: other pages start at the top; coming home to "#section" scrolls
  // there once the home page has rendered (the browser's own jump fired too early).
  useEffect(() => {
    if (!entered) return;
    if (page !== "home") {
      window.scrollTo(0, 0);
      return;
    }
    const h = window.location.hash;
    if (h.length > 1 && !h.startsWith("#/") && h !== "#founder") {
      requestAnimationFrame(() => scrollToId(h.slice(1)));
    } else if (h === "#/") {
      window.scrollTo(0, 0);
    }
  }, [route.key, page, entered]);

  function enter() {
    window.scrollTo(0, 0);
    setEntered(true);
  }

  function toContact() {
    if (page === "home") document.getElementById("contact")?.scrollIntoView({ behavior: "smooth", block: "start" });
    else if (page === "contact") document.getElementById("enquiry")?.scrollIntoView({ behavior: "smooth", block: "start" });
    else window.location.hash = "#contact";
  }
  function inquire(v: Venture) {
    setPrefill({ service: v.service, message: `I would like to know more about ${v.title}.`, nonce: Date.now() });
    toContact();
  }
  /** Main button in a post viewer: Apply jumps to the internship application form. */
  function postAction(p: Portfolio, w?: Work) {
    if (p.action === "apply") {
      window.location.hash = "#/internships";
      return;
    }
    const message = w ? `I saw "${w.title}" in the ${p.name} portfolio and would like something similar.` : `I would like to work with ${p.name}.`;
    setPrefill({ service: "Services & ventures", message, nonce: Date.now() });
    toContact();
  }

  return (
    <>
      <RiverBackground theme={theme} />
      <LiquidCursor />
      {!introDone && <Intro ready={introReady} onEnter={enter} onDone={() => setIntroDone(true)} theme={theme} onToggleTheme={toggleTheme} />}
      {entered && (
        <>
          <a href="#main" className="skip-link">Skip to content</a>
          {!grid && <div className="scroll-bar" aria-hidden="true" />}
          {!grid && (
            <nav className="eco-strip" aria-label="AMDG ventures">
              {ecosystem.map((e) => <a key={e.label} href={e.href}>{e.label}</a>)}
            </nav>
          )}
          <Header theme={theme} onToggleTheme={toggleTheme} page={page} />
          {page === "home" ? (
            <main id="main">
              <Hero />
              <About preview />
              <ServicesPreview />
              <Ventures onInquire={inquire} />
              <MediaWorks />
              <TechWorks />
              <Story />
              <MissionValues />
              <WhyUs />
              <Objectives />
              <Ethics />
              <Internships />
              <HomlineFeature />
              <Team />
              <CallToAction onConnect={toContact} />
              <Contact prefill={prefill} />
            </main>
          ) : grid ? (
            <PortfolioPage key={page} portfolio={portfolios[page as "media" | "tech"]} onAction={postAction} />
          ) : (
            <RoutePage key={route.key} route={route} prefill={prefill} />
          )}
          {!grid && <Footer />}
          <Founder />
        </>
      )}
      {veilOn && <EntryVeil theme={theme} onReveal={() => setIntroReady(true)} onDone={() => setVeilOn(false)} />}
    </>
  );
}
