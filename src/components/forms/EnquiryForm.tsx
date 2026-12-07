/**
 * General enquiry form with WhatsApp handoff (skill section 4). Validates with
 * "@/lib/leadForm", formats with buildEnquiryMessage, and opens wa.me in a new tab.
 * Accepts a pre-filled enquiry type and message from a venture card.
 */
import { useEffect, useState, type FormEvent } from "react";
import TextField, { Row } from "@/components/forms/TextField";
import { buildEnquiryMessage, buildWhatsAppUrl, validateEnquiry, type EnquiryInput } from "@/lib/leadForm";
import { enquiryTypes } from "@/data/site";
import { WHATSAPP_CONFIGURED, WHATSAPP_NUMBER } from "@/config";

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
    const r = validateEnquiry(v);
    setErrors(r.errors);
    if (!r.valid) return setNote("Please fix the highlighted fields.");
    if (!WHATSAPP_CONFIGURED) return setNote("Contact number is not configured yet. Please email us instead.");
    window.open(buildWhatsAppUrl(WHATSAPP_NUMBER, buildEnquiryMessage(v)), "_blank", "noopener,noreferrer");
    setNote("Opening WhatsApp with your enquiry...");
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
      <div className="form-footer">
        <button type="submit" className="btn btn-primary" disabled={!WHATSAPP_CONFIGURED}>Send enquiry on WhatsApp</button>
        <p className="note" role="status" aria-live="polite">{note}</p>
      </div>
    </form>
  );
}
