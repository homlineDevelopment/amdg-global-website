/**
 * Pure form logic for every AMDG form: enquiry, service booking, internship application,
 * and issue report.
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

/** Internship application, with the fields from the AMDG MEDIA website format. */
export interface ApplicationInput {
  name: string;
  email: string;
  phone: string;
  college: string;
  /** Course and year/semester, e.g. "BCA, 3rd year". */
  course: string;
  department: string;
  mode: string;
  availability: string;
  /** Resume or portfolio link (optional). */
  resumeUrl: string;
  message: string;
  consent: boolean;
}

export const INTERNSHIP_MODES = ["Remote", "On-site", "Hybrid", "No preference"] as const;
export const CONTACT_METHODS = ["WhatsApp", "Phone call", "Email"] as const;
export const BUDGET_RANGES = ["Not sure yet", "Under ₹10,000", "₹10,000 to ₹25,000", "₹25,000 to ₹50,000", "₹50,000 to ₹1,00,000", "Above ₹1,00,000"] as const;

/** "Book This Service" enquiry for one service. */
export interface ServiceEnquiryInput {
  name: string;
  phone: string;
  email: string;
  service: string;
  requirements: string;
  budget: string;
  contactMethod: string;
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
const URL_RE = /^https?:\/\/\S+\.\S+$/i;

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

export function validateApplication(input: ApplicationInput, departments: readonly string[]): ValidationResult {
  const e: Errors = {};
  const resume = input.resumeUrl.trim();
  if (input.name.trim().length < 2 || input.name.trim().length > 100) e.name = "Please enter your full name.";
  if (!EMAIL_RE.test(input.email.trim())) e.email = "Please enter a valid email address.";
  if (!PHONE_RE.test(input.phone.trim())) e.phone = "Please enter a valid phone number.";
  if (input.college.trim().length < 2) e.college = "Please enter your college or institution.";
  if (input.course.trim().length < 2) e.course = "Please enter your course and year or semester.";
  if (!departments.includes(input.department)) e.department = "Please choose a department.";
  if (!(INTERNSHIP_MODES as readonly string[]).includes(input.mode)) e.mode = "Please choose a preferred mode.";
  if (input.availability.trim().length < 2) e.availability = "Tell us how long, or when, you are available.";
  if (resume && !URL_RE.test(resume)) e.resumeUrl = "Please enter a full link starting with https://";
  if (input.message.trim().length > 1000) e.message = "Keep your message under 1000 characters.";
  if (!input.consent) e.consent = "Please accept the application terms to continue.";
  return result(e);
}

export function validateServiceEnquiry(input: ServiceEnquiryInput): ValidationResult {
  const e: Errors = {};
  const email = input.email.trim();
  const phone = input.phone.trim();
  if (input.name.trim().length < 2 || input.name.trim().length > 100) e.name = "Please enter your name (2 to 100 characters).";
  if (!email && !phone) {
    e.phone = "Enter a phone number or an email so we can reply.";
    e.email = "Enter a phone number or an email so we can reply.";
  } else {
    if (phone && !PHONE_RE.test(phone)) e.phone = "Please enter a valid phone number.";
    if (email && !EMAIL_RE.test(email)) e.email = "Please enter a valid email address.";
  }
  if (input.service.trim().length < 2) e.service = "Please choose a service.";
  const req = input.requirements.trim();
  if (req.length < 10 || req.length > 1500) e.requirements = "Describe your project in 10 to 1500 characters.";
  if (!(CONTACT_METHODS as readonly string[]).includes(input.contactMethod)) e.contactMethod = "Please choose how we should contact you.";
  else if (input.contactMethod === "Email" && !email) e.email = "Add your email, or choose another contact method.";
  else if (input.contactMethod !== "Email" && !phone) e.phone = "Add your phone number, or choose email.";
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
  const lines = [
    "Internship Application",
    "----------------------",
    `Full name: ${input.name.trim()}`,
    `Email: ${input.email.trim()}`,
    `Phone: ${input.phone.trim()}`,
    `College/institution: ${input.college.trim()}`,
    `Course and year/semester: ${input.course.trim()}`,
    `Preferred department: ${input.department}`,
    `Preferred mode: ${input.mode}`,
    `Duration/availability: ${input.availability.trim()}`,
  ];
  if (input.resumeUrl.trim()) lines.push(`Resume/portfolio: ${input.resumeUrl.trim()}`);
  if (input.message.trim()) lines.push(`Message: ${input.message.trim()}`);
  lines.push("Consent: accepted the application terms");
  return lines.join("\n");
}

export function buildServiceEnquiryMessage(input: ServiceEnquiryInput): string {
  const lines = ["Service Booking Enquiry", "-----------------------", `Name: ${input.name.trim()}`];
  if (input.phone.trim()) lines.push(`Phone: ${input.phone.trim()}`);
  if (input.email.trim()) lines.push(`Email: ${input.email.trim()}`);
  lines.push(`Service: ${input.service}`, `Requirements: ${input.requirements.trim()}`);
  if (input.budget) lines.push(`Budget range: ${input.budget}`);
  lines.push(`Preferred contact: ${input.contactMethod}`);
  return lines.join("\n");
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
