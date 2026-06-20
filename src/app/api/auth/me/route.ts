import { NextResponse } from "next/server";
import { getAuthUser } from "@/lib/auth";
import { ensureDemoAdmin } from "@/lib/auth-store";

export async function GET() {
  await ensureDemoAdmin();
  const user = await getAuthUser();
  if (!user) {
    return NextResponse.json({ user: null }, { status: 401 });
  }
  return NextResponse.json({
    user: {
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
      phone: "phone" in user ? user.phone : null,
      isSuspended: "isSuspended" in user ? user.isSuspended : false,
      freelancerStatus: "freelancerStatus" in user ? user.freelancerStatus : null,
    },
  });
}
