/**
 * Minimal hash router (works on GitHub Pages without server rewrites). Used by App.tsx.
 *
 *   #/media, #/tech            post grids (PortfolioPage)
 *   #/services                 all services; #/services/<id> one service,
 *                              #/services/<id>/book opens it at the booking form
 *   #/internships              programmes; #/internships/<id> opens the form for one
 *   #/portfolio, #/about, #/homline, #/faqs, #/contact, #/privacy, #/terms
 *
 * Anything else ("", "#contact", "#founder", "#/") is the home page, where a plain
 * "#id" is a section anchor.
 */
import { useEffect, useState } from "react";

export const PAGES = ["media", "tech", "services", "portfolio", "about", "internships", "homline", "faqs", "contact", "privacy", "terms"] as const;
export type Page = "home" | (typeof PAGES)[number];

export interface Route {
  page: Page;
  /** Second path part, e.g. a service id. */
  param: string;
  /** Third path part, e.g. "book". */
  sub: string;
  /** The whole hash, used as a key so every route change remounts its page. */
  key: string;
}

function read(): Route {
  const h = window.location.hash;
  if (h.startsWith("#/")) {
    const [page = "", param = "", sub = ""] = h.slice(2).split("/").map((p) => decodeURIComponent(p));
    if ((PAGES as readonly string[]).includes(page)) return { page: page as Page, param, sub, key: h };
  }
  return { page: "home", param: "", sub: "", key: "home" };
}

export function useRoute(): Route {
  const [route, setRoute] = useState<Route>(read);
  useEffect(() => {
    const onChange = () => setRoute((prev) => {
      const next = read();
      return next.key === prev.key ? prev : next;
    });
    window.addEventListener("hashchange", onChange);
    return () => window.removeEventListener("hashchange", onChange);
  }, []);
  return route;
}

/** Pages that are a full-screen post grid (no footer, no scroll motion). */
export const isPostGrid = (p: Page) => p === "media" || p === "tech";
