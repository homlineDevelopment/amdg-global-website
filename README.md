# AMDG Group Website

Static 3D motion website for AMDG Group, built with Vite, React, TypeScript, and Three.js, following the `threejs-liquid-lead-site` skill.

## Setup

```bash
npm install
cp .env.example .env     # set VITE_WHATSAPP_NUMBER: digits only, with country code (e.g. 919876543210)
npm run dev              # http://localhost:5173
npm test                 # form logic tests (9)
npm run build            # static output in dist/ for Netlify, Vercel, Cloudflare Pages, or GitHub Pages
```

Without `VITE_WHATSAPP_NUMBER`, every form button is disabled and a notice shows on the page.

## What is on the page

Hero (about), Story with timeline, Mission/Vision/Values, Why AMDG Group, Services & Ventures (flashcards for AMDG Media, AMDG Tech, and HOMline DiGi Connect), Founder, Objectives, Code of Ethics, Internships (cards and a "Join Our Team" application form), Team (empty until profiles are supplied), a call-to-action band, Contact (enquiry form), footer with the "Report an Issue" form, and a dismissible pop-up.

Every form sends a structured message to WhatsApp through a Click-to-Chat link. The message is URL-encoded and opened in a new tab.

## Structure

- `src/data/site.ts`: all AMDG text, ventures, internships, founder, pop-up. Edit content here.
- `src/lib/leadForm.ts`: validation, message formats, and wa.me URL builder (pure, tested in `leadForm.test.ts`).
- `src/three/riverScene.ts`, `shaders.ts`: liquid river (Three.js, GLSL).
- `src/motion/scrollSpring.ts`: damped spring that drives the river and card bounce from scroll.
- `src/components/sections.tsx`: content sections. `VentureCard.tsx`: flashcard with tilt and flip. `forms/`: enquiry, application, and issue forms.
- `src/styles.css`: black base, AMDG orange (`#FAA41A`) and gray (`#A6A8AB`) from the logo, glass system.

## Before launch: confirm with the client

1. **WhatsApp number** in `.env`.
2. **Phone number** in `src/data/site.ts` (`company.phone`). Email and address are set to the brief's values.
3. **Ventures**: proof-of-work ratings stay "Proof pending" until real, verified reviews exist. Set `rating` and `verified: true` only for those.
4. **Internships**: roles are sample entries marked "TODO". Confirm titles, durations, and work modes.
5. **Team and founder photo**: add team members to `src/data/site.ts` and a photo path for the founder.
6. **Social links** and the **HOMline** and **media** URLs: the brief's social links are placeholders and are not shown.

## Differences from the brief

- **No stored applications or admin dashboard.** The skill is a static site with no backend. Applications and issue reports reach the team through WhatsApp rather than being stored in a database. Storing them and building the admin dashboard needs a backend, which I can add next.
- **Orange and black, not maroon.** The brief's maroon colour was replaced with the logo's orange and black, as you asked.
- **Pop-up** is dismissible and stays closed for the rest of the session, so it never blocks the forms.

## Accessibility and performance

- Light text on dark glass panels for contrast. Labels and errors are linked to inputs.
- Reduced motion turns off the river bounce, the particle drift, the tilt, the flip transition, and the section fades.
- Tilt is mouse only. Pixel ratio is capped at 2. The render loop pauses when the tab is hidden.
- Native scrolling is never hijacked; the spring only reads `window.scrollY`.
