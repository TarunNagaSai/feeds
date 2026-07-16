"use client";

import { useMemo } from "react";
import { RefreshCw, Sparkles } from "lucide-react";
import { useFeed } from "@/hooks/useFeed";
import { byId } from "@/lib/category";
import { inCategory, mixByKind, notHidden, rankAll } from "@/lib/feed";
import { CategoryChips } from "@/components/CategoryChips";
import { CategorySection } from "@/components/CategorySection";
import { FeedCard } from "@/components/FeedCard";
import { FeedGrid } from "@/components/FeedGrid";
import { PreviewBanner } from "@/components/PreviewBanner";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { EmptyState } from "@/components/ui/EmptyState";
import { TopPicksSkeleton } from "@/components/ui/Skeleton";

const TOP_PICKS_COUNT = 9;
const PER_CATEGORY_COUNT = 3;

export default function HomePage() {
  const { categories, items, loading, preview } = useFeed();

  const catsById = useMemo(() => byId(categories), [categories]);
  const visible = useMemo(() => notHidden(items), [items]);
  const topPicks = useMemo(
    () => mixByKind(rankAll(visible, catsById)).slice(0, TOP_PICKS_COUNT),
    [visible, catsById]
  );

  // The feed is ranked, so it's set like a front page: the top pick runs as the
  // lead, the next two as features, the rest as a dense list. Nine identical
  // cards would throw away the ranking the crawler just computed.
  const [lead, ...rest] = topPicks;
  const features = rest.slice(0, 2);
  const remainder = rest.slice(2);

  // Skeletons rather than a centred spinner: the feed's shape is known ahead of
  // time, so we can hold the layout instead of flashing an empty page.
  if (loading) {
    return (
      <div>
        <SectionHeading title="Top Picks" kicker="Ranked across every category" />
        <TopPicksSkeleton />
      </div>
    );
  }

  return (
    <div>
      {/* The feed's headings start at the "Top Picks" h2, which left the page
          with no h1 at all. Promoting Top Picks isn't the fix — at h1 size it
          would out-shout the lead headline, which should be the largest thing
          here. A screen-reader-only h1 restores the hierarchy instead. */}
      <h1 className="sr-only">Growth Feed</h1>
      {preview && <PreviewBanner />}
      <CategoryChips categories={categories} active="top" />

      {visible.length === 0 ? (
        <EmptyState
          icon={preview ? Sparkles : RefreshCw}
          title="Your feed is empty"
          description={
            preview
              ? "The sample data couldn't load. Run `npm run crawl:demo` to regenerate it."
              : "Hit Refresh to crawl your sources, or run `npm run crawl` from the project."
          }
        />
      ) : (
        <>
          <section className="mb-12">
            <SectionHeading
              title="Top Picks"
              kicker="Ranked across every category"
            />
            {lead && (
              <FeedCard
                item={lead}
                category={catsById.get(lead.categoryId)}
                preview={preview}
                variant="hero"
              />
            )}
            {features.length > 0 && (
              <div className="mt-4">
                <FeedGrid
                  items={features}
                  categoriesById={catsById}
                  preview={preview}
                  columns={2}
                />
              </div>
            )}
            {remainder.length > 0 && (
              <div className="mt-8">
                <FeedGrid
                  items={remainder}
                  categoriesById={catsById}
                  preview={preview}
                  variant="compact"
                />
              </div>
            )}
          </section>

          {categories.map((cat) => {
            const list = mixByKind(
              rankAll(inCategory(visible, cat.id), catsById)
            ).slice(0, PER_CATEGORY_COUNT);
            if (!list.length) return null;
            return (
              <CategorySection
                key={cat.id}
                category={cat}
                items={list}
                categoriesById={catsById}
                preview={preview}
              />
            );
          })}
        </>
      )}
    </div>
  );
}
