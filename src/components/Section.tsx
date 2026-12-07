/**
 * Standard section wrapper: anchor id, eyebrow, heading, optional intro, and an
 * optional `aside` (e.g. rail controls) beside the heading. The heading and intro
 * use the replaying scroll reveal (Reveal "head" / "sub").
 * Used by every content section in src/components.
 */
import type { ReactNode } from "react";
import Reveal from "@/components/Reveal";

interface SectionProps {
  id: string;
  eyebrow?: string;
  title: string;
  intro?: string;
  aside?: ReactNode;
  children: ReactNode;
  className?: string;
}

export default function Section({ id, eyebrow, title, intro, aside, children, className = "" }: SectionProps) {
  return (
    <section id={id} className={`section ${className}`}>
      <div className="section-head">
        <div>
          <Reveal variant="head">
            {eyebrow && <p className="eyebrow">{eyebrow}</p>}
            <h2>{title}</h2>
          </Reveal>
          {intro && <Reveal variant="sub"><p className="section-intro">{intro}</p></Reveal>}
        </div>
        {aside && <Reveal variant="sub" className="section-aside">{aside}</Reveal>}
      </div>
      {children}
    </section>
  );
}
