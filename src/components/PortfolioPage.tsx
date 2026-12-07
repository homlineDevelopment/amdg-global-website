/**
 * Post page (#/media, #/tech, #/internships): only the posts, in a grid that fills
 * the screen below the header. fitGrid ("@/lib/fitGrid") picks the column count whose tiles are closest
 * to square with the fewest empty cells, and the tiles stretch to fill the space
 * exactly (images cover, generated art scales with the tile). With too many posts to
 * fit, it falls back to a scrolling grid of squares. Recomputed on resize.
 * Tapping a post opens the post viewer (dialog) with previous/next, arrow keys, and
 * swipe; its main button is Enquire or Apply (`portfolio.action`).
 * Data from `portfolios` in "@/data/site". Mounted by App.tsx with key={page}.
 */
import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type TouchEvent } from "react";
import Logo3D from "@/components/Logo3D";
import Picture from "@/components/Picture";
import type { Portfolio, Work } from "@/data/site";
import { fitGrid, type GridLayout } from "@/lib/fitGrid";

export default function PortfolioPage({ portfolio, onAction }: { portfolio: Portfolio; onAction: (p: Portfolio, w?: Work) => void }) {
  const [open, setOpen] = useState<number | null>(null);
  const [layout, setLayout] = useState<GridLayout>({ cols: 3, rowH: null });
  const gridRef = useRef<HTMLUListElement>(null);
  const posts = portfolio.posts;

  useLayoutEffect(() => {
    function fit() {
      const grid = gridRef.current;
      if (!grid) return;
      // Layout position (offsetTop ignores the page's enter animation transform).
      let top = 0;
      for (let el: HTMLElement | null = grid; el; el = el.offsetParent as HTMLElement | null) top += el.offsetTop;
      const main = grid.parentElement!;
      const padBottom = parseFloat(getComputedStyle(main).paddingBottom) || 0;
      const h = window.innerHeight - top - padBottom - 2;
      setLayout(fitGrid(posts.length, grid.clientWidth, h));
    }
    fit();
    window.addEventListener("resize", fit);
    return () => window.removeEventListener("resize", fit);
  }, [posts.length]);

  const gridStyle = {
    gridTemplateColumns: `repeat(${layout.cols}, minmax(0, 1fr))`,
    gridAutoRows: layout.rowH ? `${layout.rowH}px` : undefined,
  } as CSSProperties;

  return (
    <main id="main" className="portfolio">
      <h1 className="sr-only">{portfolio.name} posts</h1>
      <ul ref={gridRef} className={`ig-grid ${layout.rowH ? "is-fit" : ""}`} style={gridStyle}>
        {posts.map((p, i) => (
          <li key={p.id} style={{ "--i": i } as CSSProperties}>
            <button type="button" className="ig-tile" onClick={() => setOpen(i)} aria-label={`Open ${p.title}`}>
              {p.image ? (
                <Picture src={p.image} alt="" loading="lazy" />
              ) : (
                <span className="ig-tile-art" style={{ "--accent": p.accent } as CSSProperties}>
                  <span className="ig-tile-kicker">{p.label}</span>
                  <span>{p.title}</span>
                </span>
              )}
              {p.image && <span className="ig-tile-overlay"><strong>{p.title}</strong><span>{p.label}</span></span>}
              {p.sample && <span className="ig-tile-badge">Sample</span>}
            </button>
          </li>
        ))}
      </ul>

      {open !== null && posts[open] && (
        <PostViewer
          portfolio={portfolio}
          posts={posts}
          index={open}
          onIndex={setOpen}
          onClose={() => setOpen(null)}
          onAction={(w) => onAction(portfolio, w)}
        />
      )}
    </main>
  );
}

function PostViewer({ portfolio, posts, index, onIndex, onClose, onAction }: {
  portfolio: Portfolio;
  posts: Work[];
  index: number;
  onIndex: (i: number) => void;
  onClose: () => void;
  onAction: (w: Work) => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const touch = useRef<number | null>(null);
  const post = posts[index];
  const prev = () => onIndex((index - 1 + posts.length) % posts.length);
  const next = () => onIndex((index + 1) % posts.length);
  const apply = portfolio.action === "apply";

  useEffect(() => {
    const d = ref.current;
    if (d && !d.open) d.showModal();
  }, []);

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "ArrowLeft") prev();
      if (e.key === "ArrowRight") next();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  function onTouchEnd(e: TouchEvent) {
    const start = touch.current;
    touch.current = null;
    if (start === null) return;
    const dx = e.changedTouches[0].clientX - start;
    if (Math.abs(dx) > 50) (dx < 0 ? next : prev)();
  }

  return (
    <dialog
      ref={ref}
      className="ig-viewer"
      aria-label={post.title}
      onClose={onClose}
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      <article className="ig-post glass" key={post.id} onTouchStart={(e) => (touch.current = e.touches[0].clientX)} onTouchEnd={onTouchEnd}>
        <div className="ig-post-media">
          {post.image ? <Picture src={post.image} alt={post.title} /> : (
            <span className="ig-tile-art" style={{ "--accent": post.accent } as CSSProperties}>
              <span className="ig-tile-kicker">{post.label}</span>
              <span>{post.title}</span>
            </span>
          )}
        </div>
        <div className="ig-post-body">
          <header className="ig-post-head">
            <span className="ig-avatar-ring sm"><Logo3D imgClassName="ig-avatar" alt="" depth={false} /></span>
            <span><strong>{portfolio.handle}</strong><span className="ig-post-label">{post.label}</span></span>
            <button type="button" className="ig-close" aria-label="Close post" onClick={onClose}>✕</button>
          </header>
          <div className="ig-post-caption">
            <h2>{post.title}</h2>
            <p><strong>{portfolio.handle}</strong> {post.summary}</p>
            {post.details && post.details.length > 0 && <ul className="bullets">{post.details.map((d) => <li key={d}>{d}</li>)}</ul>}
            <p className="ig-hashtags">{post.tags.map((t) => `#${t.replace(/[^a-z0-9]/gi, "").toLowerCase()}`).join(" ")}</p>
            {post.sample && <p className="ig-post-label">Sample: details will be updated.</p>}
          </div>
          <footer className="ig-post-actions">
            {post.liveUrl && <a className="btn btn-primary btn-sm" href={post.liveUrl} target="_blank" rel="noopener noreferrer">Live site</a>}
            {post.githubUrl && <a className="btn btn-ghost btn-sm" href={post.githubUrl} target="_blank" rel="noopener noreferrer">GitHub</a>}
            <button type="button" className={`btn btn-sm ${apply ? "btn-primary" : "btn-ghost"}`} onClick={() => onAction(post)}>{apply ? "Apply now" : "Enquire"}</button>
            <span className="ig-count">{index + 1} / {posts.length}</span>
          </footer>
        </div>
      </article>
      {posts.length > 1 && (
        <>
          <button type="button" className="ig-nav prev" aria-label="Previous post" onClick={prev}>‹</button>
          <button type="button" className="ig-nav next" aria-label="Next post" onClick={next}>›</button>
        </>
      )}
    </dialog>
  );
}
