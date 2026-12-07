/**
 * Image with format fallback: browsers that support AVIF load the .avif, older ones
 * (e.g. Safari before 16) load the .webp with the same name next to it in /public.
 * Pass the .avif path as `src`. The <picture> wrapper uses display: contents (see
 * styles.css), so the <img> keeps its own classes and layout exactly as if it were
 * used directly. Used by Logo3D, WorkCard, and PortfolioPage.
 */
import type { ImgHTMLAttributes } from "react";

/** The .webp sibling of an .avif path. */
export const webpOf = (src: string) => src.replace(/\.avif$/i, ".webp");

export default function Picture({ src, ...img }: ImgHTMLAttributes<HTMLImageElement> & { src: string }) {
  if (!/\.avif$/i.test(src)) return <img src={src} {...img} />;
  return (
    <picture className="pic">
      <source srcSet={src} type="image/avif" />
      <img src={webpOf(src)} {...img} />
    </picture>
  );
}
