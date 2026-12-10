/**
 * Minimal vector icons for venture categories. Used by src/components/VentureCard.tsx.
 */
import type { Venture } from "@/data/site";

export default function CategoryIcon({ category }: { category: Venture["category"] }) {
  const common = { width: 36, height: 36, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.6, strokeLinejoin: "round" as const, strokeLinecap: "round" as const, "aria-hidden": true };
  switch (category) {
    case "Media":
      return (<svg {...common}><path d="M4 20 15 9l3 3L7 23H4z" /><path d="M13.5 6.5 17 3l4 4-3.5 3.5" /></svg>);
    case "Tech":
      return (<svg {...common}><path d="M12 2.5 20.5 7v10L12 21.5 3.5 17V7z" /><path d="M3.5 7 12 11.5 20.5 7M12 11.5v10" /></svg>);
    case "Marketing":
      return (<svg {...common}><path d="M3 11v2a1 1 0 0 0 1 1h2l5 4V6L6 10H4a1 1 0 0 0-1 1z" /><path d="M15 9a4 4 0 0 1 0 6M18 6a8 8 0 0 1 0 12" /></svg>);
    case "Platform":
      return (<svg {...common}><circle cx="12" cy="12" r="9" /><path d="M3 12h18M12 3c3 3.5 3 14.5 0 18M12 3c-3 3.5-3 14.5 0 18" /></svg>);
  }
}
