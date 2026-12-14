import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { SignupForm } from "@/components/auth/signup-form";
import { getSessionUser } from "@/lib/auth/session";

export const metadata: Metadata = {
  title: "Create account",
};

export default async function SignupPage() {
  const user = await getSessionUser();

  if (user) {
    redirect("/lists");
  }

  return <SignupForm />;
}
