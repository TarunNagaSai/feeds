"use client";

import { useEffect, useState } from "react";
import {
  Bookmark,
  Check,
  EyeOff,
  GitFork,
  MonitorPlay,
  Newspaper,
  Play,
  Star,
  StickyNote,
} from "lucide-react";
import type { Category, FeedItem } from "@/types";
import { cn } from "@/lib/cn";
import { colorOf } from "@/lib/category";
import { compactNumber, formatDuration, hostOf, timeAgo } from "@/lib/format";
import { hideItem, markRead, toggleSaved } from "@/lib/db";
import { useItemViewer } from "./ItemViewer";
import { CategoryIcon } from "./ui/CategoryIcon";

/**
 * How prominently an item is set. The feed used to render every item at one
 * size, which meant it had no editorial voice — nine equal cards say "these are
 * all equally important", which is never true of a ranked feed.
 *
 *   hero    — the top-ranked pick. Big art, 30px headline, summary.
 *   default — the standard grid card.
 *   compact — a dense list row: no art box, title + source only.
 */
export type CardVariant = "hero" | "default" | "compact";

/** Source-kind glyph, shared by every variant. */
function KindIcon({
  isRepo,
  isVideo,
  className,
}: {
  isRepo: boolean;
  isVideo: boolean;
  className?: string;
}) {
  const Icon = isRepo ? GitFork : isVideo ? MonitorPlay : Newspaper;
  return <Icon className={cn("shrink-0", className)} aria-hidden />;
}

/**
 * One piece of feed content. The whole card is a stretched link to the source
 * URL (opens in a new tab, marks the item read); save/hide actions float above
 * it. In preview mode (no Firebase) the actions are hidden.
 */
export function FeedCard({
  item,
  category,
  preview,
  variant = "default",
}: {
  item: FeedItem;
  category?: Category;
  preview?: boolean;
  variant?: CardVariant;
}) {
  const { open } = useItemViewer();
  const [imgFailed, setImgFailed] = useState(false);
  const [saved, setSaved] = useState(Boolean(item.saved));
  const [fallbackThumb, setFallbackThumb] = useState<string | null>(null);
  const color = colorOf(category?.color);
  const isVideo = item.kind === "video";
  const isRepo = item.sourceType === "github_trending";
  const host = hostOf(item.url);
  const thumbnail = item.thumbnail || fallbackThumb || undefined;
  const showImage = Boolean(thumbnail) && !imgFailed;
  const isHero = variant === "hero";
  const isCompact = variant === "compact";

  // Blogs whose feed carried no image: fetch the page's lead image (og:image /
  // first <img>) server-side and use it as the thumbnail. Compact rows show no
  // art, so they skip the request entirely.
  useEffect(() => {
    if (item.thumbnail || isVideo || isRepo || !item.url || isCompact) return;
    let cancelled = false;
    fetch(`/api/thumbnail?url=${encodeURIComponent(item.url)}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((d: { image?: string | null } | null) => {
        if (!cancelled && d?.image) setFallbackThumb(d.image);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [item.thumbnail, item.url, isVideo, isRepo, isCompact]);

  function onOpen(e: React.MouseEvent) {
    // Modified / non-primary clicks fall through to the browser (open in a new
    // tab); a plain click opens the in-app reader/player instead.
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) {
      if (!preview && !item.read) markRead(item.id).catch(() => {});
      return;
    }
    e.preventDefault();
    open(item, category, preview);
  }
  function onToggleSave(e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
    const next = !saved;
    setSaved(next);
    toggleSaved(item.id, next).catch(() => setSaved(!next));
  }
  function onHide(e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
    hideItem(item.id).catch(() => {});
  }

  /** Source · time · views. Sans, uppercase — mechanical apparatus, not prose. */
  const metaLine = (
    <div className="mt-auto flex items-center gap-1.5 pt-2 text-meta text-muted">
      <KindIcon isRepo={isRepo} isVideo={isVideo} className="size-3.5" />
      <span className="truncate">
        {isVideo ? item.channelTitle || item.source : item.source || host}
      </span>
      {item.publishedAt ? (
        <>
          <span aria-hidden>·</span>
          <span className="shrink-0">{timeAgo(item.publishedAt)}</span>
        </>
      ) : null}
      {item.views ? (
        <>
          <span aria-hidden>·</span>
          {isRepo ? (
            <span className="flex shrink-0 items-center gap-0.5">
              <Star className="size-3 fill-current" aria-hidden />
              {compactNumber(item.views)}
            </span>
          ) : (
            <span className="shrink-0">{compactNumber(item.views)} views</span>
          )}
        </>
      ) : null}
      <span className="ml-auto flex shrink-0 items-center gap-1.5">
        {/* Read is spelled out, not just implied by the dimmer card, so it
            doesn't depend on perceiving a subtle background difference. */}
        {item.read ? (
          <span className="flex items-center gap-0.5">
            <Check className="size-3" aria-hidden />
            Read
          </span>
        ) : null}
        {item.note ? (
          <StickyNote className="size-3.5 text-accent" aria-label="Has a note" />
        ) : null}
      </span>
    </div>
  );

  /** Category kicker: coloured spine + name. Replaces v1's filled pill. */
  const kicker = category ? (
    <span className="flex items-center gap-2">
      <span
        className="h-3 w-[3px] shrink-0 rounded-full"
        style={{ background: color.dot }}
        aria-hidden
      />
      <span className="kicker truncate" style={{ color: color.text }}>
        {category.name}
      </span>
    </span>
  ) : null;

  const stretchedLink = (
    <a
      href={item.url}
      target="_blank"
      rel="noreferrer noopener"
      onClick={onOpen}
      aria-label={item.title}
      className="focus-ring absolute inset-0 z-0"
    />
  );

  const actions =
    !preview &&
    (
      <div
        className={cn(
          "hover-reveal absolute z-10 flex gap-1 transition-opacity",
          isCompact ? "right-1 top-1/2 -translate-y-1/2" : "right-2 top-2"
        )}
      >
        <button
          onClick={onToggleSave}
          aria-label={saved ? "Unsave" : "Save"}
          title={saved ? "Unsave" : "Save"}
          className={cn(
            "focus-ring relative flex size-9 items-center justify-center rounded-sm border border-border bg-surface/90 backdrop-blur-sm hover:bg-surface",
            // Pads the hit area out to 44px without inflating the visual size.
            "before:absolute before:-inset-1 before:content-['']",
            saved ? "text-accent" : "text-muted hover:text-foreground"
          )}
        >
          <Bookmark className={cn("size-4", saved && "fill-current")} />
        </button>
        <button
          onClick={onHide}
          aria-label="Hide"
          title="Hide from feed"
          className="focus-ring relative flex size-9 items-center justify-center rounded-sm border border-border bg-surface/90 text-muted backdrop-blur-sm before:absolute before:-inset-1 before:content-[''] hover:bg-surface hover:text-foreground"
        >
          <EyeOff className="size-4" />
        </button>
      </div>
    );

  // ── compact: a dense list row, no art ─────────────────────────────────────
  if (isCompact) {
    return (
      <article
        className={cn(
          "group relative flex items-start gap-3 border-b border-border py-3 pr-20 transition-colors",
          "hover:bg-surface-2/60",
          item.read && "opacity-100"
        )}
      >
        <span
          className="mt-1.5 h-9 w-[3px] shrink-0 rounded-full"
          style={{ background: color.dot }}
          aria-hidden
        />
        <div className="min-w-0 flex-1">
          <h3
            className={cn(
              "font-display line-clamp-2 text-compact font-semibold tracking-[-0.01em]",
              item.read && "text-muted"
            )}
          >
            {item.title}
          </h3>
          <div className="mt-1 flex items-center gap-1.5 text-meta text-muted">
            <KindIcon isRepo={isRepo} isVideo={isVideo} className="size-3" />
            <span className="truncate">
              {isVideo ? item.channelTitle || item.source : item.source || host}
            </span>
            {item.publishedAt ? (
              <>
                <span aria-hidden>·</span>
                <span className="shrink-0">{timeAgo(item.publishedAt)}</span>
              </>
            ) : null}
            {isVideo && item.durationSeconds ? (
              <>
                <span aria-hidden>·</span>
                <span className="shrink-0">
                  {formatDuration(item.durationSeconds)}
                </span>
              </>
            ) : null}
            {item.read ? (
              <span className="flex shrink-0 items-center gap-0.5">
                <span aria-hidden>·</span>
                <Check className="size-3" aria-hidden />
                Read
              </span>
            ) : null}
            {item.note ? (
              <StickyNote
                className="size-3 shrink-0 text-accent"
                aria-label="Has a note"
              />
            ) : null}
          </div>
        </div>
        {stretchedLink}
        {actions}
        {saved && (
          <span className="pointer-events-none absolute right-[4.5rem] top-1/2 z-10 -translate-y-1/2 text-accent">
            <Bookmark className="size-3.5 fill-current" aria-label="Saved" />
          </span>
        )}
      </article>
    );
  }

  // ── hero + default ────────────────────────────────────────────────────────
  return (
    <article
      className={cn(
        "group relative flex overflow-hidden border border-border transition-colors",
        // Editorial: near-square corners and a hairline rule instead of the
        // floating rounded-2xl + drop-shadow card of v1.
        "rounded-sm hover:border-muted/50",
        // Read items recede via the surface, not opacity: dimming the whole card
        // dragged the already-muted meta text down to ~2.6:1 in light mode.
        item.read ? "bg-surface-2" : "bg-surface",
        isHero ? "flex-col sm:flex-row" : "flex-col"
      )}
    >
      {/* Media */}
      <div
        className={cn(
          "relative shrink-0 overflow-hidden bg-surface-2",
          isHero ? "aspect-video w-full sm:aspect-auto sm:w-1/2" : "aspect-video w-full"
        )}
      >
        {showImage ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={thumbnail}
            alt=""
            loading={isHero ? "eager" : "lazy"}
            decoding="async"
            onError={() => setImgFailed(true)}
            className={cn(
              "size-full object-cover transition-transform duration-500",
              "motion-safe:group-hover:scale-[1.02]",
              item.read && "opacity-60"
            )}
          />
        ) : (
          <div
            className="flex size-full min-h-32 items-center justify-center"
            style={{ background: color.soft }}
          >
            <CategoryIcon
              name={category?.icon}
              className={cn("opacity-50", isHero ? "size-12" : "size-9")}
            />
          </div>
        )}
        {isVideo && (
          <span className="absolute inset-0 flex items-center justify-center">
            <span
              className={cn(
                "flex items-center justify-center rounded-full bg-black/60 text-white backdrop-blur-sm",
                isHero ? "size-14" : "size-11"
              )}
            >
              <Play
                className={cn(
                  "translate-x-0.5 fill-white",
                  isHero ? "size-6" : "size-5"
                )}
              />
            </span>
          </span>
        )}
        {isVideo && item.durationSeconds ? (
          <span className="absolute bottom-1.5 right-1.5 rounded-sm bg-black/75 px-1.5 py-0.5 text-label font-medium text-white">
            {formatDuration(item.durationSeconds)}
          </span>
        ) : null}
      </div>

      {/* Body */}
      <div
        className={cn(
          "flex flex-1 flex-col",
          isHero ? "gap-2 p-5 sm:justify-center" : "gap-1.5 p-4"
        )}
      >
        {kicker}
        <h3
          className={cn(
            "font-display font-semibold tracking-[-0.015em]",
            isHero
              ? "line-clamp-3 text-hero text-balance"
              : "line-clamp-2 text-card"
          )}
        >
          {item.title}
        </h3>
        {item.summary && (
          <p
            className={cn(
              "font-display text-summary text-muted",
              isHero ? "line-clamp-3" : "line-clamp-2"
            )}
          >
            {item.summary}
          </p>
        )}
        {metaLine}
      </div>

      {stretchedLink}
      {actions}

      {/* Saved indicator (always visible when saved) */}
      {saved && (
        <span className="absolute left-2 top-2 z-10 flex size-7 items-center justify-center rounded-sm bg-accent text-accent-fg">
          <Bookmark className="size-3.5 fill-current" aria-label="Saved" />
        </span>
      )}
    </article>
  );
}
