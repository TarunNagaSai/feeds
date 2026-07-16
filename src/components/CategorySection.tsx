import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { PRIORITY_LABELS, type Category, type FeedItem } from "@/types";
import { colorOf } from "@/lib/category";
import { SectionHeading } from "./ui/SectionHeading";
import { FeedGrid } from "./FeedGrid";

/** A category's heading + a few of its top items, used on the home feed. */
export function CategorySection({
  category,
  items,
  categoriesById,
  preview,
}: {
  category: Category;
  items: FeedItem[];
  categoriesById: Map<string, Category>;
  preview?: boolean;
}) {
  const color = colorOf(category.color);
  return (
    <section className="mb-12">
      <SectionHeading
        title={category.name}
        // The priority, not the description: a kicker is set in caps, and
        // descriptions are full sentences that read as shouting at that size.
        // Priority is short, and it explains why the section ranks where it does
        // (the full description lives on the category page, where there's room).
        kicker={PRIORITY_LABELS[category.priority] ?? "Category"}
        spine={color.dot}
        action={
          <Link
            href={`/c/${category.slug}`}
            className="focus-ring inline-flex shrink-0 items-center gap-0.5 rounded-sm pb-0.5 text-sm text-muted hover:text-foreground"
          >
            View all
            <ChevronRight className="size-4" aria-hidden />
          </Link>
        }
      />
      <FeedGrid items={items} categoriesById={categoriesById} preview={preview} />
    </section>
  );
}
