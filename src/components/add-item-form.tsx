"use client";

import { useActionState, useEffect, useRef } from "react";

import { addItem } from "@/app/actions/items";
import { PlusIcon } from "@/components/icons";
import { inputClass } from "@/components/ui/field";
import { SubmitButton } from "@/components/ui/submit-button";
import { initialActionState } from "@/lib/actions/result";
import { cn } from "@/lib/cn";

export function AddItemForm({ listId }: { listId: string }) {
  const [state, formAction] = useActionState(addItem, initialActionState);
  const formRef = useRef<HTMLFormElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (state.status === "success") {
      formRef.current?.reset();
      inputRef.current?.focus();
    }
  }, [state]);

  const error = state.fieldErrors?.text?.[0] ?? state.message;

  return (
    <div className="rounded-2xl border border-border bg-surface p-3 shadow-sm sm:p-4">
      <form
        action={formAction}
        className="flex flex-col gap-2 sm:flex-row"
        ref={formRef}
      >
        <input name="listId" type="hidden" value={listId} />
        <label className="sr-only" htmlFor="new-item-text">
          New item
        </label>
        <input
          aria-describedby={error ? "new-item-error" : undefined}
          aria-invalid={error ? true : undefined}
          autoComplete="off"
          className={cn(
            inputClass,
            "h-11 flex-1",
            error && "border-danger/60 focus:border-danger focus:ring-danger/20",
          )}
          id="new-item-text"
          maxLength={500}
          name="text"
          placeholder="Add an item…"
          ref={inputRef}
        />
        <SubmitButton pendingText="Adding…">
          <PlusIcon size={16} />
          Add
        </SubmitButton>
      </form>
      {state.status === "error" && error ? (
        <p
          className="mt-2 text-xs font-medium text-danger"
          id="new-item-error"
          role="alert"
        >
          {error}
        </p>
      ) : null}
    </div>
  );
}
