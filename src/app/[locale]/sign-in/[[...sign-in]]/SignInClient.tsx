"use client";

import { AuthForm } from "@/components/auth/AuthForm";
import { Link } from "@/i18n/navigation";
import { useTranslations } from "next-intl";

export function SignInClient() {
  const t = useTranslations("auth");

  return (
    <div className="flex min-h-[70vh] flex-col items-center justify-center px-4 py-16 pattern-seigaiha">
      <AuthForm mode="sign-in" />
      <p className="mt-6 text-sm text-muted-foreground">
        {t("signUpTitle")}?{" "}
        <Link href="/sign-up" className="text-teal hover:underline">
          {t("signUpButton")}
        </Link>
      </p>
    </div>
  );
}
