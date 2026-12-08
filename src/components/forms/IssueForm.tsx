/**
 * Footer "Report an Issue" form (name, mobile, issue), sent on WhatsApp or by email
 * (sendLead). Validation in "@/lib/leadForm".
 */
import { useState, type FormEvent } from "react";
import TextField, { Honeypot } from "@/components/forms/TextField";
import { buildIssueMessage, validateIssue, type IssueInput } from "@/lib/leadForm";
import { isSpam, sendLead, viaOf } from "@/components/forms/sendLead";

const empty: IssueInput = { name: "", mobile: "", issue: "" };

export default function IssueForm() {
  const [v, setV] = useState<IssueInput>(empty);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [note, setNote] = useState("");
  const set = (k: keyof IssueInput) => (x: string) => setV((s) => ({ ...s, [k]: x }));

  function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (isSpam(e)) return setNote("Thank you.");
    const r = validateIssue(v);
    setErrors(r.errors);
    if (!r.valid) return setNote("Please fix the highlighted fields.");
    setNote(sendLead(viaOf(e), `Website issue report from ${v.name.trim()}`, buildIssueMessage(v), "report"));
  }

  return (
    <form className="form form-compact" onSubmit={onSubmit} noValidate>
      <TextField id="issue-name" label="Name" value={v.name} onChange={set("name")} required error={errors.name} autoComplete="name" />
      <TextField id="issue-mobile" label="Mobile" type="tel" value={v.mobile} onChange={set("mobile")} required error={errors.mobile} autoComplete="tel" />
      <TextField id="issue-text" label="Your issue / complaint" multiline value={v.issue} onChange={set("issue")} required error={errors.issue} />
      <Honeypot />
      <div className="form-footer">
        <button type="submit" className="btn btn-primary">Submit on WhatsApp</button>
        <button type="submit" className="btn btn-ghost" data-via="email">Send by email</button>
        <p className="note" role="status" aria-live="polite">{note}</p>
      </div>
    </form>
  );
}
