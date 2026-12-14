import Link from "next/link";

import { ListIcon, UsersIcon } from "@/components/icons";
import type { ListSummary } from "@/lib/data/lists";
import { formatDate, pluralize } from "@/lib/format";
import { roleLabel } from "@/lib/permissions";

export function ListCard({ list }: { list: ListSummary }) {
  const doneCount = Math.max(0, list.totalCount - list.openCount);
  const progress =
    list.totalCount === 0
      ? 0
      : Math.round((doneCount / list.totalCount) * 100);

  return (
    <Link
      aria-label={`Open ${list.name}`}
      className="group flex h-full flex-col rounded-2xl border border-border bg-surface p-4 shadow-sm transition hover:-translate-y-0.5 hover:border-accent/40 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/40 focus-visible:ring-offset-2 focus-visible:ring-offset-background sm:p-5"
      href={`/lists/${list.id}`}
    >
      <div className="flex items-start justify-between gap-3">
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-surface-muted text-muted transition-colors group-hover:bg-accent/10 group-hover:text-accent">
          {list.isShared ? <UsersIcon size={17} /> : <ListIcon size={17} />}
        </span>
        {list.isShared ? (
          <span className="rounded-full bg-surface-muted px-2.5 py-1 text-[11px] font-medium text-muted">
            {roleLabel(list.role)}
          </span>
        ) : null}
      </div>

      <h3 className="mt-3 break-words text-base font-semibold tracking-tight">
        {list.name}
      </h3>

      {list.isShared ? (
        <p className="mt-1 truncate text-xs text-muted" title={list.ownerEmail}>
          Shared by {list.ownerEmail || "another account"}
        </p>
      ) : (
        <p className="mt-1 text-xs text-muted">
          Updated {formatDate(list.updatedAt)}
        </p>
      )}

      <div className="mt-auto pt-5">
        <div className="flex items-center justify-between text-xs">
          <span className="font-medium text-foreground">
            {list.openCount === 0 ? "All clear" : `${list.openCount} open`}
          </span>
          <span className="text-muted">
            {list.totalCount === 0
              ? "No items"
              : `${doneCount}/${list.totalCount} done`}
          </span>
        </div>
        <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-surface-muted">
          <div
            className="h-full rounded-full bg-accent transition-[width] duration-500"
            style={{ width: `${progress}%` }}
          />
        </div>
        <p className="mt-3 text-[11px] text-muted">
          {pluralize(list.totalCount, "item")} total
        </p>
      </div>
    </Link>
  );
}
