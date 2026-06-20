import { NextResponse } from "next/server";
import { generateOtp } from "@/lib/otp-store";

export async function POST(req: Request) {
  try {
    const { phone } = await req.json();
    if (!phone || phone.length < 8) {
      return NextResponse.json({ error: "Invalid phone number" }, { status: 400 });
    }

    generateOtp(phone);

    return NextResponse.json({
      success: true,
      message: "OTP sent",
      ...(process.env.NODE_ENV === "development" ? { hint: "Use code 123456 in dev" } : {}),
    });
  } catch (error) {
    console.error("OTP send error:", error);
    return NextResponse.json({ error: "Failed to send OTP" }, { status: 500 });
  }
}
