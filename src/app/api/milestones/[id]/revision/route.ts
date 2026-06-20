import { NextResponse } from "next/server";
import { getAuthUser } from "@/lib/auth";
import { canRequestRevision, getRemainingRevisions } from "@/lib/revisions";
import { prisma } from "@/lib/prisma";
import { MilestoneStatus } from "@prisma/client";

export async function POST(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getAuthUser();
    if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const { id } = await params;
    const { feedback } = await req.json();

    const milestone = await prisma.milestone.findUnique({
      where: { id },
      include: { order: true },
    });

    if (!milestone || milestone.order.clientId !== user.id) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const order = milestone.order;
    const remaining = getRemainingRevisions(
      order.revisionLimit,
      order.revisionsUsed,
      order.extraRevisions
    );

    if (!canRequestRevision(remaining)) {
      return NextResponse.json(
        { error: "REVISION_LIMIT_EXCEEDED", remaining: 0 },
        { status: 402 }
      );
    }

    await prisma.$transaction([
      prisma.milestone.update({
        where: { id },
        data: {
          status: MilestoneStatus.REVISION_REQUESTED,
          feedback: feedback ?? "Revision requested",
        },
      }),
      prisma.order.update({
        where: { id: order.id },
        data: { revisionsUsed: { increment: 1 } },
      }),
    ]);

    const newRemaining = getRemainingRevisions(
      order.revisionLimit,
      order.revisionsUsed + 1,
      order.extraRevisions
    );

    return NextResponse.json({
      success: true,
      remaining: newRemaining,
      revisionsUsed: order.revisionsUsed + 1,
    });
  } catch (error) {
    console.error("Request revision:", error);
    return NextResponse.json({ error: "Failed to request revision" }, { status: 500 });
  }
}
