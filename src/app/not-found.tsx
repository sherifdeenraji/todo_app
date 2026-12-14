import Link from "next/link";

import { ArrowLeftIcon, ListIcon } from "@/components/icons";
import { buttonClass } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="mx-auto flex min-h-[65vh] w-full max-w-xl flex-col items-center justify-center px-5 py-16 text-center">
      <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-surface-muted text-muted">
        <ListIcon size={22} />
      </span>
      <h1 className="mt-4 text-2xl font-semibold tracking-tight">
        That list is not here
      </h1>
      <p className="mt-2 max-w-sm text-sm leading-6 text-muted">
        It may have been deleted, or it belongs to another account. Only the
        owner and people they share with can open a list.
      </p>
      <Link
        className={buttonClass({ className: "mt-6" })}
        href="/lists"
      >
        <ArrowLeftIcon size={16} />
        Back to your lists
      </Link>
    </div>
  );
}
