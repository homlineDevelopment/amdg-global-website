/**
 * Internship application with the fields from the AMDG MEDIA website format: name,
 * email, phone, college, course and year, department, mode, availability, resume or
 * portfolio link, message and consent. Sent on WhatsApp or by email (sendLead);
 * validation in "@/lib/leadForm". `department` pre-selects a programme
 * (#/internships/<id>). After sending, FormDone shows the application workflow.
 */
import { useEffect, useState, type FormEvent } from "react";
import TextField, { CheckField, Honeypot, PillGroup, Row, SelectField } from "@/components/forms/TextField";
import FormDone from "@/components/forms/FormDone";
import { INTERNSHIP_MODES, buildApplicationMessage, validateApplication, type ApplicationInput } from "@/lib/leadForm";
import { isSpam, sendLead, viaOf } from "@/components/forms/sendLead";
import { applicationSteps, programmes } from "@/data/site";

const DEPARTMENTS = programmes.map((p) => p.department);
const empty: ApplicationInput = { name: "", email: "", phone: "", college: "", course: "", department: "", mode: "", availability: "", resumeUrl: "", message: "", consent: false };

export default function ApplicationForm({ department = "" }: { department?: string }) {
  const [v, setV] = useState<ApplicationInput>({ ...empty, department });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [note, setNote] = useState("");
  const [done, setDone] = useState(false);
  const set = <K extends keyof ApplicationInput>(k: K) => (x: ApplicationInput[K]) => setV((s) => ({ ...s, [k]: x }));

  useEffect(() => {
    if (department) setV((s) => ({ ...s, department }));
  }, [department]);

  function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (isSpam(e)) return setDone(true);
    const r = validateApplication(v, DEPARTMENTS);
    setErrors(r.errors);
    if (!r.valid) return setNote("Please fix the highlighted fields.");
    sendLead(viaOf(e), `Internship application from ${v.name.trim()}`, buildApplicationMessage(v), "application");
    setNote("");
    setDone(true);
  }

  if (done) {
    return (
      <div className="glass form">
        <FormDone title="Application ready to send" steps={applicationSteps} onReset={() => { setV({ ...empty, department }); setDone(false); }} />
      </div>
    );
  }

  return (
    <form className="glass form" onSubmit={onSubmit} noValidate>
      <Row>
        <TextField id="app-name" label="Full name" value={v.name} onChange={set("name")} required error={errors.name} autoComplete="name" />
        <TextField id="app-email" label="Email" type="email" value={v.email} onChange={set("email")} required error={errors.email} autoComplete="email" />
        <TextField id="app-phone" label="Phone number" type="tel" value={v.phone} onChange={set("phone")} required error={errors.phone} autoComplete="tel" />
        <TextField id="app-college" label="College / institution" value={v.college} onChange={set("college")} required error={errors.college} autoComplete="organization" />
        <TextField id="app-course" label="Course and year / semester" value={v.course} onChange={set("course")} required error={errors.course} placeholder="e.g. BCA, 3rd year" />
        <SelectField id="app-dept" label="Preferred internship department" value={v.department} onChange={set("department")} options={DEPARTMENTS} required error={errors.department} />
      </Row>
      <PillGroup name="app-mode" label="Preferred mode" options={INTERNSHIP_MODES} value={v.mode} onChange={set("mode")} required error={errors.mode} />
      <Row>
        <TextField id="app-avail" label="Duration or availability" value={v.availability} onChange={set("availability")} required error={errors.availability} placeholder="e.g. 3 months from January" />
        <TextField id="app-resume" label="Resume / portfolio link" type="url" value={v.resumeUrl} onChange={set("resumeUrl")} error={errors.resumeUrl} placeholder="https://" />
      </Row>
      <TextField id="app-message" label="Message" multiline value={v.message} onChange={set("message")} error={errors.message} placeholder="Anything you would like us to know (optional)" />
      <CheckField id="app-consent" checked={v.consent} onChange={set("consent")} error={errors.consent}>
        I confirm these details are correct and I understand that applying does not guarantee selection. I agree to the <a href="#/terms">application terms</a>.
      </CheckField>
      <Honeypot />
      <div className="form-footer">
        <button type="submit" className="btn btn-primary">Apply on WhatsApp</button>
        <button type="submit" className="btn btn-outline" data-via="email">Apply by email</button>
        <p className="note" role="status" aria-live="polite">{note}</p>
      </div>
    </form>
  );
}
