"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useTranslations } from "next-intl";
import { AlertTriangle, RefreshCw, ShoppingCart } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  EXTRA_REVISION_FEE,
  getRemainingRevisions,
  isRevisionExhausted,
  isRevisionLow,
} from "@/lib/revisions";
import { formatCurrency } from "@/lib/utils";
import { cn } from "@/lib/utils";

interface RevisionPanelProps {
  revisionLimit: number;
  revisionsUsed: number;
  extraRevisions?: number;
  orderId?: string;
  onPurchaseExtra?: () => Promise<void>;
}

export function RevisionPanel({
  revisionLimit,
  revisionsUsed,
  extraRevisions = 0,
  onPurchaseExtra,
}: RevisionPanelProps) {
  const t = useTranslations("revisions");
  const [purchasing, setPurchasing] = useState(false);
  const [purchased, setPurchased] = useState(false);

  const remaining = getRemainingRevisions(revisionLimit, revisionsUsed, extraRevisions);
  const low = isRevisionLow(remaining, revisionLimit);
  const exhausted = isRevisionExhausted(remaining);

  const handlePurchase = async () => {
    if (!onPurchaseExtra) return;
    setPurchasing(true);
    try {
      await onPurchaseExtra();
      setPurchased(true);
      setTimeout(() => setPurchased(false), 3000);
    } finally {
      setPurchasing(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className="rounded-2xl border border-border/60 bg-card p-6"
    >
      <div className="flex items-center gap-2 mb-4">
        <RefreshCw className="h-5 w-5 text-teal" />
        <h3 className="font-medium">{t("title")}</h3>
      </div>

      <div className="grid grid-cols-3 gap-4 text-center">
        <div>
          <p className="text-xs text-muted-foreground">{t("included")}</p>
          <p className="font-semibold">
            {revisionLimit === -1 ? t("unlimited") : revisionLimit + extraRevisions}
          </p>
        </div>
        <div>
          <p className="text-xs text-muted-foreground">{t("used")}</p>
          <p className="font-semibold">{revisionsUsed}</p>
        </div>
        <div>
          <p className="text-xs text-muted-foreground">{t("remaining")}</p>
          <p className={cn("font-semibold", low && "text-orange-600", exhausted && "text-destructive")}>
            {remaining === -1 ? t("unlimited") : remaining}
          </p>
        </div>
      </div>

      <AnimatePresence>
        {low && !exhausted && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="mt-4 flex items-start gap-2 rounded-xl bg-orange-50 dark:bg-orange-950/30 border border-orange-200 dark:border-orange-800 p-3"
          >
            <AlertTriangle className="h-4 w-4 text-orange-600 shrink-0 mt-0.5" />
            <p className="text-sm text-orange-800 dark:text-orange-200">
              {t("lowWarning", { count: remaining })}
            </p>
          </motion.div>
        )}
        {exhausted && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="mt-4 rounded-xl bg-destructive/10 border border-destructive/20 p-4"
          >
            <div className="flex items-start gap-2">
              <AlertTriangle className="h-4 w-4 text-destructive shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-medium text-destructive">{t("exhaustedWarning")}</p>
                <p className="text-sm text-muted-foreground mt-1">{t("exhaustedDesc")}</p>
                <p className="text-xs text-muted-foreground mt-2">
                  {t("extraFee", { amount: formatCurrency(EXTRA_REVISION_FEE) })}
                </p>
                {onPurchaseExtra && (
                  <Button
                    size="sm"
                    variant="outline"
                    className="mt-3 gap-2"
                    disabled={purchasing}
                    onClick={handlePurchase}
                  >
                    <ShoppingCart className="h-3.5 w-3.5" />
                    {purchasing ? "..." : t("purchaseExtra")}
                  </Button>
                )}
              </div>
            </div>
          </motion.div>
        )}
        {purchased && (
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="mt-3 text-sm text-teal"
          >
            {t("purchased")}
          </motion.p>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
