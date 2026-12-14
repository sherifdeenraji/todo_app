"use client";

import {
  useActionState,
  useEffect,
  useRef,
  useState,
  useTransition,
} from "react";
import { useFormStatus } from "react-dom";

import {
  deleteItem,
  toggleItem,
  updateItemText,
} from "@/app/actions/items";
import {
  CheckIcon,
  PencilIcon,
  SpinnerIcon,
  TrashIcon,
} from "@/components/icons";
import { inputClass } from "@/components/ui/field";
import { SubmitButton } from "@/components/ui/submit-button";
import {
  initialActionState,
  isRedirectError,
} from "@/lib/actions/result";
import { cn } from "@/lib/cn";
import type { ItemDTO } from "@/lib/data/lists";

function ToggleSubmit({ done, text }: { done: boolean; text: string }) {
  const { pending } = useFormStatus();

  return (
    <button
      aria-label={
        done
          ? `Mark "${text}" as not done`
          : `Mark "${text}" as done`
      }
      aria-pressed={done}
      className={cn(
        "mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/40 focus-visible:ring-offset-2 focus-visible:ring-offset-background",
        done
          ? "border-accent bg-accent text-accent-foreground"
          : "border-border bg-surface hover:border-accent",
      )}
      disabled={pending}
      title={done ? "Mark as not done" : "Mark as done"}
      type="submit"
    >
      {pending ? (
        <SpinnerIcon size={12} />
      ) : done ? (
        <CheckIcon size={13} />
      ) : null}
    </button>
  );
}

export function ItemRow({
  item,
  canEdit,
}: {
  item: ItemDTO;
  canEdit: boolean;
}) {
  const [toggleState, toggleAction] = useActionState(
    toggleItem,
    initialActionState,
  );
  const [deleteState, deleteAction] = useActionState(
    deleteItem,
    initialActionState,
  );
  const [isSaving, startSaving] = useTransition();

  const [editing, setEditing] = useState(false);
  const [text, setText] = useState(item.text);
  const [updateError, setUpdateError] = useState<string | null>(null);
  const editInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (editing) {
      editInputRef.current?.focus();
      editInputRef.current?.select();
    }
  }, [editing]);

  function startEditing() {
    setText(item.text);
    setUpdateError(null);
    setEditing(true);
  }

  function cancelEditing() {
    setText(item.text);
    setUpdateError(null);
    setEditing(false);
  }

  function saveItem(formData: FormData) {
    setUpdateError(null);

    startSaving(async () => {
      try {
        const result = await updateItemText(initialActionState, formData);

        if (result.status === "success") {
          setEditing(false);
          return;
        }

        setUpdateError(
          result.fieldErrors?.text?.[0] ??
            result.message ??
            "Could not save that item. Please try again.",
        );
      } catch (error) {
        if (!isRedirectError(error)) {
          setUpdateError("Could not save that item. Please try again.");
        }
      }
    });
  }

  const actionError =
    updateError ??
    (toggleState.status === "error"
      ? toggleState.message
      : deleteState.status === "error"
        ? deleteState.message
        : null);

  return (
    <li
      className={cn(
        "group flex items-start gap-3 rounded-xl border border-transparent px-2 py-3 transition-colors hover:border-border hover:bg-surface-muted/40",
        item.done && "opacity-75",
      )}
    >
      {canEdit ? (
        <form action={toggleAction}>
          <input name="itemId" type="hidden" value={item.id} />
          <input
            name="done"
            type="hidden"
            value={item.done ? "false" : "true"}
          />
          <ToggleSubmit done={item.done} text={item.text} />
        </form>
      ) : (
        <span
          aria-hidden="true"
          className={cn(
            "mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border",
            item.done
              ? "border-accent bg-accent text-accent-foreground"
              : "border-border bg-surface",
          )}
        >
          {item.done ? <CheckIcon size={13} /> : null}
        </span>
      )}

      <div className="min-w-0 flex-1">
        {editing ? (
          <form action={saveItem} className="flex flex-col gap-2 sm:flex-row">
            <input name="itemId" type="hidden" value={item.id} />
            <label className="sr-only" htmlFor={`edit-item-${item.id}`}>
              Edit item text
            </label>
            <input
              className={cn(
                inputClass,
                "h-9 flex-1 py-1.5",
                updateError &&
                  "border-danger/60 focus:border-danger focus:ring-danger/20",
              )}
              id={`edit-item-${item.id}`}
              maxLength={500}
              name="text"
              onChange={(event) => setText(event.target.value)}
              ref={editInputRef}
              value={text}
            />
            <div className="flex items-center gap-2">
              <SubmitButton
                disabled={isSaving}
                pendingText="Saving…"
                size="sm"
                type="submit"
              >
                Save
              </SubmitButton>
              <button
                className="rounded-full px-3 py-1.5 text-xs font-medium text-muted transition-colors hover:bg-surface-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/40 focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                onClick={cancelEditing}
                type="button"
              >
                Cancel
              </button>
            </div>
          </form>
        ) : (
          <p
            className={cn(
              "break-words text-sm leading-6",
              item.done && "text-muted line-through",
            )}
          >
            {item.text}
          </p>
        )}

        {actionError ? (
          <p className="mt-1 text-xs font-medium text-danger" role="alert">
            {actionError}
          </p>
        ) : null}
      </div>

      {canEdit && !editing ? (
        <div className="flex shrink-0 items-center gap-0.5 opacity-100 transition-opacity sm:opacity-0 sm:group-focus-within:opacity-100 sm:group-hover:opacity-100">
          <button
            aria-label={`Edit "${item.text}"`}
            className="inline-flex h-8 w-8 items-center justify-center rounded-full text-muted transition-colors hover:bg-surface-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/40 focus-visible:ring-offset-2 focus-visible:ring-offset-background"
            onClick={startEditing}
            title="Edit item"
            type="button"
          >
            <PencilIcon size={15} />
          </button>
          <form action={deleteAction}>
            <input name="itemId" type="hidden" value={item.id} />
            <SubmitButton
              aria-label={`Delete "${item.text}"`}
              className="text-muted hover:text-danger"
              size="icon"
              title="Delete item"
              variant="ghost"
            >
              <TrashIcon size={15} />
            </SubmitButton>
          </form>
        </div>
      ) : null}
    </li>
  );
}
