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

/** Groups fields into a responsive two-column row. */
export function Row({ children }: { children: ReactNode }) {
  return <div className="grid-2">{children}</div>;
}
