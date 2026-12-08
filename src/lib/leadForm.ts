/**
 * Pure form logic for every AMDG form: enquiry, internship application, and issue report.
 * Validation, structured message text, and wa.me URL builder. No DOM or React imports,
 * so it is unit-tested directly in src/lib/leadForm.test.ts.
 */

export const ENQUIRY_TYPES = ["General enquiry", "Services & ventures", "Internship", "Partnership"] as const;
export type Service = (typeof ENQUIRY_TYPES)[number];

export interface EnquiryInput {
  name: string;
  email: string;
  phone: string;
  service: string;
  message: string;
}

export interface ApplicationInput {
  name: string;
  address: string;
  mobile: string;
  email: string;
  qualification: string;
  dateOfBirth: string;
  district: string;
  skills: string;
}

export interface IssueInput {
  name: string;
  mobile: string;
  issue: string;
}

export type Errors = Record<string, string>;
export interface ValidationResult { valid: boolean; errors: Errors }

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_RE = /^\+?[\d\s()-]{7,20}$/;
const WA_NUMBER_RE = /^\d{8,15}$/;
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

export function isValidWhatsAppNumber(value: string): boolean {
  return WA_NUMBER_RE.test(value);
}

function result(errors: Errors): ValidationResult {
  return { valid: Object.keys(errors).length === 0, errors };
}

export function validateEnquiry(input: EnquiryInput): ValidationResult {
  const e: Errors = {};
  const name = input.name.trim();
  const email = input.email.trim();
  const phone = input.phone.trim();
  const message = input.message.trim();
  if (name.length < 2 || name.length > 100) e.name = "Please enter your name (2 to 100 characters).";
  if (!email && !phone) {
    e.email = "Enter an email or a phone number so we can reply.";
    e.phone = "Enter an email or a phone number so we can reply.";
  } else {
    if (email && (!EMAIL_RE.test(email) || email.length > 254)) e.email = "Please enter a valid email address.";
    if (phone && !PHONE_RE.test(phone)) e.phone = "Please enter a valid phone number.";
  }
  if (!ENQUIRY_TYPES.includes(input.service as Service)) e.service = "Please choose an enquiry type.";
  if (message.length < 10 || message.length > 1000) e.message = "Describe your enquiry in 10 to 1000 characters.";
  return result(e);
}

export function validateApplication(input: ApplicationInput): ValidationResult {
  const e: Errors = {};
  if (input.name.trim().length < 2) e.name = "Please enter your name.";
  if (input.address.trim().length < 5) e.address = "Please enter your address.";
  if (!PHONE_RE.test(input.mobile.trim())) e.mobile = "Please enter a valid mobile number.";
  if (!EMAIL_RE.test(input.email.trim())) e.email = "Please enter a valid email address.";
  if (input.qualification.trim().length < 2) e.qualification = "Please enter your qualification.";
  if (!DATE_RE.test(input.dateOfBirth.trim())) e.dateOfBirth = "Please enter your date of birth.";
  if (input.district.trim().length < 2) e.district = "Please enter your district.";
  if (input.skills.trim().length < 2 || input.skills.trim().length > 1000) e.skills = "List the skills you have (up to 1000 characters).";
  return result(e);
}

export function validateIssue(input: IssueInput): ValidationResult {
  const e: Errors = {};
  if (input.name.trim().length < 2) e.name = "Please enter your name.";
  if (!PHONE_RE.test(input.mobile.trim())) e.mobile = "Please enter a valid mobile number.";
  if (input.issue.trim().length < 10 || input.issue.trim().length > 1000) e.issue = "Describe the issue in 10 to 1000 characters.";
  return result(e);
}

/** Structured text, in the format the skill specifies for enquiries. */
export function buildEnquiryMessage(input: EnquiryInput): string {
  const lines = ["New Website Enquiry", "-------------------", `Full name: ${input.name.trim()}`];
  if (input.email.trim()) lines.push(`Email: ${input.email.trim()}`);
  if (input.phone.trim()) lines.push(`Phone: ${input.phone.trim()}`);
  lines.push(`Enquiry type: ${input.service}`, `Message: ${input.message.trim()}`);
  return lines.join("\n");
}

export function buildApplicationMessage(input: ApplicationInput): string {
  return [
    "Internship Application",
    "----------------------",
    `Name: ${input.name.trim()}`,
    `Address: ${input.address.trim()}`,
    `Mobile: ${input.mobile.trim()}`,
    `Email: ${input.email.trim()}`,
    `Qualification: ${input.qualification.trim()}`,
    `Date of birth: ${input.dateOfBirth.trim()}`,
    `District: ${input.district.trim()}`,
    `Skills: ${input.skills.trim()}`,
  ].join("\n");
}

export function buildIssueMessage(input: IssueInput): string {
  return ["Issue Report", "------------", `Name: ${input.name.trim()}`, `Mobile: ${input.mobile.trim()}`, `Issue: ${input.issue.trim()}`].join("\n");
}

/** mailto: link with subject and body filled in (encoded with encodeURIComponent). */
export function buildMailtoUrl(email: string, subject: string, body: string): string {
  return `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

/** Click-to-Chat URL. The message is URL-encoded with encodeURIComponent. */
export function buildWhatsAppUrl(number: string, message: string): string {
  return `https://wa.me/${number}?text=${encodeURIComponent(message)}`;
}
