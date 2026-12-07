/**
 * AMDG Group website. On load only the Intro (liquid animation, logo, Get Started)
 * shows; pressing Get Started reveals the full site with a transition. A deep link
 * with a hash (e.g. /#contact) skips the intro.
 * The site: fixed liquid-river background, glass header, all content
 * sections, footer, and the Founder overlay (opened from the nav).
 * Venture "Inquire" buttons pre-fill the enquiry form. Components live in
 * "@/components"; text in "@/data/site".
 */
import { useState } from "react";
import RiverBackground from "@/components/RiverBackground";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import Intro from "@/components/Intro";
import { useScrollMotion } from "@/hooks/useScrollMotion";
import { About, CallToAction, Contact, Ethics, Founder, Hero, Internships, MediaWorks, MissionValues, Objectives, Story, Team, TechWorks, Ventures, WhyUs } from "@/components/sections";
import type { Venture } from "@/data/site";
import type { Prefill } from "@/components/forms/EnquiryForm";

export default function App() {
  const [prefill, setPrefill] = useState<Prefill | null>(null);
  const [entered, setEntered] = useState(() => window.location.hash.length > 1);
  useScrollMotion(entered);

  function enter() {
    window.scrollTo(0, 0);
    setEntered(true);
  }

  function inquire(v: Venture) {
    setPrefill({ service: v.service, message: `I would like to know more about ${v.title}.`, nonce: Date.now() });
    document.getElementById("contact")?.scrollIntoView({ behavior: "smooth", block: "start" });
  }
  function connect() {
    document.getElementById("contact")?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  return (
    <>
      <RiverBackground />
      {!entered && <Intro onEnter={enter} />}
      {entered && (
        <>
          <a href="#main" className="skip-link">Skip to content</a>
          <div className="scroll-bar" aria-hidden="true" />
          <Header />
          <main id="main">
            <Hero />
            <About />
            <Story />
            <MissionValues />
            <WhyUs />
            <Ventures onInquire={inquire} />
            <MediaWorks />
            <TechWorks />
            <Objectives />
            <Ethics />
            <Internships />
            <Team />
            <CallToAction onConnect={connect} />
            <Contact prefill={prefill} />
          </main>
          <Footer />
          <Founder />
        </>
      )}
    </>
  );
}
