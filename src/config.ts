/**
 * Runtime configuration from Vite env variables, read at build time.
 * VITE_WHATSAPP_NUMBER: digits only, with country code. Optional: when it is not set
 * (or set empty, as on Vercel and in the Actions build), AMDG's own number is used.
 * Used by every form through "@/lib/leadForm" and the components in src/components/forms.
 */
import { isValidWhatsAppNumber } from "@/lib/leadForm";

/** AMDG Group's WhatsApp number (+91 85905 27277): receives every form on the site. */
export const DEFAULT_WHATSAPP_NUMBER = "918590527277";

const raw = ((import.meta.env.VITE_WHATSAPP_NUMBER as string | undefined) || DEFAULT_WHATSAPP_NUMBER).trim();

// Strip any "+", spaces, or dashes so the value is digits only.
export const WHATSAPP_NUMBER = raw.replace(/\D/g, "");
export const WHATSAPP_CONFIGURED = isValidWhatsAppNumber(WHATSAPP_NUMBER);
