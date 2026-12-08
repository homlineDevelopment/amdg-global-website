/**
 * Confirmation shown under a form once it has been handed to WhatsApp or the mail app,
 * with the steps that follow (booking or application workflow from the website format).
 * The site has no backend: nothing is stored here, and WhatsApp/email do not send by
 * themselves, so the text asks the visitor to press send there.
 */
import type { CSSProperties } from "react";

export default function FormDone({ title, steps, onReset }: { title: string; steps: string[]; onReset: () => void }) {
  return (
    <div className="form-done" role="status" aria-live="polite">
      <p className="form-done-title"><span className="form-done-tick" aria-hidden="true">✓</span>{title}</p>
      <p className="note">Your message has opened with your details filled in. Please press send there so it reaches us.</p>
      <p className="label">What happens next</p>
      <ol className="steps steps-sm">
        {steps.map((s, i) => <li key={s} style={{ "--i": i } as CSSProperties}><span className="step-num">{i + 1}</span>{s}</li>)}
      </ol>
      <button type="button" className="btn btn-outline btn-sm" onClick={onReset}>Send another</button>
    </div>
  );
}
