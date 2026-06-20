"use client";

import { AuthForm } from "@/components/auth/AuthForm";
import { Link } from "@/i18n/navigation";
import { useTranslations } from "next-intl";

export function SignUpClient() {
  const t = useTranslations("auth");

  return (
    <div className="flex min-h-[70vh] flex-col items-center justify-center px-4 py-16 pattern-seigaiha">
      <AuthForm mode="sign-up" />
      <p className="mt-6 text-sm text-muted-foreground">
        {t("signInTitle")}?{" "}
        <Link href="/sign-in" className="text-teal hover:underline">
          {t("signInButton")}
        </Link>
      </p>
    </div>
  );
}
