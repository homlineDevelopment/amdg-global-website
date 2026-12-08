/**
 * "Book This Service" enquiry: name, phone, email, selected service, project
 * requirements, budget range and preferred contact method (AMDG MEDIA website format).
 * Sent on WhatsApp or by email (sendLead); validation in "@/lib/leadForm". After
 * sending, FormDone shows the booking workflow statuses.
 */
import { useState, type FormEvent } from "react";
import TextField, { Honeypot, PillGroup, Row, SelectField } from "@/components/forms/TextField";
import FormDone from "@/components/forms/FormDone";
import { BUDGET_RANGES, CONTACT_METHODS, buildServiceEnquiryMessage, validateServiceEnquiry, type ServiceEnquiryInput } from "@/lib/leadForm";
import { isSpam, sendLead, viaOf } from "@/components/forms/sendLead";
import { bookingSteps, services } from "@/data/site";

const SERVICE_TITLES = services.map((s) => s.title);

export default function ServiceEnquiryForm({ service = "" }: { service?: string }) {
  const empty: ServiceEnquiryInput = { name: "", phone: "", email: "", service, requirements: "", budget: "", contactMethod: "WhatsApp" };
  const [v, setV] = useState<ServiceEnquiryInput>(empty);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [note, setNote] = useState("");
  const [done, setDone] = useState(false);
  const set = (k: keyof ServiceEnquiryInput) => (x: string) => setV((s) => ({ ...s, [k]: x }));

  function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (isSpam(e)) return setDone(true);
    const r = validateServiceEnquiry(v);
    setErrors(r.errors);
    if (!r.valid) return setNote("Please fix the highlighted fields.");
    sendLead(viaOf(e), `Service booking: ${v.service} (${v.name.trim()})`, buildServiceEnquiryMessage(v), "enquiry");
    setNote("");
    setDone(true);
  }

  if (done) {
    return (
      <div className="glass form">
        <FormDone title="Enquiry ready to send" steps={bookingSteps} onReset={() => { setV(empty); setDone(false); }} />
      </div>
    );
  }

  return (
    <form className="glass form" onSubmit={onSubmit} noValidate>
      <Row>
        <TextField id="svc-name" label="Name" value={v.name} onChange={set("name")} required error={errors.name} autoComplete="name" />
        <TextField id="svc-phone" label="Phone" type="tel" value={v.phone} onChange={set("phone")} error={errors.phone} autoComplete="tel" />
        <TextField id="svc-email" label="Email" type="email" value={v.email} onChange={set("email")} error={errors.email} autoComplete="email" />
        <SelectField id="svc-service" label="Selected service" value={v.service} onChange={set("service")} options={SERVICE_TITLES} required error={errors.service} />
      </Row>
      <TextField id="svc-req" label="Project requirements" multiline value={v.requirements} onChange={set("requirements")} required error={errors.requirements} placeholder="What do you need, and by when?" />
      <Row>
        <SelectField id="svc-budget" label="Budget range (if applicable)" value={v.budget} onChange={set("budget")} options={BUDGET_RANGES} placeholder="Prefer not to say" />
        <PillGroup name="svc-contact" label="Preferred contact method" options={CONTACT_METHODS} value={v.contactMethod} onChange={set("contactMethod")} required error={errors.contactMethod} />
      </Row>
      <Honeypot />
      <div className="form-footer">
        <button type="submit" className="btn btn-primary">Submit enquiry on WhatsApp</button>
        <button type="submit" className="btn btn-outline" data-via="email">Send by email</button>
        <p className="note" role="status" aria-live="polite">{note}</p>
      </div>
    </form>
  );
}
