import { NextResponse } from "next/server";
import { getAuthUser, setUserRole } from "@/lib/auth";
import { createSessionToken, setSessionCookie } from "@/lib/session";
import type { UserRole } from "@prisma/client";

export async function POST(req: Request) {
  try {
    const user = await getAuthUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const role = body.role as UserRole;

    if (!["FREELANCER", "CLIENT"].includes(role)) {
      return NextResponse.json({ error: "Invalid role" }, { status: 400 });
    }

    const updated = await setUserRole(user.id, role);

    const token = await createSessionToken({
      userId: user.id,
      email: user.email,
      role,
    });
    await setSessionCookie(token);

    return NextResponse.json({ user: updated });
  } catch (error) {
    console.error("Role update error:", error);
    return NextResponse.json({ error: "Failed to update role" }, { status: 500 });
  }
}
