"use client";

import type { ButtonHTMLAttributes, ReactNode } from "react";
import { useFormStatus } from "react-dom";

import { buttonClass, type ButtonSize, type ButtonVariant } from "@/components/ui/button";
import { SpinnerIcon } from "@/components/icons";

type SubmitButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  children: ReactNode;
  pendingText?: ReactNode;
  variant?: ButtonVariant;
  size?: ButtonSize;
};

export function SubmitButton({
  children,
  pendingText,
  variant = "primary",
  size = "md",
  className,
  ...props
}: SubmitButtonProps) {
  const { pending } = useFormStatus();

  return (
    <button
      className={buttonClass({ variant, size, className })}
      disabled={pending}
      type="submit"
      {...props}
    >
      {pending ? <SpinnerIcon size={16} /> : null}
      {pending ? (pendingText ?? children) : children}
    </button>
  );
}
