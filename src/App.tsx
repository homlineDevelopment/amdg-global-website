/**
 * AMDG Group website. On arrival a fluid veil (EntryVeil) swirls open once per
 * session; then only the Intro (water, logo, Get Started →) shows;
 * pressing Get Started drops water into a still lake and reveals the site. A deep
 * link with a hash (e.g. /#contact, /#/tech) skips the intro.
 *
 * Pages (useRoute, hash based so GitHub Pages needs no rewrites):
 *   home   — hero, Services (Ventures), AMDG Media + AMDG Tech previews, About, Story, …
 *   #/media, #/tech, #/internships — post pages: only the nav and a post grid that
 *   fills the screen (PortfolioPage).
 * Every logo turns toward the cursor in 3D (Logo3D + useLogoTilt); a liquid glass lens
 * follows the mouse everywhere (LiquidCursor).
 * Founder is an overlay opened from the nav. The dark/light theme (useTheme) is shared
 * by the toggles and the water. Venture and portfolio "Enquire" buttons pre-fill the
 * enquiry form. Components live in "@/components"; text in "@/data/site".
 */
import { useEffect, useState } from "react";
import RiverBackground from "@/components/RiverBackground";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import EntryVeil, { shouldPlayEntry } from "@/components/EntryVeil";
import Intro from "@/components/Intro";
import LiquidCursor from "@/components/LiquidCursor";
import PortfolioPage from "@/components/PortfolioPage";
import { useLogoTilt } from "@/hooks/useLogoTilt";
import { useRoute } from "@/hooks/useRoute";
import { useScrollMotion } from "@/hooks/useScrollMotion";
import { useTheme } from "@/hooks/useTheme";
import { About, CallToAction, Contact, Ethics, Founder, Hero, Internships, MediaWorks, MissionValues, Objectives, Story, Team, TechWorks, Ventures, WhyUs } from "@/components/sections";
import { portfolios, type Portfolio, type Venture, type Work } from "@/data/site";
import type { Prefill } from "@/components/forms/EnquiryForm";

/**
 * Scrolls to a section by its layout position. Measured with offsetTop, which ignores
 * transforms, so the page's enter animation (a slight scale on <main>) cannot throw
 * the target off.
 */
function scrollToSection(id: string) {
  let el = document.getElementById(id) as HTMLElement | null;
  if (!el) return;
  let y = 0;
  for (; el; el = el.offsetParent as HTMLElement | null) y += el.offsetTop;
  window.scrollTo({ top: Math.max(0, y - 8), behavior: "instant" });
}

export default function App() {
  const [prefill, setPrefill] = useState<Prefill | null>(null);
  const [entered, setEntered] = useState(() => window.location.hash.length > 1);
  const [introDone, setIntroDone] = useState(entered);
  // Entry animation (fluid veil) once per session; the intro waits until it is half open.
  const [veilOn, setVeilOn] = useState(shouldPlayEntry);
  const [introReady, setIntroReady] = useState(() => !veilOn);
  const [theme, toggleTheme] = useTheme();
  const page = useRoute();
  useScrollMotion(entered && page === "home");
  useLogoTilt();

  // Page changes: portfolio pages start at the top; coming home to "#section" scrolls
  // there once the home page has rendered (the browser's own jump fired too early).
  useEffect(() => {
    if (!entered) return;
    if (page !== "home") {
      window.scrollTo(0, 0);
      return;
    }
    const h = window.location.hash;
    if (h.length > 1 && !h.startsWith("#/") && h !== "#founder") {
      requestAnimationFrame(() => scrollToSection(h.slice(1)));
    } else if (h === "#/") {
      window.scrollTo(0, 0);
    }
  }, [page, entered]);

  function enter() {
    window.scrollTo(0, 0);
    setEntered(true);
  }

  function toContact() {
    if (page === "home") document.getElementById("contact")?.scrollIntoView({ behavior: "smooth", block: "start" });
    else window.location.hash = "#contact";
  }
  function inquire(v: Venture) {
    setPrefill({ service: v.service, message: `I would like to know more about ${v.title}.`, nonce: Date.now() });
    toContact();
  }
  /** Main button in a post viewer: Apply (internships) jumps to the application form. */
  function postAction(p: Portfolio, w?: Work) {
    if (p.action === "apply") {
      window.location.hash = "#join";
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
          {page === "home" && <div className="scroll-bar" aria-hidden="true" />}
          <Header theme={theme} onToggleTheme={toggleTheme} page={page} />
          {page === "home" ? (
            <main id="main">
              <Hero />
              <Ventures onInquire={inquire} />
              <MediaWorks />
              <TechWorks />
              <About />
              <Story />
              <MissionValues />
              <WhyUs />
              <Objectives />
              <Ethics />
              <Internships />
              <Team />
              <CallToAction onConnect={toContact} />
              <Contact prefill={prefill} />
            </main>
          ) : (
            <PortfolioPage key={page} portfolio={portfolios[page]} onAction={postAction} />
          )}
          {page === "home" && <Footer />}
          <Founder />
        </>
      )}
      {veilOn && <EntryVeil theme={theme} onReveal={() => setIntroReady(true)} onDone={() => setVeilOn(false)} />}
    </>
  );
}
