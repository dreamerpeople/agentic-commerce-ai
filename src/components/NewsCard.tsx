import React from "react";
import {
  ExternalLink,
  Newspaper,
  Clock,
  ArrowRight,
  BookOpen,
} from "lucide-react";

/* ─── Types ──────────────────────────────────────────────────────────────── */
interface NewsArticle {
  title: string;
  source: string;
  description: string;
  url: string;
  publishedAt?: string;
}

interface NewsCardProps {
  articles: NewsArticle[];
}

/* ─── Styles ─────────────────────────────────────────────────────────────── */
const STYLES = `
  @import url('https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,300;0,9..144,500;0,9..144,600;1,9..144,300&family=DM+Sans:wght@300;400;500&display=swap');

  .nc-root {
    display: flex;
    flex-direction: column;
    gap: 0;
    width: 100%;
    max-width: 560px;
    font-family: 'DM Sans', sans-serif;
    --nc-ink:      #0e1117;
    --nc-ink2:     #3d4251;
    --nc-ink3:     #7b8194;
    --nc-border:   #000000;
    --nc-border2:  rgba(14,17,23,0.06);
    --nc-bg:       #ffffff;
    --nc-bg2:      #f7f8fc;
    --nc-accent:   #1a1a2e;
    --nc-tag-bg:   #eeeef8;
    --nc-tag-text: #3730a3;
    --nc-link:     #1d4ed8;
    --nc-hover-bg: #f0f4ff;
  }

  [data-theme='dark'] .nc-root {
    --nc-ink:      #e8eaf2;
    --nc-ink2:     #b0b8cc;
    --nc-ink3:     #6b7590;
    --nc-border:   #fff;
    --nc-border2:  rgba(255,255,255,0.05);
    --nc-bg:       #111318;
    --nc-bg2:      #191c24;
    --nc-accent:   #c7d2fe;
    --nc-tag-bg:   rgba(99,102,241,0.15);
    --nc-tag-text: #ffffff;
    --nc-link:     #93c5fd;
    --nc-hover-bg: rgba(99,102,241,0.07);
  }

  /* ── Header strip ── */
  .nc-header-strip {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 0 0 14px;
    margin-bottom: 2px;
  }

  .nc-header-icon {
    width: 28px;
    height: 28px;
    border-radius: 7px;
    background: var(--nc-tag-bg);
    display: flex;
    align-items: center;
    justify-content: center;
    color: var(--nc-tag-text);
    flex-shrink: 0;
  }

  .nc-header-label {
    font-family: 'DM Sans', sans-serif;
    font-size: 11px;
    font-weight: 500;
    letter-spacing: 0.8px;
    text-transform: uppercase;
    color: var(--nc-ink3);
  }

  .nc-count-pill {
    margin-left: auto;
    font-size: 11px;
    font-weight: 500;
    color: var(--nc-tag-text);
    background: var(--nc-tag-bg);
    border-radius: 99px;
    padding: 2px 9px;
  }

  /* ── Card ── */
  .nc-card {
    position: relative;
    background: var(--nc-bg);
    border-top: 1px solid var(--nc-border);
    padding: 20px 0;
    display: flex;
    gap: 16px;
    animation: ncReveal 0.4s cubic-bezier(0.23, 1, 0.32, 1) both;
    cursor: default;
    transition: background 0.18s;
  }

  .nc-card:last-child {
    border-bottom: 1px solid var(--nc-border);
  }

  .nc-card:hover {
    background: var(--nc-hover-bg);
    padding-left: 8px;
    padding-right: 8px;
    margin: 0 -8px;
    border-radius: 12px;
    border-top-color: transparent;
  }

  .nc-card:hover + .nc-card {
    border-top-color: transparent;
  }

  @keyframes ncReveal {
    from { opacity: 0; transform: translateY(10px); }
    to   { opacity: 1; transform: translateY(0); }
  }

  /* ── Index number ── */
  .nc-index {
    font-family: 'Fraunces', serif;
    font-size: 28px;
    font-weight: 300;
    font-style: italic;
    color: var(--nc-border);
    line-height: 1;
    width: 28px;
    flex-shrink: 0;
    text-align: right;
    padding-top: 3px;
    user-select: none;
    transition: color 0.18s;
  }

  .nc-card:hover .nc-index {
    color: var(--nc-tag-text);
  }

  /* ── Body ── */
  .nc-body {
    flex: 1;
    min-width: 0;
    display: flex;
    flex-direction: column;
    gap: 7px;
  }

  /* ── Meta row ── */
  .nc-meta-row {
    display: flex;
    align-items: center;
    gap: 8px;
    flex-wrap: wrap;
  }

  .nc-source-tag {
    font-size: 10.5px;
    font-weight: 500;
    letter-spacing: 0.4px;
    text-transform: uppercase;
    color: var(--nc-tag-text);
    background: var(--nc-tag-bg);
    border-radius: 5px;
    padding: 2px 7px;
  }

  .nc-sep {
    width: 3px;
    height: 3px;
    border-radius: 50%;
    background: var(--nc-border);
    flex-shrink: 0;
  }

  .nc-time {
    display: flex;
    align-items: center;
    gap: 4px;
    font-size: 11.5px;
    color: var(--nc-ink3);
  }

  /* ── Title ── */
  .nc-title {
    font-family: 'Fraunces', serif;
    font-size: 16px;
    font-weight: 500;
    line-height: 1.45;
    color: var(--nc-ink);
    margin: 0;
    letter-spacing: -0.1px;
  }

  /* ── Description ── */
  .nc-desc {
    font-size: 13px;
    font-weight: 300;
    line-height: 1.65;
    color: var(--nc-ink2);
    display: -webkit-box;
    -webkit-line-clamp: 2;
    -webkit-box-orient: vertical;
    overflow: hidden;
  }

  /* ── Read link ── */
  .nc-read-link {
    display: inline-flex;
    align-items: center;
    gap: 5px;
    font-size: 12px;
    font-weight: 500;
    color: var(--nc-link);
    text-decoration: none;
    margin-top: 2px;
    width: fit-content;
    transition: gap 0.15s;
  }

  .nc-read-link:hover {
    gap: 8px;
  }

  .nc-read-link svg {
    transition: transform 0.15s;
  }

  .nc-read-link:hover svg {
    transform: translateX(2px);
  }

  /* ── Empty state ── */
  .nc-empty {
    text-align: center;
    padding: 32px 16px;
    color: var(--nc-ink3);
    font-size: 13.5px;
  }
`;

function formatDate(raw?: string): string {
  if (!raw) return "Recent";
  try {
    const d = new Date(raw);
    const now = Date.now();
    const diff = now - d.getTime();
    const mins = Math.floor(diff / 60000);
    if (mins < 60) return `${mins}m ago`;
    const hrs = Math.floor(mins / 60);
    if (hrs < 24) return `${hrs}h ago`;
    return d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
  } catch {
    return "Recent";
  }
}

/* ─── Component ──────────────────────────────────────────────────────────── */
export function NewsCard({ articles }: NewsCardProps) {
  if (!articles || articles.length === 0) return null;

  return (
    <>
      <style>{STYLES}</style>
      <div className="nc-root">
        <div className="nc-header-strip">
          <div className="nc-header-icon">
            <BookOpen size={14} />
          </div>
          <span className="nc-header-label">Latest News</span>
          <span className="nc-count-pill">{articles.length}</span>
        </div>

        {articles.map((article, i) => (
          <div
            key={i}
            className="nc-card"
            style={{ animationDelay: `${i * 0.07}s` }}
          >
            <div className="nc-index">{i + 1}</div>

            <div className="nc-body">
              <div className="nc-meta-row">
                <span className="nc-source-tag">{article.source}</span>
                <div className="nc-sep" />
                <div className="nc-time">
                  <Clock size={11} />
                  <span>{formatDate(article.publishedAt)}</span>
                </div>
              </div>

              <h3 className="nc-title">{article.title}</h3>

              {article.description && (
                <p className="nc-desc">{article.description}</p>
              )}

              <a
                href={article.url}
                target="_blank"
                rel="noopener noreferrer"
                className="nc-read-link"
              >
                Read article <ArrowRight size={13} />
              </a>
            </div>
          </div>
        ))}
      </div>
    </>
  );
}

export default NewsCard;
