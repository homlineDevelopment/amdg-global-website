/**
 * Runtime configuration from Vite env variables, read at build time.
 * VITE_WHATSAPP_NUMBER: digits only, with country code. Set in .env (see .env.example).
 * Used by every form through "@/lib/leadForm" and the components in src/components/forms.
 */
import { isValidWhatsAppNumber } from "@/lib/leadForm";

const raw = (import.meta.env.VITE_WHATSAPP_NUMBER ?? "") as string;

// Strip any "+", spaces, or dashes so the value is digits only.
export const WHATSAPP_NUMBER = raw.replace(/\D/g, "");
export const WHATSAPP_CONFIGURED = isValidWhatsAppNumber(WHATSAPP_NUMBER);
