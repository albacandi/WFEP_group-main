"use client";

import { useParams } from "next/navigation";
import { useEffect, useState, useCallback } from "react";
import { motion } from "framer-motion";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { ArrowLeft, MessageCircle } from "lucide-react";
import { createDemoOrder, type DemoOrder } from "@/lib/demo-order";
import { MilestoneTracker } from "@/components/orders/MilestoneTracker";
import { EscrowPanel } from "@/components/orders/EscrowPanel";
import { WorkflowStepper } from "@/components/orders/WorkflowStepper";
import { RevisionPanel } from "@/components/orders/RevisionPanel";
import { DeliveryPanel } from "@/components/orders/DeliveryPanel";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatCurrency } from "@/lib/utils";
import { getRemainingRevisions, canRequestRevision } from "@/lib/revisions";

export default function OrderDetailPage() {
  const params = useParams();
  const id = params.id as string;
  const t = useTranslations("orders");
  const [order, setOrder] = useState<DemoOrder | null>(null);
  const [showDelivery, setShowDelivery] = useState(false);

  const loadOrder = useCallback(() => {
    if (id === "demo-order" || id.startsWith("demo")) {
      setOrder(createDemoOrder());
      return;
    }
    fetch(`/api/orders/${id}`)
      .then((r) => r.json())
      .then((d) => {
        if (d.order) setOrder(d.order);
        else setOrder(createDemoOrder());
      })
      .catch(() => setOrder(createDemoOrder()));
  }, [id]);

  useEffect(() => {
    loadOrder();
  }, [loadOrder]);

  const handleApprove = async (milestoneId: string) => {
    if (!order) return;
    if (id !== "demo-order" && !id.startsWith("demo")) {
      await fetch(`/api/milestones/${milestoneId}/approve`, { method: "POST" });
    }
    setOrder((prev) => {
      if (!prev) return prev;
      const milestones = prev.milestones.map((m) =>
        m.id === milestoneId
          ? { ...m, status: "APPROVED" as const, approvedAt: new Date() }
          : m
      );
      const released = milestones
        .filter((m) => m.status === "APPROVED")
        .reduce((s, m) => s + m.amount, 0);
      const allApproved = milestones.every((m) => m.status === "APPROVED");
      if (allApproved) setShowDelivery(true);
      return {
        ...prev,
        milestones,
        escrow: {
          ...prev.escrow,
          releasedAmount: released,
          heldAmount: prev.budget - released,
        },
      };
    });
  };

  const handleRevision = async (milestoneId: string, feedback: string) => {
    if (!order) return;

    if (id !== "demo-order" && !id.startsWith("demo")) {
      const res = await fetch(`/api/milestones/${milestoneId}/revision`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ feedback }),
      });
      if (!res.ok) {
        loadOrder();
        return;
      }
    }

    setOrder((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        revisionsUsed: prev.revisionsUsed + 1,
        milestones: prev.milestones.map((m) =>
          m.id === milestoneId
            ? { ...m, status: "REVISION_REQUESTED" as const, feedback }
            : m
        ),
      };
    });
  };

  const handlePurchaseExtra = async () => {
    if (id !== "demo-order" && !id.startsWith("demo")) {
      await fetch(`/api/orders/${id}/revisions/purchase`, { method: "POST" });
    }
    setOrder((prev) =>
      prev ? { ...prev, extraRevisions: (prev.extraRevisions ?? 0) + 1 } : prev
    );
  };

  if (!order) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-teal border-t-transparent" />
      </div>
    );
  }

  const allMilestonesApproved = order.milestones.every((m) => m.status === "APPROVED");
  const remaining = getRemainingRevisions(
    order.revisionLimit,
    order.revisionsUsed,
    order.extraRevisions ?? 0
  );

  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
      <Link
        href="/dashboard"
        className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-teal mb-8"
      >
        <ArrowLeft className="h-4 w-4" /> {t("backToDashboard")}
      </Link>

      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-sm text-muted-foreground">{order.orderNumber}</p>
            <h1 className="font-serif text-2xl font-semibold mt-1">{order.title}</h1>
            <p className="text-sm text-muted-foreground mt-1">
              {order.client.name} → {order.freelancer.name}
            </p>
          </div>
          <Badge variant="teal">{order.status.replace(/_/g, " ")}</Badge>
        </div>
        <p className="mt-4 text-lg font-medium">{formatCurrency(order.budget)}</p>
        <p className="mt-2 text-sm text-muted-foreground">{order.brief}</p>
      </motion.div>

      <div className="mt-8 space-y-6">
        <WorkflowStepper
          status={order.status}
          escrowStatus={order.escrow.status}
          milestones={order.milestones}
        />
        <EscrowPanel {...order.escrow} />
        <RevisionPanel
          revisionLimit={order.revisionLimit}
          revisionsUsed={order.revisionsUsed}
          extraRevisions={order.extraRevisions ?? 0}
          orderId={order.id}
          onPurchaseExtra={handlePurchaseExtra}
        />
      </div>

      <section className="mt-10">
        <h2 className="font-serif text-xl font-semibold mb-4">{t("milestones")}</h2>
        <MilestoneTracker
          milestones={order.milestones}
          isClient
          canRevise={canRequestRevision(remaining)}
          onApprove={handleApprove}
          onRequestRevision={handleRevision}
        />
      </section>

      <DeliveryPanel
        show={showDelivery || allMilestonesApproved}
        onAcceptRelease={() => {
          setOrder((prev) =>
            prev
              ? {
                  ...prev,
                  status: "COMPLETED",
                  escrow: {
                    ...prev.escrow,
                    heldAmount: 0,
                    releasedAmount: prev.budget,
                    status: "RELEASED",
                  },
                }
              : prev
          );
        }}
      />

      <div className="mt-8 flex gap-3">
        <Link href={`/messages?order=${order.id}`}>
          <Button variant="outline" className="gap-2">
            <MessageCircle className="h-4 w-4" />
            {t("openChat")}
          </Button>
        </Link>
      </div>
    </div>
  );
}
