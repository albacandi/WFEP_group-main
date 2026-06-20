import { NextResponse } from "next/server";
import { getAuthUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { addAmendment as addMemAmendment, getAmendments } from "@/lib/chat-store";
import type { AmendmentType } from "@prisma/client";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const orderId = searchParams.get("orderId");
  if (!orderId) {
    return NextResponse.json({ error: "orderId required" }, { status: 400 });
  }

  try {
    const amendments = await prisma.projectAmendment.findMany({
      where: { orderId },
      orderBy: { createdAt: "desc" },
      include: { author: { select: { name: true, role: true } } },
    });
    return NextResponse.json({ amendments });
  } catch {
    return NextResponse.json({ amendments: getAmendments(orderId) });
  }
}

export async function POST(req: Request) {
  try {
    const user = await getAuthUser();
    if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const { orderId, type, content, previousBrief } = await req.json();
    if (!orderId || !content) {
      return NextResponse.json({ error: "Missing fields" }, { status: 400 });
    }

    const amendmentType = (type ?? "REQUIREMENT") as AmendmentType;

    try {
      const amendment = await prisma.projectAmendment.create({
        data: {
          orderId,
          authorId: user.id,
          type: amendmentType,
          content,
          previousBrief: previousBrief ?? null,
        },
        include: { author: { select: { name: true, role: true } } },
      });

      if (amendmentType === "BRIEF" || amendmentType === "SCOPE_CHANGE") {
        await prisma.order.update({
          where: { id: orderId },
          data: { brief: content },
        });
      }

      return NextResponse.json({ amendment });
    } catch {
      const amendment = addMemAmendment(orderId, {
        authorId: user.id,
        authorName: user.name ?? "User",
        authorRole: user.role ?? "CLIENT",
        type: amendmentType,
        content,
        previousBrief,
      });
      return NextResponse.json({ amendment });
    }
  } catch (error) {
    console.error("Amendment error:", error);
    return NextResponse.json({ error: "Failed to save amendment" }, { status: 500 });
  }
}
