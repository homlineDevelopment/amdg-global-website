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
  email: "info@amdggroup.in",
  phone: "", // TODO: add the client's phone number (digits, with country code). Hidden when empty.
  address: "Kerala, India",
  logo: asset("logo-amdg-trim.png"), // transparent, trimmed copy of logo-amdg.png
};

export const nav = [
  { label: "Services", href: "#ventures" },
  { label: "Media", href: "#/media" },
  { label: "Tech", href: "#/tech" },
  { label: "About", href: "#about" },
  { label: "Story", href: "#story" },
  { label: "Founder", href: "#founder" },
  { label: "Internships", href: "#/internships" },
  { label: "Contact", href: "#contact" },
];

export const hero = {
  eyebrow: "About AMDG Group",
  headline: "Ideas That Inspire. Innovation That Creates Impact.",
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
  category: "Media" | "Tech" | "Platform";
  summary: string;
  details: string[];
  tags: string[];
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
    title: "AMDG Media",
    category: "Media",
    summary: "Creative, digital, and business solutions.",
    details: ["Art creation and illustration", "Graphic design and branding", "Media production", "Digital marketing"],
    tags: ["Art", "Design", "Branding", "Media"],
    url: "https://www.media.amdggroup.in",
    portfolio: "media",
    service: "Services & ventures",
    rating: null,
    verified: false,
  },
  {
    id: "amdg-tech",
    title: "AMDG Tech",
    category: "Tech",
    summary: "Technical solutions for the web and mobile.",
    details: ["Web design and development", "App development", "Custom software", "Hosting and support"],
    tags: ["Web", "Apps", "Software"],
    portfolio: "tech",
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

export interface Work {
  id: string;
  title: string;
  /** Short label above the title, e.g. "Freelance" or "For a college". */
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
  { id: "m-brand", title: "Brand Identity Refresh", label: "Sample client · 2025", summary: "A new logo, colour system, and brand guide for a growing local business.", details: ["Logo and wordmark", "Colour and type system", "Brand guidelines"], tags: ["Branding", "Design"], accent: "#FAA41A", sample: true },
  { id: "m-illus", title: "Illustration Series", label: "Sample client · 2025", summary: "Hand-drawn illustrations for a seasonal campaign.", details: ["Concept sketches", "Digital painting", "Print-ready files"], tags: ["Art", "Illustration"], accent: "#e85d75", sample: true },
  { id: "m-video", title: "Promo Video", label: "Sample client · 2024", summary: "A short promotional video with motion graphics for social media.", details: ["Script and storyboard", "Editing and colour", "Motion graphics"], tags: ["Video", "Motion"], accent: "#7b6cf6", sample: true },
  { id: "m-social", title: "Social Media Campaign", label: "Sample client · 2024", summary: "A month-long content plan and graphics for a product launch.", details: ["Content calendar", "Post and story graphics", "Performance report"], tags: ["Marketing", "Social"], accent: "#2bb3a3", sample: true },
];

// AMDG Tech work, from the portfolio at https://sijomonps.github.io/ (Works section).
// Screenshots are copied to public/works/tech/.
export const techWorks: Work[] = [
  { id: "marianresearch", title: "MarianResearch", label: "For a college", summary: "Full-stack institutional research management platform streamlining paper submission, review, approval, and administration for 100+ faculty and scholars.", tags: ["Next.js", "Node.js", "Express.js", "MongoDB", "Docker", "Google Drive API"], accent: "#8b1e3f", image: asset("works/tech/marianresearch.webp"), liveUrl: "https://research.mariancollege.org/", sample: false },
  { id: "pope-john-paul", title: "Pope John Paul II Institute", label: "Freelance", summary: "A modern institutional website built to showcase academic programmes, counselling services and institutional information.", tags: ["Next.js", "Tailwind CSS"], accent: "#3b82f6", image: asset("works/tech/pope-john-paul-institute.webp"), liveUrl: "https://www.popejohnpaulinstitute.com/", sample: false },
  { id: "gsrt-kerala", title: "GSRT Kerala", label: "Freelance", summary: "A freelance website developed for a non-profit organization.", tags: ["Next.js", "Tailwind CSS", "Google Drive API"], accent: "#10b981", image: asset("works/tech/gsrt-kerala.webp"), liveUrl: "https://www.gsrtckerala.org/", sample: false },
  { id: "zelenz", title: "Zelenz", label: "Freelance", summary: "Modern corporate business website engineered with responsive architecture and clean interface design for a client.", tags: ["Next.js", "Tailwind CSS"], accent: "#FAA41A", image: asset("works/tech/zelenz.webp"), liveUrl: "https://www.zelenz.in/", sample: false },
  { id: "chezmoi", title: "Chez Moi", label: "Freelance", summary: "Boutique commercial brand website designed and developed for a small business client with clean aesthetics.", tags: ["Next.js", "Tailwind CSS"], accent: "#e85d75", image: asset("works/tech/chezmoi.webp"), liveUrl: "https://chezmoi-livid.vercel.app/", sample: false },
  { id: "markgpt", title: "MarkGPT", label: "Chrome extension", summary: "Chrome extension that helps 120+ users bookmark and organize important conversations across ChatGPT, Claude, and Gemini.", tags: ["JavaScript", "Chrome API", "HTML5", "CSS3"], accent: "#7b6cf6", image: asset("works/tech/markgpt.webp"), liveUrl: "https://chromewebstore.google.com/detail/eimdlmdbonaemjmfnnnknjejlijpmcij", githubUrl: "https://github.com/sijomonps/MarkGPT", sample: false },
  { id: "hpcrafts", title: "HP Crafts", label: "Freelance", summary: "First freelance business website built for a friend who sells handmade crafts, featuring responsive product showcases.", tags: ["HTML5", "CSS3", "JavaScript"], accent: "#f97316", image: asset("works/tech/hpcrafts.webp"), liveUrl: "https://hpcrafts.in/", githubUrl: "https://github.com/sijomonps/HpCrafts", sample: false },
  { id: "tedxkcmt", title: "TEDxKCMT", label: "Event website", summary: "Official TEDx event landing website built to communicate event details and streamline attendee ticket registrations.", tags: ["HTML5", "CSS3"], accent: "#e62b1e", image: asset("works/tech/tedxkcmt.webp"), liveUrl: "https://sijomonps.github.io/Tedxkcmt/", githubUrl: "https://github.com/sijomonps/Tedxkcmt", sample: false },
  { id: "havens", title: "Havens", label: "Freelance", summary: "Simple business website developed as freelance work for a small business.", tags: ["Next.js", "Tailwind CSS"], accent: "#2bb3a3", image: asset("works/tech/havens.webp"), liveUrl: "https://havenscom.vercel.app/", githubUrl: "https://github.com/sijomonps/Havens", sample: false },
  { id: "farewell", title: "Farewell", label: "Web application", summary: "Interactive farewell voting application with real-time poll results and live data synchronization using Firebase.", tags: ["JavaScript", "Firebase", "HTML5", "CSS3"], accent: "#a855f7", image: asset("works/tech/farewell.webp"), liveUrl: "https://sijomonps.github.io/FareWell-Seniors/", githubUrl: "https://github.com/sijomonps/FareWell-Seniors", sample: false },
  { id: "flappy-aljo", title: "Flappy Aljo", label: "Web game", summary: "Competitive browser arcade game engineered with custom audio, smooth physics, and real-time cloud leaderboards.", tags: ["HTML5", "CSS3", "JavaScript", "Firebase"], accent: "#22c55e", image: asset("works/tech/flappy-aljo.webp"), liveUrl: "https://sijomonps.github.io/My-Flappy-Aljo/", githubUrl: "https://github.com/sijomonps/My-Flappy-Aljo", sample: false },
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

export interface InternshipRole {
  title: string;
  division: string;
  description: string;
  duration: string;
  mode: string;
  skills: string[];
}

// SAMPLE roles. Replace with real openings before launch.
export const internships: InternshipRole[] = [
  { title: "Graphic Design Intern", division: "AMDG Media", description: "Support live client projects: layouts, social graphics, and print files.", duration: "TODO: duration", mode: "TODO: mode", skills: ["Figma or Photoshop", "Typography"] },
  { title: "Art & Illustration Intern", division: "AMDG Media", description: "Create illustrations and concept art for brands and campaigns.", duration: "TODO: duration", mode: "TODO: mode", skills: ["Digital painting", "Portfolio"] },
  { title: "Video & Motion Intern", division: "AMDG Media", description: "Assist with editing, short-form video, and motion graphics.", duration: "TODO: duration", mode: "TODO: mode", skills: ["Premiere or DaVinci", "After Effects"] },
  { title: "Web Development Intern", division: "AMDG Tech", description: "Build and maintain client websites with modern front-end tools.", duration: "TODO: duration", mode: "TODO: mode", skills: ["HTML, CSS, JavaScript", "React"] },
  { title: "App Development Intern", division: "AMDG Tech", description: "Help prototype and build mobile and cross-platform app features.", duration: "TODO: duration", mode: "TODO: mode", skills: ["Flutter or React Native", "APIs"] },
  { title: "Digital Operations Intern", division: "AMDG Group", description: "Work across both divisions on planning, coordination, and client communication.", duration: "TODO: duration", mode: "TODO: mode", skills: ["Communication", "Spreadsheets"] },
];

export const internshipsIntro = {
  headline: "Learn. Create. Grow With AMDG Group.",
  body: "Join a growing organisation where students and emerging professionals can develop practical skills, contribute to real projects, and explore their potential.",
};

export const ctaBand = {
  headline: "Have an Idea? Connect With Us Now.",
  button: "Connect With Us Now",
};

export const enquiryTypes: readonly Service[] = ENQUIRY_TYPES;

// Internship roles as posts for the #/internships page (placeholder "TODO" values hidden).
const divisionAccent: Record<string, string> = { "AMDG Media": "#e85d75", "AMDG Tech": "#3b82f6" };
const known = (v: string) => !v.startsWith("TODO");
export const internshipPosts: Work[] = internships.map((r, i) => ({
  id: `intern-${i}`,
  title: r.title,
  label: r.division,
  summary: r.description,
  details: [r.duration, r.mode].filter(known).concat(r.skills.map((k) => `Skill: ${k}`)),
  tags: r.skills,
  accent: divisionAccent[r.division] ?? "#FAA41A",
  sample: true,
}));

/**
 * Post pages (#/media, #/tech, #/internships): only a grid of posts that fills the
 * screen, plus a post viewer. `action` is the viewer's main button.
 */
export type PortfolioId = "media" | "tech" | "internships";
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
  internships: { id: "internships", handle: "amdg.careers", name: "Internships", posts: internshipPosts, action: "apply" },
};
