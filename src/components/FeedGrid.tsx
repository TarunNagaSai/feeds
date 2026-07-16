import type { Category, FeedItem } from "@/types";
import { FeedCard, type CardVariant } from "./FeedCard";

/**
 * Responsive run of feed cards.
 *
 * `compact` isn't a grid at all — it's a divided list, since compact rows carry
 * their own bottom rule and are meant to stack densely. Everything else keeps
 * the card grid.
 */
export function FeedGrid({
  items,
  categoriesById,
  preview,
  variant = "default",
  columns = 3,
}: {
  items: FeedItem[];
  categoriesById: Map<string, Category>;
  preview?: boolean;
  variant?: CardVariant;
  columns?: 2 | 3;
}) {
  const cards = items.map((item) => (
    <FeedCard
      key={item.id}
      item={item}
      category={categoriesById.get(item.categoryId)}
      preview={preview}
      variant={variant}
    />
  ));

  if (variant === "compact") {
    return (
      <div className="border-t border-border sm:grid sm:grid-cols-2 sm:gap-x-8">
        {cards}
      </div>
    );
  }

  return (
    <div
      className={
        columns === 2
          ? "grid grid-cols-1 gap-4 sm:grid-cols-2"
          : "grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3"
      }
    >
      {cards}
    </div>
  );
}
