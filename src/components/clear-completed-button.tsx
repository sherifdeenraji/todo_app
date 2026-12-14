"use client";

import { useActionState } from "react";

import { clearCompleted } from "@/app/actions/items";
import { TrashIcon } from "@/components/icons";
import { SubmitButton } from "@/components/ui/submit-button";
import { initialActionState } from "@/lib/actions/result";

export function ClearCompletedButton({ listId }: { listId: string }) {
  const [state, formAction] = useActionState(
    clearCompleted,
    initialActionState,
  );

  return (
    <div className="flex flex-col items-start gap-1">
      <form action={formAction}>
        <input name="listId" type="hidden" value={listId} />
        <SubmitButton
          className="text-danger hover:bg-danger/10"
          pendingText="Clearing…"
          size="sm"
          variant="ghost"
        >
          <TrashIcon size={14} />
          Clear completed
        </SubmitButton>
      </form>
      {state.status === "error" && state.message ? (
        <p className="text-xs font-medium text-danger" role="alert">
          {state.message}
        </p>
      ) : null}
    </div>
  );
}
