"use client";

import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/components/providers/AuthProvider";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { User } from "lucide-react";

export function AuthButtons() {
  const t = useTranslations("nav");
  const { user, loading, logout } = useAuth();

  if (loading) {
    return <div className="h-8 w-16 animate-pulse rounded-full bg-muted" />;
  }

  if (user) {
    return (
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" size="sm" className="gap-2 rounded-full">
            <User className="h-4 w-4" />
            <span className="hidden sm:inline max-w-[100px] truncate">
              {user.name ?? user.email}
            </span>
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="rounded-xl">
          <DropdownMenuItem asChild>
            <Link href="/dashboard">{t("dashboard")}</Link>
          </DropdownMenuItem>
          {user.role === "ADMIN" && (
            <DropdownMenuItem asChild>
              <Link href="/admin">{t("admin")}</Link>
            </DropdownMenuItem>
          )}
          <DropdownMenuItem onClick={logout}>{t("signOut")}</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    );
  }

  return (
    <>
      <Link href="/sign-in" className="hidden sm:block">
        <span className="inline-flex h-8 items-center rounded-full px-4 text-sm hover:bg-accent">
          {t("signIn")}
        </span>
      </Link>
      <Link href="/sign-up">
        <span className="inline-flex h-8 items-center rounded-full bg-sakura px-4 text-sm text-sakura-foreground">
          {t("getStarted")}
        </span>
      </Link>
    </>
  );
}
