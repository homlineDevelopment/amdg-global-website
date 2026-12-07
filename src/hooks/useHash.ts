/**
 * Current location.hash, kept in sync with hashchange. Used to open the Founder
 * overlay only when "#founder" is selected in the nav.
 */
import { useEffect, useState } from "react";

export function useHash(): [string, (next: string) => void] {
  const [hash, setHash] = useState(() => window.location.hash);

  useEffect(() => {
    const onChange = () => setHash(window.location.hash);
    window.addEventListener("hashchange", onChange);
    return () => window.removeEventListener("hashchange", onChange);
  }, []);

  /** Replaces the hash without scrolling or adding a history entry. */
  function replace(next: string) {
    const url = `${window.location.pathname}${window.location.search}${next}`;
    window.history.replaceState(null, "", url);
    setHash(next);
  }

  return [hash, replace];
}
