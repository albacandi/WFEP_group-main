import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { updateAuthUser, findUserById } from "@/lib/auth-store";
import { prisma } from "@/lib/prisma";
import type { FreelancerStatus } from "@prisma/client";

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await requireAdmin();
    const { id } = await params;
    const { freelancerStatus, isSuspended } = await req.json();

    try {
      const user = await prisma.user.update({
        where: { id },
        data: {
          ...(freelancerStatus && { freelancerStatus: freelancerStatus as FreelancerStatus }),
          ...(typeof isSuspended === "boolean" && { isSuspended }),
        },
      });
      return NextResponse.json({ user });
    } catch {
      const updated = await updateAuthUser(id, {
        freelancerStatus: freelancerStatus as FreelancerStatus,
        isSuspended,
      });
      if (!updated) {
        const user = await findUserById(id);
        if (!user) return NextResponse.json({ error: "Not found" }, { status: 404 });
      }
      return NextResponse.json({ user: updated ?? (await findUserById(id)) });
    }
  } catch {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
}
