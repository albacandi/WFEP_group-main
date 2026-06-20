import { NextResponse } from "next/server";
import { getAuthUser } from "@/lib/auth";
import { approveMilestoneAndRelease } from "@/lib/escrow";
import { prisma } from "@/lib/prisma";

export async function POST(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getAuthUser();
    if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const { id } = await params;

    const milestone = await prisma.milestone.findUnique({
      where: { id },
      include: { order: true },
    });

    if (!milestone || milestone.order.clientId !== user.id) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const result = await approveMilestoneAndRelease(id);
    return NextResponse.json({ success: true, ...result });
  } catch (error) {
    console.error("Approve milestone:", error);
    return NextResponse.json({ error: "Failed to approve" }, { status: 500 });
  }
}
