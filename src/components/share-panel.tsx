"use client";

import { useActionState, useEffect, useRef } from "react";

import {
  removeMember,
  shareList,
  updateMemberRole,
} from "@/app/actions/lists";
import { ShareIcon, TrashIcon, UsersIcon } from "@/components/icons";
import { inputClass } from "@/components/ui/field";
import { SubmitButton } from "@/components/ui/submit-button";
import { initialActionState } from "@/lib/actions/result";
import { cn } from "@/lib/cn";
import type { ListMemberDTO } from "@/lib/data/lists";
import { roleLabel } from "@/lib/permissions";

const selectClass =
  "h-9 rounded-xl border border-border bg-surface px-2.5 pr-8 text-xs text-foreground shadow-sm outline-none transition focus:border-accent focus:ring-2 focus:ring-accent/20";

function MemberRow({
  listId,
  member,
}: {
  listId: string;
  member: ListMemberDTO;
}) {
  const [roleState, roleAction] = useActionState(
    updateMemberRole,
    initialActionState,
  );
  const [removeState, removeAction] = useActionState(
    removeMember,
    initialActionState,
  );

  const error =
    roleState.status === "error"
      ? roleState.message
      : removeState.status === "error"
        ? removeState.message
        : null;

  return (
    <li className="flex flex-col gap-2 py-3 sm:flex-row sm:items-center sm:justify-between">
      <div className="min-w-0">
        <p className="truncate text-sm font-medium" title={member.email}>
          {member.email}
        </p>
        <p className="text-xs text-muted">
          {roleLabel(member.role)} access
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <form action={roleAction} className="flex items-center gap-1.5">
          <input name="listId" type="hidden" value={listId} />
          <input name="memberId" type="hidden" value={member.id} />
          <label className="sr-only" htmlFor={`member-role-${member.id}`}>
            Role for {member.email}
          </label>
          <select
            className={selectClass}
            defaultValue={member.role}
            id={`member-role-${member.id}`}
            name="role"
          >
            <option value="viewer">Viewer</option>
            <option value="editor">Editor</option>
          </select>
          <SubmitButton
            pendingText="Saving…"
            size="sm"
            variant="secondary"
          >
            Save
          </SubmitButton>
        </form>

        <form action={removeAction}>
          <input name="listId" type="hidden" value={listId} />
          <input name="memberId" type="hidden" value={member.id} />
          <SubmitButton
            aria-label={`Remove ${member.email} from this list`}
            className="text-muted hover:text-danger"
            size="icon"
            title="Remove access"
            variant="ghost"
          >
            <TrashIcon size={15} />
          </SubmitButton>
        </form>
      </div>

      {error ? (
        <p className="text-xs font-medium text-danger sm:basis-full" role="alert">
          {error}
        </p>
      ) : null}
      {roleState.status === "success" && roleState.message ? (
        <p className="text-xs text-muted sm:basis-full" role="status">
          {roleState.message}
        </p>
      ) : null}
    </li>
  );
}

export function SharePanel({
  listId,
  members,
}: {
  listId: string;
  members: ListMemberDTO[];
}) {
  const [state, formAction] = useActionState(shareList, initialActionState);
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (state.status === "success") {
      formRef.current?.reset();
    }
  }, [state]);

  return (
    <section
      aria-labelledby="share-heading"
      className="scroll-mt-24 rounded-2xl border border-border bg-surface p-5 shadow-sm sm:p-6"
      id="share"
    >
      <div className="flex items-start gap-3">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-surface-muted text-accent">
          <ShareIcon size={18} />
        </span>
        <div>
          <h2 className="text-base font-semibold tracking-tight" id="share-heading">
            Share this list
          </h2>
          <p className="mt-1 text-sm leading-6 text-muted">
            Invite someone who already has an account. Viewers can read the
            list; editors can change items.
          </p>
        </div>
      </div>

      <form
        action={formAction}
        className="mt-5 flex flex-col gap-2 sm:flex-row"
        ref={formRef}
      >
        <input name="listId" type="hidden" value={listId} />
        <label className="sr-only" htmlFor="share-email">
          Email address to share with
        </label>
        <input
          aria-describedby={
            state.fieldErrors?.email?.[0] ? "share-email-error" : undefined
          }
          aria-invalid={state.fieldErrors?.email?.[0] ? true : undefined}
          autoComplete="email"
          className={cn(
            inputClass,
            "h-10 flex-1",
            state.fieldErrors?.email?.[0] &&
              "border-danger/60 focus:border-danger focus:ring-danger/20",
          )}
          id="share-email"
          name="email"
          placeholder="teammate@example.com"
          type="email"
        />
        <label className="sr-only" htmlFor="share-role">
          Access level
        </label>
        <select
          className={cn(selectClass, "h-10")}
          defaultValue="editor"
          id="share-role"
          name="role"
        >
          <option value="editor">Editor</option>
          <option value="viewer">Viewer</option>
        </select>
        <SubmitButton className="h-10" pendingText="Sharing…" size="sm">
          Share
        </SubmitButton>
      </form>

      {state.status === "error" && state.message ? (
        <p
          className="mt-2 text-xs font-medium text-danger"
          id="share-email-error"
          role="alert"
        >
          {state.fieldErrors?.email?.[0] ?? state.message}
        </p>
      ) : null}
      {state.status === "success" && state.message ? (
        <p className="mt-2 text-xs font-medium text-accent" role="status">
          {state.message}
        </p>
      ) : null}

      <div className="mt-6 border-t border-border pt-4">
        <div className="flex items-center gap-2">
          <UsersIcon className="text-muted" size={15} />
          <h3 className="text-xs font-semibold uppercase tracking-[0.12em] text-muted">
            People with access
          </h3>
          <span className="rounded-full bg-surface-muted px-2 py-0.5 text-[10px] font-medium text-muted">
            {members.length}
          </span>
        </div>

        {members.length === 0 ? (
          <p className="mt-3 text-sm text-muted">
            Only you have access right now. Share the list to let someone else
            in.
          </p>
        ) : (
          <ul className="mt-1 divide-y divide-border">
            {members.map((member) => (
              <MemberRow
                key={`${member.id}-${member.role}`}
                listId={listId}
                member={member}
              />
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
