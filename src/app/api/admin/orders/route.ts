import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    await requireAdmin();

    const orders = await prisma.order.findMany({
      orderBy: { createdAt: "desc" },
      take: 50,
      include: {
        client: { select: { name: true, email: true } },
        freelancer: { select: { name: true, email: true } },
        escrow: true,
      },
    });

    return NextResponse.json({ orders });
  } catch {
    return NextResponse.json({
      orders: [
        {
          id: "demo-order",
          orderNumber: "CL-DEMO-001",
          title: "Full Brand Identity",
          status: "IN_PROGRESS",
          budget: 1200,
          client: { name: "Demo Client", email: "client@demo.com" },
          freelancer: { name: "Yuki Tanaka", email: "yuki@craftlink.demo" },
          escrow: { heldAmount: 840, releasedAmount: 360 },
        },
      ],
    });
  }
}
