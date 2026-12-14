"use client";

import { useActionState, useEffect, useRef, useState } from "react";

import { deleteList, renameList } from "@/app/actions/lists";
import { PencilIcon, ShareIcon, TrashIcon, XIcon } from "@/components/icons";
import { buttonClass } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { SubmitButton } from "@/components/ui/submit-button";
import { initialActionState } from "@/lib/actions/result";

export function ListActions({
  listId,
  listName,
}: {
  listId: string;
  listName: string;
}) {
  const renameDialogRef = useRef<HTMLDialogElement>(null);
  const deleteDialogRef = useRef<HTMLDialogElement>(null);
  const [name, setName] = useState(listName);
  const [renameState, renameAction] = useActionState(
    renameList,
    initialActionState,
  );
  const [deleteState, deleteAction] = useActionState(
    deleteList,
    initialActionState,
  );

  useEffect(() => {
    if (renameState.status === "success") {
      renameDialogRef.current?.close();
    }
  }, [renameState]);

  function openRename() {
    setName(listName);
    renameDialogRef.current?.showModal();
  }

  function openDelete() {
    deleteDialogRef.current?.showModal();
  }

  return (
    <>
      <div className="flex flex-wrap items-center gap-2">
        <a
          className={buttonClass({ variant: "secondary", size: "sm" })}
          href="#share"
        >
          <ShareIcon size={15} />
          Share
        </a>
        <button
          className={buttonClass({ variant: "secondary", size: "sm" })}
          onClick={openRename}
          type="button"
        >
          <PencilIcon size={15} />
          Rename
        </button>
        <button
          className={buttonClass({ variant: "outlineDanger", size: "sm" })}
          onClick={openDelete}
          type="button"
        >
          <TrashIcon size={15} />
          Delete
        </button>
      </div>

      <dialog
        aria-labelledby="rename-list-title"
        className="w-[min(28rem,calc(100vw-2rem))] rounded-2xl border border-border bg-surface p-0 text-foreground shadow-2xl"
        onClick={(event) => {
          if (event.target === event.currentTarget) {
            event.currentTarget.close();
          }
        }}
        ref={renameDialogRef}
      >
        <form action={renameAction} className="p-5">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2
                className="text-lg font-semibold tracking-tight"
                id="rename-list-title"
              >
                Rename list
              </h2>
              <p className="mt-1 text-sm text-muted">
                Choose a name you will recognise later.
              </p>
            </div>
            <button
              aria-label="Close"
              className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-muted transition-colors hover:bg-surface-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/40"
              onClick={() => renameDialogRef.current?.close()}
              type="button"
            >
              <XIcon size={16} />
            </button>
          </div>

          <input name="listId" type="hidden" value={listId} />

          <div className="mt-5">
            <Field
              autoComplete="off"
              error={renameState.fieldErrors?.name?.[0]}
              id="rename-list-name"
              label="List name"
              maxLength={100}
              name="name"
              onChange={(event) => setName(event.target.value)}
              value={name}
            />
          </div>

          {renameState.status === "error" && renameState.message ? (
            <p className="mt-3 text-xs font-medium text-danger" role="alert">
              {renameState.message}
            </p>
          ) : null}

          <div className="mt-6 flex justify-end gap-2">
            <button
              className={buttonClass({ variant: "secondary", size: "sm" })}
              onClick={() => renameDialogRef.current?.close()}
              type="button"
            >
              Cancel
            </button>
            <SubmitButton pendingText="Saving…" size="sm">
              Save name
            </SubmitButton>
          </div>
        </form>
      </dialog>

      <dialog
        aria-describedby="delete-list-description"
        aria-labelledby="delete-list-title"
        className="w-[min(28rem,calc(100vw-2rem))] rounded-2xl border border-border bg-surface p-0 text-foreground shadow-2xl"
        onClick={(event) => {
          if (event.target === event.currentTarget) {
            event.currentTarget.close();
          }
        }}
        ref={deleteDialogRef}
      >
        <form action={deleteAction} className="p-5">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2
                className="text-lg font-semibold tracking-tight"
                id="delete-list-title"
              >
                Delete “{listName}”?
              </h2>
              <p
                className="mt-2 text-sm leading-6 text-muted"
                id="delete-list-description"
              >
                This permanently deletes the list, every item in it, and all
                sharing settings. This cannot be undone.
              </p>
            </div>
            <button
              aria-label="Close"
              className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-muted transition-colors hover:bg-surface-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/40"
              onClick={() => deleteDialogRef.current?.close()}
              type="button"
            >
              <XIcon size={16} />
            </button>
          </div>

          <input name="listId" type="hidden" value={listId} />

          {deleteState.status === "error" && deleteState.message ? (
            <p className="mt-4 text-xs font-medium text-danger" role="alert">
              {deleteState.message}
            </p>
          ) : null}

          <div className="mt-6 flex justify-end gap-2">
            <button
              className={buttonClass({ variant: "secondary", size: "sm" })}
              onClick={() => deleteDialogRef.current?.close()}
              type="button"
            >
              Keep list
            </button>
            <SubmitButton
              pendingText="Deleting…"
              size="sm"
              variant="danger"
            >
              Delete list
            </SubmitButton>
          </div>
        </form>
      </dialog>
    </>
  );
}
