/**
 * Footer "Report an Issue" form (name, mobile, issue) with WhatsApp handoff.
 * Validation in "@/lib/leadForm"; the number comes from "@/config".
 */
import { useState, type FormEvent } from "react";
import TextField from "@/components/forms/TextField";
import { buildIssueMessage, buildWhatsAppUrl, validateIssue, type IssueInput } from "@/lib/leadForm";
import { WHATSAPP_CONFIGURED, WHATSAPP_NUMBER } from "@/config";

const empty: IssueInput = { name: "", mobile: "", issue: "" };

export default function IssueForm() {
  const [v, setV] = useState<IssueInput>(empty);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [note, setNote] = useState("");
  const set = (k: keyof IssueInput) => (x: string) => setV((s) => ({ ...s, [k]: x }));

  function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const r = validateIssue(v);
    setErrors(r.errors);
    if (!r.valid) return setNote("Please fix the highlighted fields.");
    if (!WHATSAPP_CONFIGURED) return setNote("Contact number is not configured yet.");
    window.open(buildWhatsAppUrl(WHATSAPP_NUMBER, buildIssueMessage(v)), "_blank", "noopener,noreferrer");
    setNote("Opening WhatsApp with your report...");
  }

  return (
    <form className="form form-compact" onSubmit={onSubmit} noValidate>
      <TextField id="issue-name" label="Name" value={v.name} onChange={set("name")} required error={errors.name} autoComplete="name" />
      <TextField id="issue-mobile" label="Mobile" type="tel" value={v.mobile} onChange={set("mobile")} required error={errors.mobile} autoComplete="tel" />
      <TextField id="issue-text" label="Your issue / complaint" multiline value={v.issue} onChange={set("issue")} required error={errors.issue} />
      <div className="form-footer">
        <button type="submit" className="btn btn-primary" disabled={!WHATSAPP_CONFIGURED}>Submit report</button>
        <p className="note" role="status" aria-live="polite">{note}</p>
      </div>
    </form>
  );
}
