"use client";

import { motion } from "framer-motion";
import { useTranslations } from "next-intl";
import { Briefcase, UserCircle } from "lucide-react";
import { useRouter } from "@/i18n/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useAuth } from "@/components/providers/AuthProvider";

export default function OnboardingForm() {
  const t = useTranslations("onboarding");
  const router = useRouter();
  const { loading, refresh } = useAuth();
  const [submitting, setSubmitting] = useState<string | null>(null);

  const selectRole = async (role: "FREELANCER" | "CLIENT") => {
    setSubmitting(role);
    try {
      const res = await fetch("/api/user/role", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ role }),
      });
      if (res.ok) {
        await refresh();
        router.push(role === "FREELANCER" ? "/dashboard/freelancer/setup" : "/dashboard");
      }
    } finally {
      setSubmitting(null);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ repeat: Infinity, duration: 1, ease: "linear" }}
          className="h-8 w-8 rounded-full border-2 border-teal border-t-transparent"
        />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-16">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center mb-12"
      >
        <h1 className="font-serif text-3xl font-semibold">
          {t("title")} · {t("titleZh")}
        </h1>
        <p className="mt-3 text-muted-foreground">{t("subtitle")}</p>
      </motion.div>

      <div className="grid gap-6 sm:grid-cols-2">
        <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
          <Card
            className="cursor-pointer border-2 border-transparent hover:border-teal/40 transition-colors h-full"
            onClick={() => selectRole("CLIENT")}
          >
            <CardHeader>
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-teal/15">
                <UserCircle className="h-7 w-7 text-teal" />
              </div>
              <CardTitle className="font-serif">{t("clientTitle")}</CardTitle>
              <CardDescription>{t("clientDesc")}</CardDescription>
            </CardHeader>
            <CardContent>
              <Button variant="navy" className="w-full" disabled={submitting !== null}>
                {submitting === "CLIENT" ? t("loading") : t("clientButton")}
              </Button>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
          <Card
            className="cursor-pointer border-2 border-transparent hover:border-sakura/40 transition-colors h-full"
            onClick={() => selectRole("FREELANCER")}
          >
            <CardHeader>
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-sakura/20">
                <Briefcase className="h-7 w-7 text-sakura-foreground" />
              </div>
              <CardTitle className="font-serif">{t("freelancerTitle")}</CardTitle>
              <CardDescription>{t("freelancerDesc")}</CardDescription>
            </CardHeader>
            <CardContent>
              <Button variant="sakura" className="w-full" disabled={submitting !== null}>
                {submitting === "FREELANCER" ? t("loading") : t("freelancerButton")}
              </Button>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </div>
  );
}
