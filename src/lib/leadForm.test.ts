/**
 * Unit tests for the pure form logic. Run with `npm test` (node:test via tsx).
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import {
  buildApplicationMessage, buildEnquiryMessage, buildIssueMessage, buildMailtoUrl, buildWhatsAppUrl,
  isValidWhatsAppNumber, validateApplication, validateEnquiry, validateIssue,
  buildServiceEnquiryMessage, validateServiceEnquiry,
} from "./leadForm";

const enquiry = {
  name: "Alex Rivera", email: "alex@example.com", phone: "", service: "Services & ventures",
  message: "Looking for a static 3D product showcase with custom scroll animations.",
};

test("valid enquiry passes", () => {
  assert.deepEqual(validateEnquiry(enquiry), { valid: true, errors: {} });
});

test("enquiry needs an email or a phone", () => {
  const r = validateEnquiry({ ...enquiry, email: "", phone: "" });
  assert.equal(r.valid, false);
  assert.ok(r.errors.email && r.errors.phone);
});

test("enquiry rejects bad email, short name, unknown type, short message", () => {
  const r = validateEnquiry({ ...enquiry, name: "A", email: "nope", service: "Pizza", message: "short" });
  assert.equal(r.valid, false);
  assert.ok(r.errors.name && r.errors.email && r.errors.service && r.errors.message);
});

test("enquiry message follows the agreed format", () => {
  assert.equal(
    buildEnquiryMessage(enquiry),
    [
      "New Website Enquiry", "-------------------", "Full name: Alex Rivera", "Email: alex@example.com",
      "Enquiry type: Services & ventures",
      "Message: Looking for a static 3D product showcase with custom scroll animations.",
    ].join("\n"),
  );
});

const departments = ["Web Development", "App Development"];
const application = {
  name: "Anu Mary", email: "anu@example.com", phone: "9876501234", college: "St. Joseph's College",
  course: "MCA, 3rd semester", department: "Web Development", mode: "Hybrid", availability: "3 months from January",
  resumeUrl: "https://example.com/anu.pdf", message: "", consent: true,
};

test("valid application passes and builds its message", () => {
  assert.equal(validateApplication(application, departments).valid, true);
  const m = buildApplicationMessage(application);
  assert.match(m, /^Internship Application/);
  assert.match(m, /Preferred department: Web Development/);
  assert.doesNotMatch(m, /Message:/);
});

test("application needs consent, a known department and a full resume link", () => {
  const r = validateApplication({ ...application, consent: false, department: "Cooking", resumeUrl: "my cv", email: "x" }, departments);
  assert.equal(r.valid, false);
  assert.ok(r.errors.consent && r.errors.department && r.errors.resumeUrl && r.errors.email);
});

const booking = {
  name: "Ravi K", phone: "9876543210", email: "", service: "Graphic Design & Branding",
  requirements: "A logo and visiting card for my bakery.", budget: "", contactMethod: "WhatsApp",
};

test("service booking validates and builds its message", () => {
  assert.equal(validateServiceEnquiry(booking).valid, true);
  const m = buildServiceEnquiryMessage(booking);
  assert.match(m, /^Service Booking Enquiry/);
  assert.match(m, /Service: Graphic Design & Branding/);
  assert.doesNotMatch(m, /Budget range/);
});

test("service booking checks the chosen contact method has details", () => {
  const r = validateServiceEnquiry({ ...booking, contactMethod: "Email" });
  assert.equal(r.valid, false);
  assert.ok(r.errors.email);
  assert.equal(validateServiceEnquiry({ ...booking, requirements: "short" }).valid, false);
});

test("issue report validates and builds its message", () => {
  assert.equal(validateIssue({ name: "Ravi", mobile: "9876543210", issue: "Footer form did not respond." }).valid, true);
  assert.equal(validateIssue({ name: "R", mobile: "x", issue: "short" }).valid, false);
  assert.match(buildIssueMessage({ name: "Ravi", mobile: "9876543210", issue: "Footer form did not respond." }), /^Issue Report/);
});

test("WhatsApp URL encodes the message", () => {
  assert.equal(buildWhatsAppUrl("919876543210", "Hi & bye\nline 2"), "https://wa.me/919876543210?text=Hi%20%26%20bye%0Aline%202");
});

test("WhatsApp number must be 8 to 15 digits", () => {
  assert.equal(isValidWhatsAppNumber("919876543210"), true);
  assert.equal(isValidWhatsAppNumber("+91 98765"), false);
  assert.equal(isValidWhatsAppNumber(""), false);
});

test("mailto URL encodes subject and body", () => {
  assert.equal(
    buildMailtoUrl("info@amdggroup.in", "Enquiry from A & B", "Line 1\nLine 2"),
    "mailto:info@amdggroup.in?subject=Enquiry%20from%20A%20%26%20B&body=Line%201%0ALine%202",
  );
});
