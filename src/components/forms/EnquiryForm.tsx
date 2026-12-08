/**
 * General enquiry form, sent on WhatsApp or by email (sendLead). Validates with
 * "@/lib/leadForm", formats with buildEnquiryMessage, and opens wa.me in a new tab.
 * Accepts a pre-filled enquiry type and message from a venture card.
 */
import { useEffect, useState, type FormEvent } from "react";
import TextField, { Honeypot, Row } from "@/components/forms/TextField";
import { buildEnquiryMessage, validateEnquiry, type EnquiryInput } from "@/lib/leadForm";
import { enquiryTypes } from "@/data/site";
import { isSpam, sendLead, viaOf } from "@/components/forms/sendLead";

export interface Prefill { service: string; message: string; nonce: number }
const empty: EnquiryInput = { name: "", email: "", phone: "", service: "", message: "" };

export default function EnquiryForm({ prefill }: { prefill: Prefill | null }) {
  const [v, setV] = useState<EnquiryInput>(empty);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [note, setNote] = useState("");

  useEffect(() => {
    if (prefill) setV((s) => ({ ...s, service: prefill.service, message: prefill.message }));
  }, [prefill]);

  const set = (k: keyof EnquiryInput) => (x: string) => setV((s) => ({ ...s, [k]: x }));

  function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (isSpam(e)) return setNote("Thank you.");
    const r = validateEnquiry(v);
    setErrors(r.errors);
    if (!r.valid) return setNote("Please fix the highlighted fields.");
    setNote(sendLead(viaOf(e), `Website enquiry from ${v.name.trim()}`, buildEnquiryMessage(v), "enquiry"));
  }

  return (
    <form className="glass form" onSubmit={onSubmit} noValidate>
      <Row>
        <TextField id="enq-name" label="Full name" value={v.name} onChange={set("name")} required error={errors.name} autoComplete="name" />
        <TextField id="enq-email" label="Email" type="email" value={v.email} onChange={set("email")} error={errors.email} autoComplete="email" />
        <TextField id="enq-phone" label="Phone" type="tel" value={v.phone} onChange={set("phone")} error={errors.phone} autoComplete="tel" />
      </Row>
      <fieldset className="field">
        <legend className="label">Enquiry type <span className="req">*</span></legend>
        <div className="pills" role="radiogroup">
          {enquiryTypes.map((t) => (
            <label key={t} className={`pill ${v.service === t ? "is-on" : ""}`}>
              <input type="radio" name="service" value={t} checked={v.service === t} onChange={() => set("service")(t)} />
              {t}
            </label>
          ))}
        </div>
        {errors.service && <p className="error">{errors.service}</p>}
      </fieldset>
      <TextField id="enq-message" label="Message" multiline value={v.message} onChange={set("message")} required error={errors.message} />
      <Honeypot />
      <div className="form-footer">
        <button type="submit" className="btn btn-primary">Send enquiry on WhatsApp</button>
        <button type="submit" className="btn btn-ghost" data-via="email">Send by email</button>
        <p className="note" role="status" aria-live="polite">{note}</p>
      </div>
    </form>
  );
}
