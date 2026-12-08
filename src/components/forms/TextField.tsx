/**
 * Labelled input or textarea with an accessible inline error. Shared by every form
 * in src/components/forms. Keeps label, error, and aria wiring consistent.
 */
import type { ReactNode } from "react";

interface TextFieldProps {
  id: string;
  label: string;
  value: string;
  onChange: (v: string) => void;
  type?: string;
  multiline?: boolean;
  required?: boolean;
  error?: string;
  autoComplete?: string;
  placeholder?: string;
}

export default function TextField({ id, label, value, onChange, type = "text", multiline, required, error, autoComplete, placeholder }: TextFieldProps) {
  const errId = `${id}-err`;
  const common = {
    id,
    value,
    required,
    autoComplete,
    placeholder,
    className: "input",
    "aria-invalid": Boolean(error),
    "aria-describedby": error ? errId : undefined,
    onChange: (e: { target: { value: string } }) => onChange(e.target.value),
  };
  return (
    <div className="field">
      <label htmlFor={id} className="label">
        {label} {required && <span className="req">*</span>}
      </label>
      {multiline ? <textarea rows={4} {...common} /> : <input type={type} {...common} />}
      {error && <p id={errId} className="error">{error}</p>}
    </div>
  );
}

/** Radio choices shown as orange pills (same look as the enquiry type). */
export function PillGroup({ name, label, options, value, onChange, required, error }: {
  name: string; label: string; options: readonly string[]; value: string; onChange: (v: string) => void; required?: boolean; error?: string;
}) {
  return (
    <fieldset className="field">
      <legend className="label">{label} {required && <span className="req">*</span>}</legend>
      <div className="pills" role="radiogroup">
        {options.map((o) => (
          <label key={o} className={`pill ${value === o ? "is-on" : ""}`}>
            <input type="radio" name={name} value={o} checked={value === o} onChange={() => onChange(o)} />
            {o}
          </label>
        ))}
      </div>
      {error && <p className="error">{error}</p>}
    </fieldset>
  );
}

/** Labelled select box. */
export function SelectField({ id, label, value, onChange, options, required, error, placeholder = "Choose one" }: {
  id: string; label: string; value: string; onChange: (v: string) => void; options: readonly string[]; required?: boolean; error?: string; placeholder?: string;
}) {
  const errId = `${id}-err`;
  return (
    <div className="field">
      <label htmlFor={id} className="label">{label} {required && <span className="req">*</span>}</label>
      <select id={id} className="input" value={value} required={required} aria-invalid={Boolean(error)} aria-describedby={error ? errId : undefined} onChange={(e) => onChange(e.target.value)}>
        <option value="">{placeholder}</option>
        {options.map((o) => <option key={o} value={o}>{o}</option>)}
      </select>
      {error && <p id={errId} className="error">{error}</p>}
    </div>
  );
}

/** Consent checkbox with an inline error. */
export function CheckField({ id, checked, onChange, error, children }: { id: string; checked: boolean; onChange: (v: boolean) => void; error?: string; children: ReactNode }) {
  const errId = `${id}-err`;
  return (
    <div className="field">
      <label htmlFor={id} className="check-field">
        <input id={id} type="checkbox" checked={checked} aria-invalid={Boolean(error)} aria-describedby={error ? errId : undefined} onChange={(e) => onChange(e.target.checked)} />
        <span>{children} <span className="req">*</span></span>
      </label>
      {error && <p id={errId} className="error">{error}</p>}
    </div>
  );
}

/**
 * Spam trap: a field people never see or reach with the keyboard. Bots that fill
 * every input fill it too, and sendLead's isSpam() then drops the submission.
 */
export function Honeypot() {
  return (
    <div className="hp" aria-hidden="true">
      <label>Leave this empty<input type="text" name="website_url" tabIndex={-1} autoComplete="off" defaultValue="" /></label>
    </div>
  );
}

/** Groups fields into a responsive two-column row. */
export function Row({ children }: { children: ReactNode }) {
  return <div className="grid-2">{children}</div>;
}
