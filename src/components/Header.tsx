"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Bookmark,
  FolderCog,
  LayoutGrid,
  LogOut,
  RefreshCw,
  Rss,
  Settings,
  type LucideIcon,
} from "lucide-react";
import { cn } from "@/lib/cn";
import { isFirebaseConfigured } from "@/lib/firebase";
import { useAuth } from "@/hooks/useAuth";
import { useRefreshFeed } from "@/hooks/useRefresh";
import { Button } from "./ui/Button";
import { Spinner } from "./ui/Spinner";

interface NavItem {
  href: string;
  label: string;
  icon: LucideIcon;
  exact?: boolean;
}

const NAV: NavItem[] = [
  { href: "/", label: "Feed", icon: LayoutGrid, exact: true },
  { href: "/saved", label: "Saved", icon: Bookmark },
  { href: "/categories", label: "Categories", icon: FolderCog },
  { href: "/sources", label: "Sources", icon: Rss },
  { href: "/settings", label: "Settings", icon: Settings },
];

function NavLink({ item, pathname }: { item: NavItem; pathname: string }) {
  const active = item.exact
    ? pathname === item.href
    : pathname === item.href || pathname.startsWith(item.href + "/");
  const Icon = item.icon;
  return (
    <Link
      href={item.href}
      aria-current={active ? "page" : undefined}
      className={cn(
        // Active state is an underline rule, not a filled pill — the newspaper
        // way of marking a section, and it keeps the chrome flat.
        "focus-ring relative inline-flex items-center gap-1.5 rounded-sm px-2.5 py-1.5 text-sm transition-colors whitespace-nowrap",
        "after:absolute after:inset-x-2.5 after:-bottom-px after:h-[2px] after:transition-colors",
        active
          ? "font-semibold text-foreground after:bg-accent"
          : "font-medium text-muted after:bg-transparent hover:text-foreground"
      )}
    >
      <Icon className="size-4" strokeWidth={active ? 2.4 : 1.8} aria-hidden />
      {item.label}
    </Link>
  );
}

export function Header() {
  const pathname = usePathname();
  const { user, signOut } = useAuth();
  const { refresh, busy, status } = useRefreshFeed();
  const live = isFirebaseConfigured && Boolean(user);

  return (
    <header className="sticky top-0 z-30 border-b-2 border-foreground/10 bg-background/90 backdrop-blur-md">
      <div className="mx-auto flex w-full max-w-5xl items-center gap-3 px-4 py-3 sm:px-6">
        {/* Masthead. A wordmark set in the display serif, with a red rule under
            "Feed" standing in for the old Sparkles-in-a-rounded-square logo. */}
        <Link
          href="/"
          className="focus-ring flex shrink-0 items-baseline gap-1.5 rounded-sm"
        >
          <span className="font-display text-lg font-bold tracking-[-0.03em]">
            Growth
          </span>
          <span className="font-display border-b-2 border-accent text-lg font-bold italic tracking-[-0.03em]">
            Feed
          </span>
        </Link>

        <nav className="ml-2 hidden flex-1 items-center gap-0.5 lg:flex">
          {NAV.map((item) => (
            <NavLink key={item.href} item={item} pathname={pathname} />
          ))}
        </nav>

        <div className="ml-auto flex shrink-0 items-center gap-2">
          {status && (
            <span className="hidden max-w-[180px] truncate text-xs text-muted sm:inline">
              {status}
            </span>
          )}
          {live ? (
            <>
              <Button
                size="sm"
                variant="secondary"
                onClick={refresh}
                disabled={busy}
                title="Crawl sources for new content"
              >
                {busy ? (
                  <Spinner className="size-4" />
                ) : (
                  <RefreshCw className="size-4" />
                )}
                <span className="hidden sm:inline">Refresh</span>
              </Button>
              <button
                onClick={() => signOut()}
                title={user?.email ?? "Sign out"}
                className="focus-ring flex size-9 items-center justify-center rounded-sm text-muted hover:bg-surface-2 hover:text-foreground"
                aria-label="Sign out"
              >
                <LogOut className="size-4" aria-hidden />
              </button>
            </>
          ) : (
            <span className="kicker rounded-sm border border-border px-2 py-1 text-muted">
              Preview
            </span>
          )}
        </div>
      </div>

      {/* Compact nav for small screens. */}
      <nav className="no-scrollbar flex items-center gap-0.5 overflow-x-auto px-3 pb-2 lg:hidden">
        {NAV.map((item) => (
          <NavLink key={item.href} item={item} pathname={pathname} />
        ))}
      </nav>
    </header>
  );
}
