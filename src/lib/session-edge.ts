import { SignJWT, jwtVerify } from "jose";

export const SESSION_COOKIE = "craftlink-session";

const SECRET = new TextEncoder().encode(
  process.env.AUTH_SECRET ?? "craftlink-dev-secret-change-in-production"
);

export type SessionPayload = {
  userId: string;
  email: string;
  role?: string;
};

export async function createSessionToken(payload: SessionPayload): Promise<string> {
  return new SignJWT({ ...payload })
    .setProtectedHeader({ alg: "HS256" })
    .setExpirationTime("7d")
    .setIssuedAt()
    .sign(SECRET);
}

export async function verifySessionToken(
  token: string
): Promise<SessionPayload | null> {
  try {
    const { payload } = await jwtVerify(token, SECRET);
    return {
      userId: payload.userId as string,
      email: payload.email as string,
      role: payload.role as string | undefined,
    };
  } catch {
    return null;
  }
}
