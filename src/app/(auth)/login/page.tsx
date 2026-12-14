import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { LoginForm } from "@/components/auth/login-form";
import { getSessionUser } from "@/lib/auth/session";

export const metadata: Metadata = {
  title: "Log in",
};

export default async function LoginPage() {
  const user = await getSessionUser();

  if (user) {
    redirect("/lists");
  }

  return <LoginForm />;
}
