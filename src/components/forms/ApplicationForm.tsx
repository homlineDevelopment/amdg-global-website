/**
 * "Join Our Team" / internship application (name, address, mobile, email,
 * qualification, date of birth, district, skills) with WhatsApp handoff.
 * Validation in "@/lib/leadForm"; the number comes from "@/config".
 */
import { useState, type FormEvent } from "react";
import TextField, { Row } from "@/components/forms/TextField";
import { buildApplicationMessage, buildWhatsAppUrl, validateApplication, type ApplicationInput } from "@/lib/leadForm";
import { WHATSAPP_CONFIGURED, WHATSAPP_NUMBER } from "@/config";

const empty: ApplicationInput = { name: "", address: "", mobile: "", email: "", qualification: "", dateOfBirth: "", district: "", skills: "" };

export default function ApplicationForm() {
  const [v, setV] = useState<ApplicationInput>(empty);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [note, setNote] = useState("");
  const set = (k: keyof ApplicationInput) => (x: string) => setV((s) => ({ ...s, [k]: x }));

  function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const r = validateApplication(v);
    setErrors(r.errors);
    if (!r.valid) return setNote("Please fix the highlighted fields.");
    if (!WHATSAPP_CONFIGURED) return setNote("Contact number is not configured yet. Please email us instead.");
    window.open(buildWhatsAppUrl(WHATSAPP_NUMBER, buildApplicationMessage(v)), "_blank", "noopener,noreferrer");
    setNote("Opening WhatsApp with your application...");
  }

  return (
    <form className="glass form" onSubmit={onSubmit} noValidate>
      <Row>
        <TextField id="app-name" label="Full name" value={v.name} onChange={set("name")} required error={errors.name} autoComplete="name" />
        <TextField id="app-email" label="Email" type="email" value={v.email} onChange={set("email")} required error={errors.email} autoComplete="email" />
        <TextField id="app-mobile" label="Mobile number" type="tel" value={v.mobile} onChange={set("mobile")} required error={errors.mobile} autoComplete="tel" />
        <TextField id="app-dob" label="Date of birth" type="date" value={v.dateOfBirth} onChange={set("dateOfBirth")} required error={errors.dateOfBirth} />
        <TextField id="app-qual" label="Qualification" value={v.qualification} onChange={set("qualification")} required error={errors.qualification} />
        <TextField id="app-district" label="District" value={v.district} onChange={set("district")} required error={errors.district} />
      </Row>
      <TextField id="app-address" label="Address" multiline value={v.address} onChange={set("address")} required error={errors.address} />
      <TextField id="app-skills" label="Skills you have" multiline value={v.skills} onChange={set("skills")} required error={errors.skills} />
      <div className="form-footer">
        <button type="submit" className="btn btn-primary" disabled={!WHATSAPP_CONFIGURED}>Submit application on WhatsApp</button>
        <p className="note" role="status" aria-live="polite">{note}</p>
      </div>
    </form>
  );
}
