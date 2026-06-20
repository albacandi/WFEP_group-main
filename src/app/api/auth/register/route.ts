import { NextResponse } from "next/server";
import { registerUser } from "@/lib/auth";
import { createSessionToken, setSessionCookie } from "@/lib/session";

export async function POST(req: Request) {
  try {
    const { email, password, name, phone } = await req.json();
    if (!email || !password || password.length < 6) {
      return NextResponse.json({ error: "Invalid input" }, { status: 400 });
    }

    const user = await registerUser({ email, password, name, phone });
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
      },
    });
  } catch (error) {
    if (error instanceof Error && error.message === "EMAIL_EXISTS") {
      return NextResponse.json({ error: "Email already registered" }, { status: 409 });
    }
    console.error("Register error:", error);
    return NextResponse.json({ error: "Registration failed" }, { status: 500 });
  }
}
