"use client";

import Link from "next/link";
import { useActionState, useState } from "react";

import { signup } from "@/app/actions/auth";
import { Field } from "@/components/ui/field";
import { SubmitButton } from "@/components/ui/submit-button";
import { initialActionState } from "@/lib/actions/result";

export function SignupForm() {
  const [state, formAction] = useActionState(signup, initialActionState);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  return (
    <div>
      <div className="mb-7">
        <p className="text-xs font-medium uppercase tracking-[0.16em] text-muted">
          Start fresh
        </p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight">
          Create your account
        </h1>
        <p className="mt-2 text-sm leading-6 text-muted">
          Already have one?{" "}
          <Link
            className="font-medium text-foreground underline decoration-border underline-offset-4 hover:decoration-foreground"
            href="/login"
          >
            Log in
          </Link>
          .
        </p>
      </div>

      {state.status === "error" && state.message ? (
        <div
          className="mb-5 rounded-xl border border-danger/30 bg-danger/5 px-3.5 py-3 text-sm text-danger"
          role="alert"
        >
          {state.message}
        </div>
      ) : null}

      <form action={formAction} className="space-y-4" noValidate>
        <Field
          autoComplete="email"
          error={state.fieldErrors?.email?.[0]}
          id="email"
          label="Email"
          name="email"
          onChange={(event) => setEmail(event.target.value)}
          placeholder="you@example.com"
          type="email"
          value={email}
        />
        <Field
          autoComplete="new-password"
          error={state.fieldErrors?.password?.[0]}
          hint="Use at least 8 characters."
          id="password"
          label="Password"
          name="password"
          onChange={(event) => setPassword(event.target.value)}
          placeholder="Choose a password"
          type="password"
          value={password}
        />
        <Field
          autoComplete="new-password"
          error={state.fieldErrors?.confirmPassword?.[0]}
          id="confirmPassword"
          label="Confirm password"
          name="confirmPassword"
          onChange={(event) => setConfirmPassword(event.target.value)}
          placeholder="Repeat your password"
          type="password"
          value={confirmPassword}
        />
        <SubmitButton
          className="w-full"
          pendingText="Creating account…"
          size="lg"
        >
          Create account
        </SubmitButton>
      </form>

      <p className="mt-5 text-center text-xs leading-5 text-muted">
        No email verification is required in this demo. Your password is stored
        as a scrypt hash, never in plain text.
      </p>
    </div>
  );
}
