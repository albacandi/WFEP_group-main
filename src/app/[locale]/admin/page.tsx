"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { useTranslations } from "next-intl";
import { Users, Briefcase, AlertTriangle, DollarSign, Shield } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { formatCurrency } from "@/lib/utils";

type Stats = {
  users: number;
  orders: number;
  freelancers: number;
  disputed: number;
  revenueReleased: number;
};

type UserRow = {
  id: string;
  email: string;
  name?: string | null;
  role?: string | null;
  isSuspended: boolean;
  freelancerStatus?: string | null;
};

type OrderRow = {
  id: string;
  orderNumber: string;
  title: string;
  status: string;
  budget: number;
  client: { name?: string; email: string };
  freelancer: { name?: string; email: string };
  escrow?: { heldAmount: number; releasedAmount: number };
};

export default function AdminPage() {
  const t = useTranslations("admin");
  const [stats, setStats] = useState<Stats | null>(null);
  const [users, setUsers] = useState<UserRow[]>([]);
  const [orders, setOrders] = useState<OrderRow[]>([]);

  const loadData = () => {
    fetch("/api/admin/stats").then((r) => r.json()).then((d) => setStats(d.stats));
    fetch("/api/admin/users").then((r) => r.json()).then((d) => setUsers(d.users ?? []));
    fetch("/api/admin/orders").then((r) => r.json()).then((d) => setOrders(d.orders ?? []));
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleFreelancerAction = async (userId: string, action: "approve" | "suspend") => {
    await fetch(`/api/admin/freelancers/${userId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        freelancerStatus: action === "approve" ? "APPROVED" : "SUSPENDED",
        isSuspended: action === "suspend",
      }),
    });
    loadData();
  };

  const statCards = stats
    ? [
        { label: t("stats.users"), value: stats.users, icon: Users },
        { label: t("stats.orders"), value: stats.orders, icon: Briefcase },
        { label: t("stats.freelancers"), value: stats.freelancers, icon: Shield },
        { label: t("stats.disputed"), value: stats.disputed, icon: AlertTriangle },
        {
          label: t("stats.revenue"),
          value: formatCurrency(stats.revenueReleased),
          icon: DollarSign,
        },
      ]
    : [];

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="font-serif text-3xl font-semibold">{t("title")}</h1>
        <p className="mt-2 text-muted-foreground">{t("subtitle")}</p>
      </motion.div>

      <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {statCards.map((s, i) => (
          <motion.div
            key={s.label}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.06 }}
          >
            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-xs font-medium text-muted-foreground">
                  {s.label}
                </CardTitle>
                <s.icon className="h-4 w-4 text-teal" />
              </CardHeader>
              <CardContent>
                <p className="text-xl font-semibold">{s.value}</p>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>

      <div className="mt-12 grid gap-8 lg:grid-cols-2">
        <section>
          <h2 className="font-serif text-xl font-semibold mb-4">{t("users")}</h2>
          <div className="space-y-3">
            {users.length === 0 ? (
              <p className="text-sm text-muted-foreground">{t("noUsers")}</p>
            ) : (
              users.map((u) => (
                <Card key={u.id}>
                  <CardContent className="p-4 flex items-center justify-between gap-4">
                    <div className="min-w-0">
                      <p className="font-medium truncate">{u.name ?? u.email}</p>
                      <p className="text-xs text-muted-foreground">{u.email}</p>
                      <div className="flex gap-2 mt-1">
                        {u.role && <Badge variant="outline">{u.role}</Badge>}
                        {u.freelancerStatus && (
                          <Badge variant="teal">
                            {t(`status.${u.freelancerStatus}` as "status.PENDING")}
                          </Badge>
                        )}
                        {u.isSuspended && (
                          <Badge variant="destructive">{t("status.SUSPENDED")}</Badge>
                        )}
                      </div>
                    </div>
                    {u.role === "FREELANCER" && (
                      <div className="flex gap-2 shrink-0">
                        {u.freelancerStatus !== "APPROVED" && (
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleFreelancerAction(u.id, "approve")}
                          >
                            {t("approve")}
                          </Button>
                        )}
                        {!u.isSuspended && (
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => handleFreelancerAction(u.id, "suspend")}
                          >
                            {t("suspend")}
                          </Button>
                        )}
                      </div>
                    )}
                  </CardContent>
                </Card>
              ))
            )}
          </div>
        </section>

        <section>
          <h2 className="font-serif text-xl font-semibold mb-4">{t("projects")}</h2>
          <div className="space-y-3">
            {orders.length === 0 ? (
              <p className="text-sm text-muted-foreground">{t("noOrders")}</p>
            ) : (
              orders.map((o) => (
                <Card key={o.id}>
                  <CardContent className="p-4">
                    <div className="flex justify-between gap-2">
                      <div>
                        <p className="text-xs text-muted-foreground">{o.orderNumber}</p>
                        <p className="font-medium">{o.title}</p>
                        <p className="text-xs text-muted-foreground mt-1">
                          {o.client.name ?? o.client.email} → {o.freelancer.name ?? o.freelancer.email}
                        </p>
                      </div>
                      <Badge variant="teal">{o.status}</Badge>
                    </div>
                    <div className="mt-2 flex gap-4 text-xs text-muted-foreground">
                      <span>{formatCurrency(o.budget)}</span>
                      {o.escrow && (
                        <span>
                          {formatCurrency(o.escrow.releasedAmount)} released ·{" "}
                          {formatCurrency(o.escrow.heldAmount)} held
                        </span>
                      )}
                    </div>
                  </CardContent>
                </Card>
              ))
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
