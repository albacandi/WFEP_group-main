import { NextResponse } from "next/server";
import { loginOrCreateWithPhone } from "@/lib/auth";
import { verifyOtp } from "@/lib/otp-store";
import { createSessionToken, setSessionCookie } from "@/lib/session";

export async function POST(req: Request) {
  try {
    const { phone, code } = await req.json();
    if (!phone || !code) {
      return NextResponse.json({ error: "Invalid input" }, { status: 400 });
    }

    if (!verifyOtp(phone, code)) {
      return NextResponse.json({ error: "Invalid or expired OTP" }, { status: 401 });
    }

    const user = await loginOrCreateWithPhone(phone);
    const token = await createSessionToken({
      userId: user.id,
      email: user.email,
      role: user.role ?? undefined,
    });
    await setSessionCookie(token);

    return NextResponse.json({
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
        phone: user.phone,
      },
    });
  } catch (error) {
    console.error("OTP verify error:", error);
    return NextResponse.json({ error: "Verification failed" }, { status: 500 });
  }
}
