/**
 * The enquiry form behind a toggle: a bar with an arrow; pressing it expands the whole
 * form (and the arrow turns). A prefill (from a "Enquire" button elsewhere) opens it.
 * Used by the home Contact section and the Contact page.
 */
import { useEffect, useState } from "react";
import EnquiryForm, { type Prefill } from "@/components/forms/EnquiryForm";

export default function ExpandableEnquiry({ prefill }: { prefill: Prefill | null }) {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    if (prefill) setOpen(true);
  }, [prefill]);

  return (
    <div className={`enquiry-expand ${open ? "is-open" : ""}`}>
      <button type="button" className="glass enquiry-toggle" aria-expanded={open} aria-controls="enquiry-panel" onClick={() => setOpen((o) => !o)}>
        <span>Send an enquiry</span>
        <span className="enquiry-arrow" aria-hidden="true">▾</span>
      </button>
      <div id="enquiry-panel" className="enquiry-panel" aria-hidden={!open}>
        <div className="enquiry-panel-inner">
          <EnquiryForm prefill={prefill} />
        </div>
      </div>
    </div>
  );
}
