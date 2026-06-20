import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import {
  createAuthUser,
  findUserByEmail,
  findUserById,
  findUserByPhone,
  updateAuthUser,
  type AuthUser,
} from "@/lib/auth-store";
import { getSession } from "@/lib/session";
import type { UserRole } from "@prisma/client";

export type { AuthUser };

async function isDbAvailable(): Promise<boolean> {
  try {
    await prisma.$queryRaw`SELECT 1`;
    return true;
  } catch {
    return false;
  }
}

export async function getAuthUser() {
  const session = await getSession();
  if (!session) return null;

  if (await isDbAvailable()) {
    try {
      return await prisma.user.findUnique({
        where: { id: session.userId },
        include: { freelancerProfile: true },
      });
    } catch {
      // fall through to in-memory
    }
  }

  return findUserById(session.userId);
}

export async function registerUser(data: {
  email: string;
  password: string;
  name?: string;
  phone?: string;
}): Promise<AuthUser> {
  const email = data.email.toLowerCase();

  if (await isDbAvailable()) {
    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) throw new Error("EMAIL_EXISTS");

    const passwordHash = await bcrypt.hash(data.password, 10);
    const user = await prisma.user.create({
      data: {
        email,
        passwordHash,
        name: data.name ?? email.split("@")[0],
        phone: data.phone ?? null,
      },
    });
    return user as AuthUser;
  }

  const existingMem = await findUserByEmail(email);
  if (existingMem) throw new Error("EMAIL_EXISTS");
  return createAuthUser(data);
}

export async function loginWithEmail(
  email: string,
  password: string
): Promise<AuthUser | null> {
  const normalized = email.toLowerCase();

  if (await isDbAvailable()) {
    try {
      const user = await prisma.user.findUnique({ where: { email: normalized } });
      if (!user?.passwordHash || user.isSuspended) return null;
      const valid = await bcrypt.compare(password, user.passwordHash);
      return valid ? (user as AuthUser) : null;
    } catch {
      // fall through
    }
  }

  const user = await findUserByEmail(normalized);
  if (!user?.passwordHash || user.isSuspended) return null;
  const valid = await bcrypt.compare(password, user.passwordHash);
  return valid ? user : null;
}

export async function loginOrCreateWithPhone(phone: string): Promise<AuthUser> {
  const normalized = phone.replace(/\s+/g, "");

  if (await isDbAvailable()) {
    try {
      let user = await prisma.user.findUnique({ where: { phone: normalized } });
      if (!user) {
        user = await prisma.user.create({
          data: {
            email: `${normalized}@phone.craftlink.local`,
            phone: normalized,
            phoneVerified: true,
            name: `User ${normalized.slice(-4)}`,
          },
        });
      } else {
        user = await prisma.user.update({
          where: { id: user.id },
          data: { phoneVerified: true },
        });
      }
      return user as AuthUser;
    } catch {
      // fall through
    }
  }

  let user = await findUserByPhone(normalized);
  if (!user) {
    user = await createAuthUser({
      email: `${normalized}@phone.craftlink.local`,
      password: Math.random().toString(36),
      phone: normalized,
    });
    await updateAuthUser(user.id, { phoneVerified: true });
    user = (await findUserById(user.id))!;
  } else {
    await updateAuthUser(user.id, { phoneVerified: true });
    user = (await findUserById(user.id))!;
  }
  return user;
}

export async function setUserRole(userId: string, role: UserRole) {
  if (await isDbAvailable()) {
    try {
      const data: { role: UserRole; freelancerStatus?: "PENDING" } = { role };
      if (role === "FREELANCER") data.freelancerStatus = "PENDING";
      return await prisma.user.update({ where: { id: userId }, data });
    } catch {
      // fall through
    }
  }
  return updateAuthUser(userId, {
    role,
    freelancerStatus: role === "FREELANCER" ? "PENDING" : undefined,
  });
}

export async function requireAuth() {
  const user = await getAuthUser();
  if (!user) throw new Error("UNAUTHORIZED");
  if ("isSuspended" in user && user.isSuspended) throw new Error("SUSPENDED");
  return user;
}

export async function requireAdmin() {
  const user = await requireAuth();
  if (user.role !== "ADMIN") throw new Error("FORBIDDEN");
  return user;
}
