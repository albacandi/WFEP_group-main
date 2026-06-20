import { NextResponse } from "next/server";
import { getAuthUser } from "@/lib/auth";
import { EXTRA_REVISION_FEE, getRemainingRevisions } from "@/lib/revisions";
import { prisma } from "@/lib/prisma";

export async function POST(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getAuthUser();
    if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const { id } = await params;
    const order = await prisma.order.findUnique({ where: { id } });

    if (!order || order.clientId !== user.id) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const updated = await prisma.order.update({
      where: { id },
      data: { extraRevisions: { increment: 1 } },
    });

    const remaining = getRemainingRevisions(
      updated.revisionLimit,
      updated.revisionsUsed,
      updated.extraRevisions
    );

    return NextResponse.json({
      success: true,
      fee: EXTRA_REVISION_FEE,
      extraRevisions: updated.extraRevisions,
      remaining,
    });
  } catch (error) {
    console.error("Purchase extra revision:", error);
    return NextResponse.json({ error: "Failed to purchase" }, { status: 500 });
  }
}
