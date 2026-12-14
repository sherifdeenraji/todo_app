import type { Metadata } from "next";

import { ListCard } from "@/components/list-card";
import { NewListForm } from "@/components/new-list-form";
import { ShieldIcon, UsersIcon } from "@/components/icons";
import { requireUser } from "@/lib/auth/require-user";
import { getListsForUser } from "@/lib/data/lists";
import { pluralize } from "@/lib/format";

export const metadata: Metadata = {
  title: "Your lists",
};

function EmptyOwned() {
  return (
    <div className="rounded-2xl border border-dashed border-border bg-surface/50 px-6 py-10 text-center">
      <span className="mx-auto flex h-11 w-11 items-center justify-center rounded-2xl bg-surface-muted text-muted">
        <ShieldIcon size={20} />
      </span>
      <h3 className="mt-3 text-sm font-semibold">No lists yet</h3>
      <p className="mx-auto mt-1 max-w-sm text-sm leading-6 text-muted">
        Name one above and press Create list. It will be private to your account
        until you choose to share it.
      </p>
    </div>
  );
}

export default async function ListsPage() {
  const user = await requireUser();
  const { owned, shared } = await getListsForUser(user.id);
  const allLists = [...owned, ...shared];
  const openCount = allLists.reduce((total, list) => total + list.openCount, 0);

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-8 sm:py-10">
      <div className="max-w-2xl">
        <p className="text-xs font-medium uppercase tracking-[0.16em] text-muted">
          Your workspace
        </p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">
          Your lists
        </h1>
        <p className="mt-2 text-sm leading-6 text-muted">
          {pluralize(allLists.length, "list")} · {pluralize(openCount, "open item")}
          {shared.length > 0
            ? ` · ${shared.length} shared with you`
            : ""}
        </p>
      </div>

      <div className="mt-6">
        <NewListForm />
      </div>

      <section aria-labelledby="owned-heading" className="mt-10">
        <div className="flex items-center gap-2">
          <h2
            className="text-sm font-semibold uppercase tracking-[0.12em] text-muted"
            id="owned-heading"
          >
            Owned by you
          </h2>
          <span className="rounded-full bg-surface-muted px-2 py-0.5 text-[11px] font-medium text-muted">
            {owned.length}
          </span>
        </div>

        {owned.length === 0 ? (
          <div className="mt-3">
            <EmptyOwned />
          </div>
        ) : (
          <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {owned.map((list) => (
              <ListCard key={list.id} list={list} />
            ))}
          </div>
        )}
      </section>

      {shared.length > 0 ? (
        <section aria-labelledby="shared-heading" className="mt-10">
          <div className="flex items-center gap-2">
            <UsersIcon className="text-muted" size={16} />
            <h2
              className="text-sm font-semibold uppercase tracking-[0.12em] text-muted"
              id="shared-heading"
            >
              Shared with you
            </h2>
            <span className="rounded-full bg-surface-muted px-2 py-0.5 text-[11px] font-medium text-muted">
              {shared.length}
            </span>
          </div>
          <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {shared.map((list) => (
              <ListCard key={list.id} list={list} />
            ))}
          </div>
        </section>
      ) : null}

      <p className="mt-10 flex items-center gap-2 text-xs text-muted">
        <ShieldIcon size={14} />
        Lists are stored on the server and scoped to your account.
      </p>
    </div>
  );
}
