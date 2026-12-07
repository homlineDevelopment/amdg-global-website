/**
 * Grid layout that fills a box with n posts (used by src/components/PortfolioPage.tsx).
 * Tries every column count and scores it by how far the tiles are from square plus
 * how many cells stay empty; tiles then stretch to fill the box exactly. When no
 * layout keeps tiles at least minSide wide and tall and reasonably shaped (too many posts for
 * one screen), returns rowH null: a scrolling grid of square tiles instead.
 */
export interface GridLayout {
  cols: number;
  /** Row height in px for a fitted grid; null means scroll with square tiles. */
  rowH: number | null;
}

export function fitGrid(n: number, w: number, h: number, gap = 6): GridLayout {
  const small = w < 640;
  const fallback: GridLayout = { cols: small ? 3 : w < 1100 ? 4 : 5, rowH: null };
  if (n <= 0 || w <= 0 || h <= 0) return fallback;
  const minSide = small ? 96 : 150; // smallest tile width/height worth fitting
  let best: { cols: number; rowH: number; score: number } | null = null;
  for (let c = 1; c <= n; c++) {
    const rows = Math.ceil(n / c);
    const tw = (w - (c - 1) * gap) / c;
    const th = (h - (rows - 1) * gap) / rows;
    if (tw < minSide || th < minSide) continue;
    const score = Math.abs(Math.log(tw / th)) + ((c * rows - n) / n) * 1.2;
    if (!best || score < best.score) best = { cols: c, rowH: th, score };
  }
  // Reject very stretched tiles (more than ~2.5:1 either way).
  if (best && Math.abs(Math.log((w - (best.cols - 1) * gap) / best.cols / best.rowH)) < 0.9) {
    return { cols: best.cols, rowH: Math.floor(best.rowH) };
  }
  return fallback;
}
