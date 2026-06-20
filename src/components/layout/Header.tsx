"use client";

import { useTranslations, useLocale } from "next-intl";
import { Link, usePathname } from "@/i18n/navigation";
import { motion } from "framer-motion";
import { AuthButtons } from "./AuthButtons";
import { LanguageSwitcher } from "./LanguageSwitcher";
import { Menu, X, Sparkles } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "./ThemeToggle";
import { NotificationsBell } from "./NotificationsBell";
import { useAuth } from "@/components/providers/AuthProvider";
import { cn } from "@/lib/utils";

export function Header() {
  const t = useTranslations("nav");
  const tBrand = useTranslations("brand");
  const locale = useLocale();
  const pathname = usePathname();
  const { user } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);

  const navLinks = [
    { href: "/talent" as const, label: t("findTalent") },
    { href: "/projects/new" as const, label: t("postProject") },
    { href: "/dashboard" as const, label: t("dashboard") },
    { href: "/messages" as const, label: t("messages") },
    ...(user?.role === "ADMIN"
      ? [{ href: "/admin" as const, label: t("admin") }]
      : []),
  ];

  return (
    <motion.header
      initial={{ y: -20, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
      className="sticky top-0 z-50 border-b border-border/50 bg-background/80 backdrop-blur-xl"
    >
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link href="/" className="group flex items-center gap-2">
          <motion.span
            whileHover={{ rotate: 12 }}
            className="flex h-9 w-9 items-center justify-center rounded-full bg-teal/20"
          >
            <Sparkles className="h-4 w-4 text-teal" />
          </motion.span>
          <span className="font-serif text-xl font-semibold tracking-tight text-foreground">
            {locale === "zh-TW" ? (
              <>
                <span className="text-teal">{tBrand("nameZh")}</span>
                <span className="ml-1.5 text-sm font-normal text-muted-foreground">
                  {tBrand("nameEn")}
                </span>
              </>
            ) : (
              <>
                Craft<span className="text-teal">Link</span>
                <span className="ml-1.5 text-sm font-normal text-muted-foreground">
                  {tBrand("nameZh")}
                </span>
              </>
            )}
          </span>
        </Link>

        <nav className="hidden items-center gap-1 md:flex">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={cn(
                "rounded-full px-4 py-2 text-sm transition-colors duration-300",
                pathname === link.href || pathname.startsWith(link.href + "/")
                  ? "bg-accent text-foreground"
                  : "text-muted-foreground hover:bg-accent/50 hover:text-foreground"
              )}
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <LanguageSwitcher className="hidden sm:flex" />
          <NotificationsBell />
          <ThemeToggle />
          <AuthButtons />
          <Button
            variant="ghost"
            size="icon"
            className="md:hidden"
            onClick={() => setMobileOpen(!mobileOpen)}
            aria-label={t("menu")}
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </Button>
        </div>
      </div>

      {mobileOpen && (
        <motion.nav
          initial={{ height: 0, opacity: 0 }}
          animate={{ height: "auto", opacity: 1 }}
          className="border-t border-border/50 px-4 py-4 md:hidden"
        >
          <div className="mb-4 flex justify-center sm:hidden">
            <LanguageSwitcher />
          </div>
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              onClick={() => setMobileOpen(false)}
              className="block rounded-xl px-4 py-3 text-sm text-muted-foreground hover:bg-accent"
            >
              {link.label}
            </Link>
          ))}
        </motion.nav>
      )}
    </motion.header>
  );
}
