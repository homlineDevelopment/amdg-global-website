/**
 * AMDG Group site content, from the website brief and the division notes.
 * Single source of text for every section. Imported by the components in src/components.
 * Placeholders are marked "TODO" and must be confirmed with the client before launch.
 */
import { ENQUIRY_TYPES, type Service } from "@/lib/leadForm";

/** Path to a file in /public that works under any deploy base (e.g. GitHub Pages sub-path). */
const asset = (path: string) => `${import.meta.env.BASE_URL}${path}`;

export const company = {
  name: "AMDG Group",
  formerName: "IJ Group",
  founded: "April 13, 2013",
  email: "amdg.hub@gmail.com", // every "Send by email" button sends here (sendLead)
  phone: "+91 85905 27277", // also the WhatsApp number that receives the forms (src/config.ts)
  address: "Kozhikode, Kerala, India",
  logo: asset("logo-amdg.avif"), // transparent, trimmed, 560px AVIF (~18 KB)
};

/** AMDG MEDIA Centre: contact details from the AMDG MEDIA website format (Dec 2026). */
export const mediaCentre = {
  name: "AMDG MEDIA",
  tagline: "Creating Creativity",
  division: "A Division of AMDG Group",
  addressLines: ["AMDG MEDIA Centre", "Pazhumattathil Buildings", "Head Office: Kozhikode, Kerala, India"],
  phones: ["+91 62822 68453", "+91 85905 27277"],
  email: "amdg.hub@gmail.com",
  website: "https://www.amdgmedia.co.in",
  mapUrl: "https://www.google.com/maps/search/?api=1&query=Pazhumattathil+Buildings+Kozhikode+Kerala",
};

/** Sister brands, shown in the strip above the header and in the footer. */
export const ecosystem = [
  { label: "AMDG Technologies", href: "#/tech" },
  { label: "AMDG Group", href: "#/" },
  { label: "HOMline DiGi Connect", href: "#/homline" },
];

/** Main navigation. "#/..." opens a page; "#founder" opens the founder overlay. */
export const nav = [
  { label: "Home", href: "#/" },
  { label: "About Us", href: "#about" },
  { label: "Divisions", href: "#ventures" },
  { label: "Our Work", href: "#work" },
  { label: "Internship", href: "#internships" },
  { label: "Contact", href: "#/contact" },
];

export const hero = {
  eyebrow: "About AMDG Group",
  headline: "Ideas That Inspire. Innovation That Creates Impact.",
  intro: "Design, media, web and app solutions from AMDG Media and AMDG Technologies, with internships for the next generation of creators.",
  aboutPreview: "Since 2013 AMDG Group has grown from a small initiative into a family of creative, technology and community ventures.",
  body: "AMDG Group is a growing organisation dedicated to fostering innovation, encouraging creativity, and delivering meaningful solutions. Since 2013, our journey has been shaped by a commitment to excellence, collaboration, and creating opportunities for individuals, businesses, and communities.",
};

export const story = {
  headline: "A Journey of Ideas, Growth, and Opportunities",
  paragraphs: [
    "AMDG Group began on April 13, 2013, with a simple idea and a vision to create something meaningful. Initially it was named as IJ Group. For expansion purposes it was restructured.",
    "What started as a small initiative gradually evolved into a wider journey of entrepreneurship, creativity, and digital innovation. Through continuous learning and new opportunities, AMDG Group has expanded its activities into digital media, technology, online services, and community-focused initiatives.",
    "Today, AMDG Group continues to build on its foundation, developing new ventures and creating opportunities for the next generation.",
  ],
  timeline: [
    { year: "2013", event: "AMDG Group began on April 13 as IJ Group." },
    { year: "Restructure", event: "Restructured as AMDG Group to support expansion." },
    { year: "Today", event: "Growing across media, technology, and online services." },
  ],
};

export const mission = {
  mission: "To empower creativity, foster innovation, and deliver transformative solutions that drive meaningful progress. We are committed to building lasting partnerships, embracing challenges as opportunities, and creating value for our clients, communities, and stakeholders.",
  vision: "To inspire and empower individuals and organisations to reach their fullest potential by turning challenges into opportunities and creativity into success.",
  values: [
    { title: "Integrity", description: "Upholding honesty, fairness, and accountability." },
    { title: "Innovation", description: "Pioneering creative solutions to complex problems." },
    { title: "Collaboration", description: "Working together to create lasting value." },
    { title: "Excellence", description: "Maintaining quality and professionalism." },
    { title: "Social Responsibility", description: "Creating positive impact through our work." },
  ],
};

export const whyUs = {
  headline: "More Than a Group. A Commitment to Progress.",
  intro: "AMDG Group is built on the belief that every idea has the potential to create meaningful change.",
  points: [
    "Creative thinking and innovative solutions.",
    "A commitment to quality and professional service.",
    "Strong partnerships built on trust and collaboration.",
    "Opportunities for learning, development, and leadership.",
    "A focus on social responsibility and sustainable growth.",
  ],
};

export interface Venture {
  id: string;
  title: string;
  category: "Media" | "Tech" | "Marketing" | "Platform";
  /** Optional banner picture across the top of the card. */
  image?: string;
  summary: string;
  details: string[];
  tags: string[];
  /** Line under the category, e.g. "Creative Media & Digital Services". */
  subtitle?: string;
  /** Front button text (default "View details"). */
  exploreLabel?: string;
  url?: string;
  /** Opens this division's portfolio page (#/media or #/tech). */
  portfolio?: "media" | "tech";
  service: Service;
  rating: number | null;
  verified: boolean;
}

// Ventures show as flashcards. Ratings stay empty until real, verified client reviews exist.
export const ventures: Venture[] = [
  {
    id: "amdg-media",
    title: "AMDG MEDIA",
    category: "Media",
    subtitle: "Creative Media & Digital Services",
    summary: "AMDG MEDIA provides creative, communication and digital services to help businesses and individuals build their identity and reach their audience.",
    details: [
      "Brand Identity & Logo Design", "Graphic Design & Creative Content", "Website Design & Development", "Social Media Management", "Digital Marketing",
      "Photography & Videography", "Printing & Event Branding", "Corporate Profiles & Presentation Design", "Content Creation", "Business Documentation Assistance",
    ],
    tags: [],
    url: "https://www.media.amdggroup.in",
    portfolio: "media",
    service: "Services & ventures",
    rating: null,
    verified: false,
  },
  {
    id: "amdg-tech",
    title: "AMDG Technologies",
    category: "Tech",
    subtitle: "IT Development & Technology Solutions",
    summary: "AMDG Technologies focuses on developing digital products and technology solutions that help organizations improve their operations, connect with users and bring ideas to life.",
    details: [
      "Website & Web Application Development", "Mobile Application Development", "Custom Software Development", "Business Portals & Management Systems",
      "E-commerce Solutions", "Database & Backend Development", "API Integration", "Automation & Digital Workflows", "Software Maintenance & Technical Support",
    ],
    tags: [],
    portfolio: "tech",
    service: "Services & ventures",
    rating: null,
    verified: false,
  },
  {
    id: "digital-marketing",
    title: "Digital Marketing",
    category: "Marketing",
    subtitle: "Your Growth Partner in the Digital World",
    image: asset("works/marketing/digital-marketing.jpg"),
    summary: "We are the best service in digital marketing: we help your business get found, followed and chosen online.",
    details: [
      "Social Media Marketing: content, posting plans and page management for Instagram, Facebook and more",
      "Website Development: fast, mobile-friendly websites that turn visitors into enquiries",
      "Google Ads: search and display campaigns set up, tracked and improved for results",
      "Branding: logo, colours and a consistent look across every channel",
      "SEO: on-page fixes, keywords and local listings so customers find you on Google",
    ],
    tags: ["Social Media", "Google Ads", "SEO", "Branding"],
    service: "Services & ventures",
    rating: null,
    verified: false,
  },
  {
    id: "homline",
    title: "HOMline DiGi Connect",
    category: "Platform",
    summary: "A digital service and inclusion platform.",
    details: ["Accessible online assistance", "Digital services", "Community-focused opportunities"],
    tags: ["Digital services", "Inclusion"],
    url: "https://www.homline.in",
    service: "Services & ventures",
    rating: null,
    verified: false,
  },
];

/** Home page Digital Marketing section: one card per service (short line outside, full detail inside). */
export interface MarketingService { id: string; title: string; glyph: string; short: string; points: string[] }
export const marketingServices: MarketingService[] = [
  { id: "social", title: "Social Media Marketing", glyph: "♥", short: "Grow a loyal following on Instagram, Facebook and more.",
    points: ["Monthly content calendar and post designs", "Reels, stories and captions written for your brand", "Page setup, management and community replies", "Monthly report on reach, followers and enquiries"] },
  { id: "web", title: "Website Development", glyph: "</>", short: "Fast, mobile-friendly websites that bring in enquiries.",
    points: ["Responsive design for phones, tablets and desktops", "WhatsApp, call and enquiry buttons built in", "Speed, security and Google-ready structure", "Hosting, domain and updates handled for you"] },
  { id: "ads", title: "Google Ads", glyph: "AD", short: "Search and display campaigns that reach ready-to-buy customers.",
    points: ["Keyword research and campaign setup", "Ad copy and banners that get clicks", "Conversion tracking for calls and enquiries", "Weekly tuning of bids and budget"] },
  { id: "branding", title: "Branding", glyph: "✦", short: "A look and voice people remember across every channel.",
    points: ["Logo, colours and typography", "Brand guide for consistent use", "Social media templates and profile kits", "Print-ready business cards and stationery"] },
  { id: "seo", title: "SEO", glyph: "SEO", short: "Get found on Google when customers search for what you offer.",
    points: ["Website audit and on-page fixes", "Keyword plan for your services and area", "Google Business Profile and local listings", "Monthly ranking and traffic report"] },
];

export interface Work {
  id: string;
  title: string;
  /** Short label above the title, e.g. "Website" or "For a college". */
  label: string;
  summary: string;
  details?: string[];
  tags: string[];
  /** Thumbnail tint (any CSS color); used when there is no image. */
  accent: string;
  /** Screenshot path under /public. */
  image?: string;
  liveUrl?: string;
  githubUrl?: string;
  /** True for placeholder work; shows a "Sample" badge. */
  sample: boolean;
}

// SAMPLE work. Replace with real AMDG Media projects (and set sample: false) when available.
export const mediaWorks: Work[] = [
  { id: "m-brand", title: "Brand Identity Refresh", label: "", summary: "A new logo, colour system, and brand guide for a growing local business.", details: ["Logo and wordmark", "Colour and type system", "Brand guidelines"], tags: ["Branding", "Design"], accent: "#eb5e28", sample: true },
  { id: "m-illus", title: "Illustration Series", label: "", summary: "Hand-drawn illustrations for a seasonal campaign.", details: ["Concept sketches", "Digital painting", "Print-ready files"], tags: ["Art", "Illustration"], accent: "#e85d75", sample: true },
  { id: "m-video", title: "Promo Video", label: "", summary: "A short promotional video with motion graphics for social media.", details: ["Script and storyboard", "Editing and colour", "Motion graphics"], tags: ["Video", "Motion"], accent: "#7b6cf6", sample: true },
  { id: "m-social", title: "Social Media Campaign", label: "", summary: "A month-long content plan and graphics for a product launch.", details: ["Content calendar", "Post and story graphics", "Performance report"], tags: ["Marketing", "Social"], accent: "#2bb3a3", sample: true },
];

// AMDG Tech work (from the portfolio at https://sijomonps.github.io/, Works section):
// only these three are shown. Screenshots are in public/works/tech/.
export const techWorks: Work[] = [
  { id: "pope-john-paul", title: "Pope John Paul II Institute", label: "", summary: "A modern institutional website built to showcase academic programmes, counselling services and institutional information.", tags: ["Next.js", "Tailwind CSS"], accent: "#3b82f6", image: asset("works/tech/pope-john-paul-institute-shot.webp"), liveUrl: "https://www.popejohnpaulinstitute.com/", sample: false },
  { id: "gsrt-kerala", title: "GSRT Kerala", label: "", summary: "A website developed for a non-profit organization.", tags: ["Next.js", "Tailwind CSS", "Google Drive API"], accent: "#f6a47e", image: asset("works/tech/gsrt-kerala-shot.webp"), liveUrl: "https://www.gsrtckerala.org/", sample: false },
  { id: "zelenz", title: "Zelenz", label: "", summary: "Modern corporate business website engineered with responsive architecture and clean interface design for a client.", tags: ["Next.js", "Tailwind CSS"], accent: "#eb5e28", image: asset("works/tech/zelenz-shot.webp"), liveUrl: "https://www.zelenz.in/", sample: false },
];

export const founder = {
  name: "Ajin Shibu",
  designation: "Founder & Chairman",
  message: [
    "Welcome to AMDG Group, where creativity meets purpose and innovation drives progress.",
    "Our journey is built on trust, collaboration, and a commitment to innovation. Together, we strive to transform challenges into opportunities, empower creativity, and craft solutions that shape a brighter future.",
  ],
  // Leave empty to show initials. Add the founder's photo path here when available.
  imagePath: "",
};

export const objectives = [
  { title: "Foster Innovation", description: "Encourage creative thinking and new solutions." },
  { title: "Deliver Excellence", description: "Maintain quality, professionalism, and efficiency." },
  { title: "Build Strong Partnerships", description: "Develop lasting relationships with clients and communities." },
  { title: "Empower Growth", description: "Support learning, development, and leadership." },
  { title: "Create Impact", description: "Make a positive difference in the industries and communities we serve." },
];

export const ethics = {
  headline: "Building Trust Through Responsible Business",
  intro: "AMDG Group upholds integrity, professionalism, and social responsibility in every endeavour. Our code of ethics guides how we work, how we treat others, and how we create value.",
  principles: [
    "Integrity & Transparency",
    "Commitment to Excellence",
    "Respect & Inclusivity",
    "Social Responsibility",
    "Confidentiality & Trust",
    "Sustainability & Ethical Practices",
  ],
};

export const internshipsIntro = {
  headline: "Learn. Create. Grow With AMDG Group.",
  body: "Join a growing organisation where students and emerging professionals can develop practical skills, contribute to real projects, and explore their potential.",
};

export const ctaBand = {
  headline: "Have a project in mind? Let's discuss it.",
  button: "Start an Enquiry",
};

export const enquiryTypes: readonly Service[] = ENQUIRY_TYPES;

/**
 * Post pages (#/media, #/tech): only a grid of posts that fills the screen, plus a
 * post viewer. `action` is the viewer's main button.
 */
export type PortfolioId = "media" | "tech";
export interface Portfolio {
  id: PortfolioId;
  handle: string;
  name: string;
  posts: Work[];
  action: "enquire" | "apply";
}

export const portfolios: Record<PortfolioId, Portfolio> = {
  media: { id: "media", handle: "amdg.media", name: "AMDG Media", posts: mediaWorks, action: "enquire" },
  tech: { id: "tech", handle: "amdg.tech", name: "AMDG Tech", posts: techWorks, action: "enquire" },
};

/* ---------------------------------------------------------------------------
 * AMDG MEDIA website format (Dec 2026): services, internship programmes, HOMline,
 * FAQs and policies. Prices are "Request a Quote" until AMDG confirms them; timelines
 * are typical ranges, confirmed in each quote.
 * ------------------------------------------------------------------------- */

export interface Faq { q: string; a: string }

export interface ServiceItem {
  id: string;
  title: string;
  category: "Design" | "Media" | "Marketing" | "Technology";
  /** Which division delivers it. */
  division: "AMDG Media" | "AMDG Technologies";
  short: string;
  description: string[];
  /** Banner tint (no image yet). */
  accent: string;
  /** Large glyph on the banner. */
  glyph: string;
  inclusions: string[];
  deliverables: string[];
  timeline: string;
  /** Starting price once confirmed; null shows "Request a Quote". */
  price: string | null;
  faqs: Faq[];
  featured: boolean;
}

export const services: ServiceItem[] = [
  {
    id: "graphic-design-branding",
    title: "Graphic Design & Branding",
    category: "Design",
    division: "AMDG Media",
    short: "Logos, brand identity and print-ready graphics that make your business easy to recognise.",
    description: [
      "We shape how your business looks and feels: from a first logo to a complete identity with colours, type and templates your team can keep using.",
      "Every project starts with a short discussion about your audience and goals, then moves through concepts and revisions until the design is right.",
    ],
    accent: "#eb5e28",
    glyph: "Aa",
    inclusions: ["Discovery call about your brand", "Logo concepts and revisions", "Colour palette and typography", "Business cards, letterheads and social templates"],
    deliverables: ["Logo files (PNG, SVG, PDF)", "Brand guide (PDF)", "Editable templates"],
    timeline: "Usually 1 to 3 weeks",
    price: null,
    faqs: [
      { q: "How many logo concepts will I see?", a: "The number of concepts and revision rounds is agreed in your quotation before work starts." },
      { q: "Will I own the final logo?", a: "Yes. Once the project is complete and paid, the final files are yours to use." },
    ],
    featured: true,
  },
  {
    id: "art-illustration",
    title: "Art & Illustration",
    category: "Design",
    division: "AMDG Media",
    short: "Hand-drawn and digital illustrations for campaigns, books, packaging and walls.",
    description: [
      "Original artwork made for your story: characters, scenes, posters, packaging art and murals.",
      "You see sketches first, so the direction is agreed before the detailed work begins.",
    ],
    accent: "#e85d75",
    glyph: "✎",
    inclusions: ["Concept sketches", "Final digital or hand-drawn artwork", "Colour and detailing", "Print or web preparation"],
    deliverables: ["High-resolution artwork files", "Web-ready versions", "Print-ready files on request"],
    timeline: "Usually 1 to 4 weeks, depending on the number of pieces",
    price: null,
    faqs: [{ q: "Can you match an existing style?", a: "Share references with your enquiry and we will tell you honestly whether it is a good fit." }],
    featured: false,
  },
  {
    id: "media-production",
    title: "Media & Video Production",
    category: "Media",
    division: "AMDG Media",
    short: "Promo videos, reels, motion graphics and photo shoots for brands and events.",
    description: [
      "From script to final cut: short promotional videos, social reels, event coverage and motion graphics.",
      "We plan each shoot with you, then handle editing, colour and sound so the result is ready to publish.",
    ],
    accent: "#7b6cf6",
    glyph: "▶",
    inclusions: ["Script and storyboard", "Shooting (where needed)", "Editing, colour and sound", "Motion graphics and captions"],
    deliverables: ["Final video in the formats you need", "Short cut-downs for social media", "Thumbnail or cover image"],
    timeline: "Usually 1 to 3 weeks after the shoot",
    price: null,
    faqs: [{ q: "Do you travel for shoots?", a: "Shoots outside Kozhikode are possible; travel is included in the quotation when needed." }],
    featured: true,
  },
  {
    id: "digital-marketing",
    title: "Digital Marketing",
    category: "Marketing",
    division: "AMDG Media",
    short: "Social media content, campaigns and simple reports that help you reach the right people.",
    description: [
      "We plan, design and post content for your social channels and run campaigns around launches and events.",
      "Monthly reports show what worked, so each month's plan gets better.",
    ],
    accent: "#2bb3a3",
    glyph: "↗",
    inclusions: ["Content calendar", "Post and story graphics", "Captions and hashtags", "Campaign setup and monitoring"],
    deliverables: ["Monthly content plan", "Designed posts", "Performance report"],
    timeline: "Monthly plans; first content within 1 to 2 weeks",
    price: null,
    faqs: [{ q: "Do you manage ad budgets?", a: "Ad spend is paid to the platform directly; our fee for planning and managing it is quoted separately." }],
    featured: false,
  },
  {
    id: "web-development",
    title: "Website Design & Development",
    category: "Technology",
    division: "AMDG Technologies",
    short: "Fast, responsive websites for businesses, institutions and non-profits.",
    description: [
      "Modern websites that work on every phone, tablet and computer, built for an institute, a non-profit and businesses so far.",
      "We design, build, launch and support your site, and can add forms, galleries and content you can update.",
    ],
    accent: "#3b82f6",
    glyph: "</>",
    inclusions: ["Design and page structure", "Responsive build", "Contact and enquiry forms", "Launch, domain and hosting help"],
    deliverables: ["Live website", "Source files", "Short handover guide"],
    timeline: "Usually 2 to 6 weeks",
    price: null,
    faqs: [
      { q: "Can I update the website myself?", a: "Yes, if you need to. Tell us in your enquiry and we will plan an editable setup." },
      { q: "Do you provide hosting?", a: "We help you choose and set up hosting and a domain; any third-party costs are listed in the quote." },
    ],
    featured: true,
  },
  {
    id: "app-development",
    title: "App Development",
    category: "Technology",
    division: "AMDG Technologies",
    short: "Mobile and cross-platform apps, from first prototype to store release.",
    description: [
      "We turn an idea into a working app: screens, features, testing and release on Android and iOS where needed.",
      "Small first versions help you test the idea quickly before growing it.",
    ],
    accent: "#f6a47e",
    glyph: "▢",
    inclusions: ["Requirement discussion", "Screen design and prototype", "App build and testing", "Store release support"],
    deliverables: ["Working app", "Source code", "Release builds"],
    timeline: "Usually 4 to 12 weeks, depending on features",
    price: null,
    faqs: [{ q: "Android, iOS or both?", a: "Either or both. A cross-platform build often covers both with one codebase." }],
    featured: false,
  },
];

export const serviceCategories = ["All", ...Array.from(new Set(services.map((s) => s.category)))] as const;

/** Booking workflow statuses (shown on service pages so visitors know what happens next). */
export const bookingSteps = ["New", "Contacted", "Quotation Sent", "Confirmed", "In Progress", "Completed / Closed"];

export interface Programme {
  id: string;
  title: string;
  department: string;
  accent: string;
  glyph: string;
  /** Shown on the MCA/BCA banner on the home page. */
  forMcaBca: boolean;
  description: string;
  outcomes: string[];
  eligibility: string;
  skills: string[];
  mode: string;
  duration: string;
  /** Only shown when set (confirmed for the programme). */
  deadline?: string;
  seats?: string;
  certificate: string;
}

const MODE_NOTE = "Remote, On-site or Hybrid, subject to availability";
const DURATION_NOTE = "Shared when the programme opens; tell us your availability";
const CERT_NOTE = "Certificate and completion requirements are shared when confirmed for this programme.";

export const programmes: Programme[] = [
  {
    id: "web-development",
    title: "Web Development Internship",
    department: "Web Development",
    accent: "#3b82f6",
    glyph: "</>",
    forMcaBca: true,
    description: "Work on real websites with the AMDG Technologies team: layouts, components, forms and deployment.",
    outcomes: ["Build responsive pages with HTML, CSS and JavaScript", "Work with a modern framework such as React or Next.js", "Use Git and deploy a live site", "Follow a real client brief"],
    eligibility: "MCA and BCA students; other computer science students are welcome to apply.",
    skills: ["HTML, CSS, JavaScript", "Basics of React (helpful)", "Git (helpful)"],
    mode: MODE_NOTE,
    duration: DURATION_NOTE,
    certificate: CERT_NOTE,
  },
  {
    id: "app-development",
    title: "App Development Internship",
    department: "App Development",
    accent: "#f6a47e",
    glyph: "▢",
    forMcaBca: true,
    description: "Help prototype and build mobile and cross-platform app features, from screens to APIs.",
    outcomes: ["Design and build app screens", "Connect an app to APIs and data", "Test on real devices", "Prepare a release build"],
    eligibility: "MCA and BCA students; other computer science students are welcome to apply.",
    skills: ["Flutter or React Native (either)", "Programming basics", "APIs (helpful)"],
    mode: MODE_NOTE,
    duration: DURATION_NOTE,
    certificate: CERT_NOTE,
  },
  {
    id: "digital-marketing",
    title: "Digital Marketing Internship",
    department: "Digital Marketing",
    accent: "#2bb3a3",
    glyph: "↗",
    forMcaBca: false,
    description: "Plan content, run social media campaigns and learn to read the numbers behind them.",
    outcomes: ["Plan a content calendar", "Write captions and run a campaign", "Read insights and write a short report", "Basics of SEO"],
    eligibility: "Students of any stream with an interest in marketing and social media.",
    skills: ["Good written communication", "Familiarity with Instagram, Facebook or LinkedIn", "Canva or similar (helpful)"],
    mode: MODE_NOTE,
    duration: DURATION_NOTE,
    certificate: CERT_NOTE,
  },
  {
    id: "graphic-designing",
    title: "Graphic Designing Internship",
    department: "Graphic Designing",
    accent: "#eb5e28",
    glyph: "Aa",
    forMcaBca: false,
    description: "Support live AMDG Media projects: social graphics, branding, layouts and print files.",
    outcomes: ["Design for social media and print", "Apply brand guidelines", "Prepare print-ready files", "Present and revise work with feedback"],
    eligibility: "Students of any stream with a design portfolio (school or personal work is fine).",
    skills: ["Photoshop, Illustrator, Figma or Canva", "A sense of layout and typography", "A few samples of your work"],
    mode: MODE_NOTE,
    duration: DURATION_NOTE,
    certificate: CERT_NOTE,
  },
];

export const applicationSteps = ["Submit", "Confirmation", "Team review", "Shortlisted / Not Selected", "Interview or next step", "Final decision"];

export const internshipTerms = [
  "Submitting an application does not guarantee selection.",
  "Any stipend, fees, certificate or placement terms are shown only once they are confirmed for that programme.",
  "We use your details only to review your application and contact you about it.",
];

export const homline = {
  name: "HOMline DiGi Connect",
  kicker: "HOMline e-Service Hub",
  url: "https://www.homline.in",
  intro: "HOMline DiGi Connect is AMDG Group's digital service and inclusion platform: one place to get everyday online services done, with people who help you through them.",
  points: [
    { title: "Accessible online assistance", description: "Help with online applications, forms and services for people who are new to doing them online." },
    { title: "Digital services", description: "Everyday e-services in one hub, so you do not need to visit many offices or websites." },
    { title: "Community-focused opportunities", description: "Work and learning opportunities that bring digital skills into local communities." },
  ],
};

export const faqGroups: { title: string; items: Faq[] }[] = [
  {
    title: "Services",
    items: [
      { q: "How do I book a service?", a: "Open the service, select Book This Service and fill in the short form. It opens WhatsApp (or your email app) with your details filled in; send it and we will contact you." },
      { q: "Can I ask for something that is not listed?", a: "Yes. Use the Contact page to describe what you need and we will tell you whether we can help." },
      { q: "Do you work with clients outside Kerala?", a: "Yes. Most design, web and marketing work can be done fully online." },
    ],
  },
  {
    title: "Internships",
    items: [
      { q: "Who can apply?", a: "Each programme lists its eligibility. Web and App Development are aimed at MCA and BCA students; Digital Marketing and Graphic Designing are open to students of any stream." },
      { q: "Does applying guarantee a place?", a: "No. Submitting an application does not guarantee selection. Shortlisted applicants are contacted for the next step." },
      { q: "Is there a stipend or a fee?", a: "Stipend, fees and certificate terms are shown on a programme only once they are confirmed for it." },
    ],
  },
  {
    title: "Payments",
    items: [
      { q: "How much does a service cost?", a: "Prices depend on the scope, so most services show Request a Quote. You receive a written quotation before any work starts." },
      { q: "When do I pay?", a: "Payment terms, such as an advance and the balance on delivery, are set out in your quotation and agreed before work begins." },
    ],
  },
  {
    title: "Delivery",
    items: [
      { q: "How long will my project take?", a: "Each service shows a typical timeline. Your exact timeline is confirmed in the quotation." },
      { q: "How will I receive the files?", a: "Files are shared online (for example by a download link), and websites are delivered live on your domain." },
      { q: "What if I need changes?", a: "Revision rounds are agreed in the quotation. Further changes after delivery can be quoted separately." },
    ],
  },
];

export const policies = {
  privacy: {
    title: "Privacy Policy",
    updated: "December 2026",
    sections: [
      { h: "What we collect", p: "This website does not store your form entries. When you submit a form, your details are put into a WhatsApp message or an email that you review and send yourself." },
      { h: "How we use it", p: "We use the details you send only to reply to your enquiry, review your application, or fix the issue you reported." },
      { h: "Sharing", p: "We do not sell or share your details with third parties, except where needed to deliver a service you asked for, or where the law requires it." },
      { h: "Your choices", p: "You can ask us to delete the messages and details you sent by contacting us at the email or phone number on the Contact page." },
      { h: "Preferences", p: "The site remembers your light or dark theme choice in your browser. No tracking cookies are set by this site." },
    ],
  },
  terms: {
    title: "Terms & Conditions",
    updated: "December 2026",
    sections: [
      { h: "Using this website", p: "The content on this website is for general information about AMDG Group and its ventures. We try to keep it accurate, but it may change without notice." },
      { h: "Services", p: "Prices, timelines and deliverables for any service are confirmed in a written quotation. A booking enquiry is a request, not a confirmed order." },
      { h: "Internship applications", p: "Submitting an application does not guarantee selection. Stipend, fees, certificate or placement terms apply only when confirmed for a programme." },
      { h: "Our work", p: "Portfolio items belong to AMDG Group or its clients and may not be copied without permission." },
      { h: "Contact", p: "Questions about these terms can be sent through the Contact page." },
    ],
  },
};
