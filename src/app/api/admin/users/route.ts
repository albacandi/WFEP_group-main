import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { listAuthUsers } from "@/lib/auth-store";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    await requireAdmin();

    try {
      const users = await prisma.user.findMany({
        orderBy: { createdAt: "desc" },
        select: {
          id: true,
          email: true,
          name: true,
          role: true,
          phone: true,
          isSuspended: true,
          freelancerStatus: true,
          createdAt: true,
        },
      });
      return NextResponse.json({ users });
    } catch {
      const users = listAuthUsers().map((u) => ({
        id: u.id,
        email: u.email,
        name: u.name,
        role: u.role,
        phone: u.phone,
        isSuspended: u.isSuspended,
        freelancerStatus: u.freelancerStatus,
        createdAt: new Date().toISOString(),
      }));
      return NextResponse.json({ users });
    }
  } catch {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
}
