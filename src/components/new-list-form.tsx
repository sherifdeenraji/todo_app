"use client";

import { useActionState, useState } from "react";

import { createList } from "@/app/actions/lists";
import { PlusIcon } from "@/components/icons";
import { inputClass } from "@/components/ui/field";
import { SubmitButton } from "@/components/ui/submit-button";
import { initialActionState } from "@/lib/actions/result";
import { cn } from "@/lib/cn";

export function NewListForm() {
  const [state, formAction] = useActionState(createList, initialActionState);
  const [name, setName] = useState("");

  return (
    <div className="rounded-2xl border border-border bg-surface p-4 shadow-sm sm:p-5">
      <form action={formAction} className="flex flex-col gap-2 sm:flex-row">
        <label className="sr-only" htmlFor="new-list-name">
          New list name
        </label>
        <input
          aria-describedby={
            state.fieldErrors?.name?.[0] ? "new-list-name-error" : undefined
          }
          aria-invalid={state.fieldErrors?.name?.[0] ? true : undefined}
          autoComplete="off"
          className={cn(
            inputClass,
            "h-11 flex-1",
            state.fieldErrors?.name?.[0] &&
              "border-danger/60 focus:border-danger focus:ring-danger/20",
          )}
          id="new-list-name"
          maxLength={100}
          name="name"
          onChange={(event) => setName(event.target.value)}
          placeholder="Name a new list, e.g. Weekend errands"
          value={name}
        />
        <SubmitButton pendingText="Creating…">
          <PlusIcon size={16} />
          Create list
        </SubmitButton>
      </form>
      {state.status === "error" && state.message ? (
        <p
          className="mt-2 text-xs font-medium text-danger"
          id="new-list-name-error"
          role="alert"
        >
          {state.fieldErrors?.name?.[0] ?? state.message}
        </p>
      ) : null}
    </div>
  );
}
