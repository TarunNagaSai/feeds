"use client";

import { useMemo } from "react";
import { useParams } from "next/navigation";
import { Inbox } from "lucide-react";
import { useFeed } from "@/hooks/useFeed";
import { byId, colorOf } from "@/lib/category";
import { inCategory, mixByKind, notHidden, rankAll } from "@/lib/feed";
import { PRIORITY_LABELS } from "@/types";
import { CategoryChips } from "@/components/CategoryChips";
import { FeedGrid } from "@/components/FeedGrid";
import { PreviewBanner } from "@/components/PreviewBanner";
import { CategoryIcon } from "@/components/ui/CategoryIcon";
import { EmptyState } from "@/components/ui/EmptyState";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { LoadingScreen } from "@/components/ui/Spinner";

export default function CategoryPage() {
  const params = useParams<{ slug: string }>();
  const slug = params.slug;
  const { categories, items, loading, preview } = useFeed();

  const catsById = useMemo(() => byId(categories), [categories]);
  const category = useMemo(
    () => categories.find((c) => c.slug === slug),
    [categories, slug]
  );
  const list = useMemo(
    () =>
      category
        ? mixByKind(rankAll(inCategory(notHidden(items), category.id), catsById))
        : [],
    [items, category, catsById]
  );

  if (loading) return <LoadingScreen />;

  const color = colorOf(category?.color);

  return (
    <div>
      {preview && <PreviewBanner />}
      <CategoryChips categories={categories} active={slug} />

      {!category ? (
        <EmptyState
          icon={Inbox}
          title="Category not found"
          description="It may have been removed. Pick another from the chips above."
        />
      ) : (
        <>
          <SectionHeading
            as="h1"
            title={category.name}
            spine={color.dot}
            kicker={`${list.length} item${list.length === 1 ? "" : "s"} · ${
              PRIORITY_LABELS[category.priority] ?? "Important"
            }`}
            action={
              <span
                className="hidden size-10 shrink-0 items-center justify-center rounded-sm sm:flex"
                style={{ background: color.soft, color: color.text }}
              >
                <CategoryIcon name={category.icon} className="size-5" />
              </span>
            }
          />
          {category.description && (
            <p className="font-display -mt-1 mb-5 max-w-2xl text-summary text-muted">
              {category.description}
            </p>
          )}

          {list.length ? (
            <FeedGrid
              items={list}
              categoriesById={catsById}
              preview={preview}
            />
          ) : (
            <EmptyState
              icon={Inbox}
              title="Nothing here yet"
              description="No items have matched this category's sources yet. Try a refresh, or add more sources."
            />
          )}
        </>
      )}
    </div>
  );
}
