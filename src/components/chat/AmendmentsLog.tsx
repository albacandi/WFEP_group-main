"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { useTranslations } from "next-intl";
import { FileText, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import type { ProjectAmendmentRecord } from "@/lib/chat-store";

interface AmendmentsLogProps {
  orderId: string;
  originalBrief?: string;
}

export function AmendmentsLog({ orderId, originalBrief }: AmendmentsLogProps) {
  const t = useTranslations("chat");
  const [amendments, setAmendments] = useState<ProjectAmendmentRecord[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [content, setContent] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetch(`/api/amendments?orderId=${orderId}`)
      .then((r) => r.json())
      .then((d) => setAmendments(d.amendments ?? []));
  }, [orderId]);

  const handleSubmit = async () => {
    if (!content.trim()) return;
    setSubmitting(true);
    try {
      const res = await fetch("/api/amendments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          orderId,
          type: "REQUIREMENT",
          content: content.trim(),
          previousBrief: originalBrief,
        }),
      });
      const data = await res.json();
      if (data.amendment) {
        setAmendments((prev) => [data.amendment, ...prev]);
        setContent("");
        setShowForm(false);
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="rounded-2xl border border-border/60 bg-card overflow-hidden">
      <div className="border-b border-border/50 px-4 py-3 bg-secondary/30 flex items-center justify-between">
        <div>
          <p className="font-medium text-sm flex items-center gap-2">
            <FileText className="h-4 w-4 text-teal" />
            {t("briefTitle")}
          </p>
          <p className="text-xs text-muted-foreground">{t("briefSubtitle")}</p>
        </div>
        <Button size="sm" variant="outline" className="gap-1" onClick={() => setShowForm(!showForm)}>
          <Plus className="h-3.5 w-3.5" />
          {t("addAmendment")}
        </Button>
      </div>

      {originalBrief && (
        <div className="px-4 py-3 border-b border-border/30 bg-muted/30">
          <p className="text-xs text-muted-foreground mb-1">{t("originalBrief")}</p>
          <p className="text-sm">{originalBrief}</p>
        </div>
      )}

      {showForm && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: "auto" }}
          className="px-4 py-3 border-b border-border/30 space-y-2"
        >
          <Textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder={t("amendmentPlaceholder")}
            rows={3}
            className="rounded-xl resize-none"
          />
          <Button size="sm" disabled={submitting || !content.trim()} onClick={handleSubmit}>
            {t("submitAmendment")}
          </Button>
        </motion.div>
      )}

      <div className="max-h-64 overflow-y-auto divide-y divide-border/30">
        {amendments.length === 0 ? (
          <p className="px-4 py-6 text-sm text-center text-muted-foreground">{t("noAmendments")}</p>
        ) : (
          amendments.map((a, i) => (
            <motion.div
              key={a.id}
              initial={{ opacity: 0, x: -8 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.05 }}
              className="px-4 py-3"
            >
              <div className="flex items-center justify-between gap-2 mb-1">
                <span className="text-xs rounded-full bg-teal/15 px-2 py-0.5 text-teal">
                  {t(`types.${a.type}` as "types.BRIEF")}
                </span>
                <span className="text-[10px] text-muted-foreground">
                  {new Date(a.createdAt).toLocaleDateString()}
                </span>
              </div>
              <p className="text-sm">{a.content}</p>
              <p className="text-xs text-muted-foreground mt-1">
                {"authorName" in a ? a.authorName : ""} · {"authorRole" in a ? a.authorRole : ""}
              </p>
            </motion.div>
          ))
        )}
      </div>
    </div>
  );
}
