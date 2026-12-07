/**
 * Marks a block for the scroll reveal. The shared observer in
 * "@/hooks/useScrollMotion" adds .in while it is on screen and removes it when it
 * leaves, so the animation replays on every pass. Variants (styles.css):
 * "block" (default: scale + blur + tilt), "head" (heading rise with overshoot),
 * "sub" (small rise + blur).
 */
import type { ReactNode } from "react";

export type RevealVariant = "block" | "head" | "sub";

export default function Reveal({ children, className = "", variant = "block" }: { children: ReactNode; className?: string; variant?: RevealVariant }) {
  return (
    <div data-anim={variant} className={`reveal ${className}`}>
      {children}
    </div>
  );
}
