/**
 * Portfolio page for one division (#/media or #/tech): only the posts, in an
 * Instagram-style 3-column square grid. Tapping a post opens the post viewer (dialog)
 * with previous/next, arrow keys, and swipe. Data from `portfolios` in "@/data/site".
 * Mounted by App.tsx with key={page}, so switching portfolios starts fresh.
 */
import { useEffect, useRef, useState, type CSSProperties, type TouchEvent } from "react";
import { company, type Portfolio, type Work } from "@/data/site";

export default function PortfolioPage({ portfolio, onEnquire }: { portfolio: Portfolio; onEnquire: (p: Portfolio, w?: Work) => void }) {
  const [open, setOpen] = useState<number | null>(null);
  const posts = portfolio.posts;

  return (
    <main id="main" className="portfolio">
      <h1 className="sr-only">{portfolio.name} posts</h1>
      <ul className="ig-grid">
        {posts.map((p, i) => (
          <li key={p.id} style={{ "--i": i } as CSSProperties}>
            <button type="button" className="ig-tile" onClick={() => setOpen(i)} aria-label={`Open ${p.title}`}>
              {p.image ? (
                <img src={p.image} alt="" loading="lazy" />
              ) : (
                <span className="ig-tile-art" style={{ "--accent": p.accent } as CSSProperties}><span>{p.title}</span></span>
              )}
              <span className="ig-tile-overlay"><strong>{p.title}</strong><span>{p.label}</span></span>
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
          onEnquire={(w) => onEnquire(portfolio, w)}
        />
      )}
    </main>
  );
}

function PostViewer({ portfolio, posts, index, onIndex, onClose, onEnquire }: {
  portfolio: Portfolio;
  posts: Work[];
  index: number;
  onIndex: (i: number) => void;
  onClose: () => void;
  onEnquire: (w: Work) => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const touch = useRef<number | null>(null);
  const post = posts[index];
  const prev = () => onIndex((index - 1 + posts.length) % posts.length);
  const next = () => onIndex((index + 1) % posts.length);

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
          {post.image ? <img src={post.image} alt={post.title} /> : (
            <span className="ig-tile-art" style={{ "--accent": post.accent } as CSSProperties}><span>{post.title}</span></span>
          )}
        </div>
        <div className="ig-post-body">
          <header className="ig-post-head">
            <span className="ig-avatar-ring sm"><img src={company.logo} alt="" className="ig-avatar" /></span>
            <span><strong>{portfolio.handle}</strong><span className="ig-post-label">{post.label}</span></span>
            <button type="button" className="ig-close" aria-label="Close post" onClick={onClose}>✕</button>
          </header>
          <div className="ig-post-caption">
            <h2>{post.title}</h2>
            <p><strong>{portfolio.handle}</strong> {post.summary}</p>
            {post.details && <ul className="bullets">{post.details.map((d) => <li key={d}>{d}</li>)}</ul>}
            <p className="ig-hashtags">{post.tags.map((t) => `#${t.replace(/[^a-z0-9]/gi, "").toLowerCase()}`).join(" ")}</p>
            {post.sample && <p className="ig-post-label">Sample post: real work will replace it.</p>}
          </div>
          <footer className="ig-post-actions">
            {post.liveUrl && <a className="btn btn-primary btn-sm" href={post.liveUrl} target="_blank" rel="noopener noreferrer">Live site</a>}
            {post.githubUrl && <a className="btn btn-ghost btn-sm" href={post.githubUrl} target="_blank" rel="noopener noreferrer">GitHub</a>}
            <button type="button" className="btn btn-ghost btn-sm" onClick={() => onEnquire(post)}>Enquire</button>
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
