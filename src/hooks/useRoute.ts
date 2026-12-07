/**
 * Minimal hash router. "#/media", "#/tech" and "#/internships" are separate post pages; anything
 * else ("", "#contact", "#founder", "#/") is the home page, where a plain "#id" is a
 * section anchor. Works on GitHub Pages without server rewrites. Used by App.tsx.
 */
import { useEffect, useState } from "react";

export type Page = "home" | "media" | "tech" | "internships";

function read(): Page {
  const h = window.location.hash;
  if (h === "#/media") return "media";
  if (h === "#/tech") return "tech";
  if (h === "#/internships") return "internships";
  return "home";
}

export function useRoute(): Page {
  const [page, setPage] = useState<Page>(read);
  useEffect(() => {
    const onChange = () => setPage(read());
    window.addEventListener("hashchange", onChange);
    return () => window.removeEventListener("hashchange", onChange);
  }, []);
  return page;
}
