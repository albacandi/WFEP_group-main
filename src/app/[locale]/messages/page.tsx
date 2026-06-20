"use client";

import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { motion } from "framer-motion";
import { useTranslations } from "next-intl";
import { ChatWindow } from "@/components/chat/ChatWindow";
import { AmendmentsLog } from "@/components/chat/AmendmentsLog";
import { createDemoOrder } from "@/lib/demo-order";

function MessagesContent() {
  const t = useTranslations("chat");
  const searchParams = useSearchParams();
  const orderId = searchParams.get("order") ?? "demo-order";
  const withUser = searchParams.get("with");
  const demoOrder = createDemoOrder();

  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 space-y-6">
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <h1 className="font-serif text-3xl font-semibold">{t("title")}</h1>
        <p className="mt-2 text-muted-foreground text-sm">{t("subtitle")}</p>
      </motion.div>

      {orderId && (
        <AmendmentsLog orderId={orderId} originalBrief={demoOrder.brief} />
      )}

      <ChatWindow orderId={orderId} withUserId={withUser} />
    </div>
  );
}

export default function MessagesPage() {
  return (
    <Suspense fallback={<div className="py-24 text-center">Loading...</div>}>
      <MessagesContent />
    </Suspense>
  );
}
