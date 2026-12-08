/**
 * Sends a filled form either on WhatsApp (wa.me, new tab) or by email (mailto: to
 * company.email, opens the visitor's mail app with subject and body filled in).
 * Each form has two submit buttons; the one pressed carries data-via="email" or not.
 */
import type { FormEvent } from "react";
import { WHATSAPP_CONFIGURED, WHATSAPP_NUMBER } from "@/config";
import { company } from "@/data/site";
import { buildMailtoUrl, buildWhatsAppUrl } from "@/lib/leadForm";

export type Via = "whatsapp" | "email";

/** True when the hidden spam-trap field (Honeypot) was filled in: a bot, not a person. */
export function isSpam(e: FormEvent<HTMLFormElement>): boolean {
  const trap = e.currentTarget.elements.namedItem("website_url") as HTMLInputElement | null;
  return Boolean(trap?.value);
}

/** Which submit button was pressed. */
export function viaOf(e: FormEvent<HTMLFormElement>): Via {
  const btn = (e.nativeEvent as SubmitEvent).submitter as HTMLElement | null;
  return btn?.dataset.via === "email" ? "email" : "whatsapp";
}

/** Opens WhatsApp or the mail app; returns the status note to show. */
export function sendLead(via: Via, subject: string, message: string, what: string): string {
  if (via === "email") {
    window.location.href = buildMailtoUrl(company.email, subject, message);
    return `Opening your email app with your ${what} to ${company.email}...`;
  }
  if (!WHATSAPP_CONFIGURED) {
    window.location.href = buildMailtoUrl(company.email, subject, message);
    return `Opening your email app with your ${what}...`;
  }
  window.open(buildWhatsAppUrl(WHATSAPP_NUMBER, message), "_blank", "noopener,noreferrer");
  return `Opening WhatsApp with your ${what}...`;
}
