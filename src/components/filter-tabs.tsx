import Link from "next/link";

import { ClearCompletedButton } from "@/components/clear-completed-button";
import { cn } from "@/lib/cn";

type Filter = "all" | "open" | "done";

const tabs: { value: Filter; label: string }[] = [
  { value: "all", label: "All" },
  { value: "open", label: "Open" },
  { value: "done", label: "Done" },
];

export function FilterTabs({
  listId,
  active,
  totalCount,
  openCount,
  doneCount,
  canEdit,
}: {
  listId: string;
  active: Filter;
  totalCount: number;
  openCount: number;
  doneCount: number;
  canEdit: boolean;
}) {
  const counts: Record<Filter, number> = {
    all: totalCount,
    open: openCount,
    done: doneCount,
  };

  return (
    <div className="flex flex-wrap items-center justify-between gap-2">
      <nav
        aria-label="Filter items"
        className="flex items-center gap-1 rounded-full border border-border bg-surface p-1 shadow-sm"
      >
        {tabs.map((tab) => {
          const isActive = active === tab.value;
          const href =
            tab.value === "all"
              ? `/lists/${listId}`
              : `/lists/${listId}?filter=${tab.value}`;

          return (
            <Link
              aria-current={isActive ? "page" : undefined}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/40 focus-visible:ring-offset-2 focus-visible:ring-offset-background",
                isActive
                  ? "bg-surface-muted text-foreground"
                  : "text-muted hover:text-foreground",
              )}
              href={href}
              key={tab.value}
            >
              {tab.label}
              <span
                className={cn(
                  "rounded-full px-1.5 py-0.5 text-[10px] tabular-nums",
                  isActive
                    ? "bg-background text-foreground"
                    : "bg-surface-muted text-muted",
                )}
              >
                {counts[tab.value]}
              </span>
            </Link>
          );
        })}
      </nav>

      {canEdit && doneCount > 0 ? (
        <ClearCompletedButton listId={listId} />
      ) : null}
    </div>
  );
}
