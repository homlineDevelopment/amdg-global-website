/**
 * Scrolls to an element by its layout position. Measured with offsetTop, which ignores
 * transforms, so a page's enter animation (a slight scale on <main>) cannot throw the
 * target off. Leaves room for the sticky header when `offset` is given.
 */
export function scrollToId(id: string, offset = 96, smooth = false): void {
  let el = document.getElementById(id) as HTMLElement | null;
  if (!el) return;
  let y = 0;
  for (; el; el = el.offsetParent as HTMLElement | null) y += el.offsetTop;
  window.scrollTo({ top: Math.max(0, y - offset), behavior: smooth ? "smooth" : "instant" });
}
