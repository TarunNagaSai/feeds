export type ID = string;

/** How a source is crawled. */
export type SourceType =
  | "rss" // any RSS/Atom feed (blogs, newsletters, YouTube channel xml)
  | "youtube_channel" // YouTube channel, fetched via its RSS feed (no API key)
  | "youtube_search" // YouTube Data API search by query (needs YOUTUBE_API_KEY)
  | "hn_search" // Hacker News search feed (hnrss.org) by query
  | "github_trending"; // trending GitHub repos via the Search API (optional query)

/** What kind of content an item is — drives card layout. */
export type ItemKind = "blog" | "video";

/**
 * A topic the feed is organized around. Categories carry the keywords the
 * crawler scores content against and a `priority` (1–3) that biases ranking so
 * the feed leans toward what matters most for growth.
 */
export interface Category {
  id: ID;
  name: string;
  /** URL-safe identifier used in routes (`/c/[slug]`). Unique per user. */
  slug: string;
  description?: string;
  /** Interest keywords used for relevance scoring + cross-listing. */
  keywords: string[];
  /** Accent color token: one of the keys in `CATEGORY_COLORS`. */
  color: CategoryColor;
  /** lucide-react icon name (see `CategoryIcon`). */
  icon?: string;
  /** 1 = nice-to-have, 2 = important, 3 = core growth area. Biases ranking. */
  priority: number;
  order: number;
  createdAt: number;
  updatedAt: number;
}

/** A place the crawler pulls content from, bound to one category. */
export interface Source {
  id: ID;
  type: SourceType;
  name: string;
  categoryId: ID;
  /** RSS/Atom URL (type "rss"). */
  url?: string;
  /** YouTube channel id, e.g. "UCsBjURrPoezykLs9EqgamOA" (type "youtube_channel"). */
  channelId?: string;
  /** Search query (types "youtube_search" / "hn_search"). */
  query?: string;
  enabled: boolean;
  order: number;
  createdAt: number;
  updatedAt: number;
  /** Crawl bookkeeping, written by the crawler. */
  lastFetchedAt?: number;
  lastError?: string | null;
  lastItemCount?: number;
}

/**
 * A single crawled piece of content. The id is a stable hash of the URL so a
 * re-crawl updates the existing item (and preserves read/saved/hidden flags)
 * instead of duplicating it.
 */
export interface FeedItem {
  id: ID;
  kind: ItemKind;
  title: string;
  url: string;
  summary?: string;
  thumbnail?: string;
  author?: string;
  /** Display name of the originating source. */
  source: string;
  sourceId: ID;
  sourceType: SourceType;
  /** Primary category (the source's category). */
  categoryId: ID;
  /** All categories this item is relevant to (includes the primary). */
  categoryIds?: ID[];
  /** Publish time (ms epoch). Falls back to fetch time when unknown. */
  publishedAt: number;
  fetchedAt: number;
  /** Content relevance to the primary category, 0–1. Used for ranking. */
  relevance: number;
  views?: number;
  durationSeconds?: number;
  channelTitle?: string;
  // ── engagement (toggled from the UI, preserved across crawls) ──
  read?: boolean;
  saved?: boolean;
  hidden?: boolean;
  /** Owner's freeform note on this item. */
  note?: string;
}

/** Summary of the most recent crawl, stored at `meta/lastCrawl`. */
export interface CrawlMeta {
  at: number;
  added: number;
  updated: number;
  sources: number;
  errors: number;
  durationMs?: number;
}

/** Shape Firebase Realtime DB returns for a collection: a keyed map or null. */
export type Keyed<T> = Record<ID, T> | null;

// ─────────────────────────────────────────────────────────────────────────────
// Presentation tokens
// ─────────────────────────────────────────────────────────────────────────────

export type CategoryColor =
  | "indigo"
  | "violet"
  | "blue"
  | "cyan"
  | "emerald"
  | "amber"
  | "rose"
  | "orange"
  | "slate";

/**
 * Per-category accent tokens, used inline for chips/dots/badges.
 *
 * These resolve to CSS variables rather than literal hex so the palette can
 * differ per theme: the previous single `text` hex was tuned for dark mode and
 * measured 1.7–3.0:1 against a light card, well under the 4.5:1 minimum. The
 * light/dark values now live in `globals.css` (`--cat-*`), which is also the
 * only place that knows about themes.
 */
export const CATEGORY_COLORS: Record<CategoryColor, { dot: string; soft: string; text: string }> = {
  indigo: { dot: "var(--cat-indigo-dot)", soft: "var(--cat-indigo-soft)", text: "var(--cat-indigo-text)" },
  violet: { dot: "var(--cat-violet-dot)", soft: "var(--cat-violet-soft)", text: "var(--cat-violet-text)" },
  blue: { dot: "var(--cat-blue-dot)", soft: "var(--cat-blue-soft)", text: "var(--cat-blue-text)" },
  cyan: { dot: "var(--cat-cyan-dot)", soft: "var(--cat-cyan-soft)", text: "var(--cat-cyan-text)" },
  emerald: { dot: "var(--cat-emerald-dot)", soft: "var(--cat-emerald-soft)", text: "var(--cat-emerald-text)" },
  amber: { dot: "var(--cat-amber-dot)", soft: "var(--cat-amber-soft)", text: "var(--cat-amber-text)" },
  rose: { dot: "var(--cat-rose-dot)", soft: "var(--cat-rose-soft)", text: "var(--cat-rose-text)" },
  orange: { dot: "var(--cat-orange-dot)", soft: "var(--cat-orange-soft)", text: "var(--cat-orange-text)" },
  slate: { dot: "var(--cat-slate-dot)", soft: "var(--cat-slate-soft)", text: "var(--cat-slate-text)" },
};

export const CATEGORY_COLOR_OPTIONS = Object.keys(CATEGORY_COLORS) as CategoryColor[];

export const PRIORITY_LABELS: Record<number, string> = {
  1: "Explore",
  2: "Important",
  3: "Core growth",
};
