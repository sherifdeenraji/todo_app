import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { AddItemForm } from "@/components/add-item-form";
import { FilterTabs } from "@/components/filter-tabs";
import {
  ArrowLeftIcon,
  EyeIcon,
  ListIcon,
  UsersIcon,
} from "@/components/icons";
import { ItemRow } from "@/components/item-row";
import { ListActions } from "@/components/list-actions";
import { SharePanel } from "@/components/share-panel";
import { requireUser } from "@/lib/auth/require-user";
import { getListDetail } from "@/lib/data/lists";
import { formatDate, pluralize } from "@/lib/format";
import { roleLabel } from "@/lib/permissions";
import { listIdSchema } from "@/lib/validation";

export const metadata: Metadata = {
  title: "List",
};

type Filter = "all" | "open" | "done";

export default async function ListPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ filter?: string | string[] }>;
}) {
  const user = await requireUser();
  const { id } = await params;
  const filterValue = (await searchParams).filter;
  const filter: Filter =
    filterValue === "open" || filterValue === "done" ? filterValue : "all";

  const parsedId = listIdSchema.safeParse(id);
  if (!parsedId.success) {
    notFound();
  }

  const list = await getListDetail(parsedId.data, user.id);
  if (!list) {
    notFound();
  }

  const openItems = list.items.filter((item) => !item.done);
  const doneItems = list.items.filter((item) => item.done);
  const visibleOpen = filter === "done" ? [] : openItems;
  const visibleDone = filter === "open" ? [] : doneItems;
  const isShared = list.role !== "owner";

  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-8 sm:px-8 sm:py-10">
      <Link
        className="inline-flex items-center gap-1.5 rounded-full text-xs font-medium text-muted transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/40 focus-visible:ring-offset-2 focus-visible:ring-offset-background"
        href="/lists"
      >
        <ArrowLeftIcon size={14} />
        All lists
      </Link>

      <header className="mt-4">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="break-words text-3xl font-semibold tracking-tight sm:text-4xl">
                {list.name}
              </h1>
              <span className="rounded-full bg-surface-muted px-2.5 py-1 text-xs font-medium text-muted">
                {list.openCount === 0 ? "All clear" : `${list.openCount} open`}
              </span>
            </div>

            {isShared ? (
              <p className="mt-2 flex flex-wrap items-center gap-2 text-xs text-muted">
                <UsersIcon size={14} />
                Shared by {list.ownerEmail}
                <span className="rounded-full bg-surface-muted px-2 py-0.5 font-medium text-foreground">
                  {roleLabel(list.role)}
                </span>
              </p>
            ) : (
              <p className="mt-2 text-xs text-muted">
                Owned by you · created {formatDate(list.createdAt)}
              </p>
            )}
          </div>

          {list.canManage ? (
            <div className="shrink-0">
              <ListActions listId={list.id} listName={list.name} />
            </div>
          ) : null}
        </div>

        {isShared && list.role === "viewer" ? (
          <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-border bg-surface-muted/60 px-3.5 py-3 text-xs leading-5 text-muted">
            <EyeIcon className="mt-0.5 shrink-0" size={15} />
            <span>
              You have view-only access. The owner and editors can change this
              list.
            </span>
          </div>
        ) : null}

        {isShared && list.role === "editor" ? (
          <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-border bg-surface-muted/60 px-3.5 py-3 text-xs leading-5 text-muted">
            <UsersIcon className="mt-0.5 shrink-0" size={15} />
            <span>
              You can add, edit, and tick off items. Only the owner can rename,
              delete, or re-share the list.
            </span>
          </div>
        ) : null}
      </header>

      <div className="mt-6 space-y-4">
        {list.canEdit ? <AddItemForm listId={list.id} /> : null}

        <FilterTabs
          active={filter}
          canEdit={list.canEdit}
          doneCount={list.doneCount}
          listId={list.id}
          openCount={list.openCount}
          totalCount={list.totalCount}
        />

        <div className="overflow-hidden rounded-2xl border border-border bg-surface shadow-sm">
          {list.totalCount === 0 ? (
            <div className="px-5 py-12 text-center">
              <span className="mx-auto flex h-11 w-11 items-center justify-center rounded-2xl bg-surface-muted text-muted">
                <ListIcon size={20} />
              </span>
              <h2 className="mt-3 text-sm font-semibold">No items yet</h2>
              <p className="mx-auto mt-1 max-w-xs text-sm leading-6 text-muted">
                {list.canEdit
                  ? "Add your first item above and it will show up here."
                  : "This list is empty right now."}
              </p>
            </div>
          ) : (
            <>
              {filter !== "done" ? (
                <section aria-label="Open items">
                  {visibleOpen.length > 0 ? (
                    <ul className="divide-y divide-border/60 px-2 py-1 sm:px-3">
                      {visibleOpen.map((item) => (
                        <ItemRow
                          canEdit={list.canEdit}
                          item={item}
                          key={item.id}
                        />
                      ))}
                    </ul>
                  ) : (
                    <div className="px-5 py-10 text-center">
                      <h2 className="text-sm font-semibold">
                        {openItems.length === 0
                          ? "Everything is done"
                          : "No open items"}
                      </h2>
                      <p className="mx-auto mt-1 max-w-xs text-sm leading-6 text-muted">
                        {openItems.length === 0
                          ? "Nice work. Add something new above, or look back at what you finished."
                          : "Try the All filter to see completed items."}
                      </p>
                    </div>
                  )}
                </section>
              ) : null}

              {filter !== "open" && (doneItems.length > 0 || filter === "done") ? (
                <section
                  aria-label="Done items"
                  className={
                    filter === "done"
                      ? ""
                      : "border-t border-border bg-surface-muted/20"
                  }
                >
                  <div className="flex items-center justify-between px-4 pb-1 pt-4 sm:px-5">
                    <h2 className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted">
                      Done
                    </h2>
                    <span className="text-[11px] text-muted">
                      {pluralize(doneItems.length, "item")}
                    </span>
                  </div>
                  {visibleDone.length > 0 ? (
                    <ul className="divide-y divide-border/60 px-2 pb-1 sm:px-3">
                      {visibleDone.map((item) => (
                        <ItemRow
                          canEdit={list.canEdit}
                          item={item}
                          key={item.id}
                        />
                      ))}
                    </ul>
                  ) : (
                    <div className="px-5 py-8 text-center text-sm text-muted">
                      Nothing done yet. Tick an item off and it will land here.
                    </div>
                  )}
                </section>
              ) : null}
            </>
          )}
        </div>
      </div>

      {list.canManage ? (
        <div className="mt-6">
          <SharePanel listId={list.id} members={list.members} />
        </div>
      ) : null}

      <p className="mt-6 text-center text-[11px] text-muted">
        {pluralize(list.totalCount, "item")} · {list.openCount} open ·{" "}
        {list.doneCount} done
      </p>
    </div>
  );
}
