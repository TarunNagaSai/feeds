import { AlertTriangle } from "lucide-react";

/**
 * Shown on pages that require a live database when NEXT_PUBLIC_FIREBASE_* env
 * vars are missing, so the app explains itself instead of silently failing.
 */
export function ConfigNotice() {
  return (
    <div className="mx-auto my-6 flex max-w-xl gap-3 rounded-sm border border-border border-l-2 border-l-danger bg-surface p-4 text-sm">
      <AlertTriangle className="size-5 shrink-0 text-danger" aria-hidden />
      <div className="space-y-1">
        <p className="font-display text-lead font-semibold tracking-[-0.02em] text-foreground">
          Firebase not configured
        </p>
        <p className="text-muted">
          You&apos;re viewing sample data. To manage categories and sources, create
          a Firebase project, enable Realtime Database + Google sign-in, then copy
          your config into{" "}
          <code className="font-mono text-foreground">.env.local</code> (see{" "}
          <code className="font-mono text-foreground">.env.local.example</code>) and
          restart the dev server.
        </p>
      </div>
    </div>
  );
}
