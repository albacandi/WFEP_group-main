/** In-memory user store when database is unavailable */

import type { UserRole } from "@prisma/client";
import bcrypt from "bcryptjs";

export type AuthUser = {
  id: string;
  email: string;
  phone?: string | null;
  phoneVerified: boolean;
  passwordHash?: string | null;
  name?: string | null;
  role?: UserRole | null;
  avatarUrl?: string | null;
  isSuspended: boolean;
  freelancerStatus?: "PENDING" | "APPROVED" | "SUSPENDED" | null;
};

const usersById = new Map<string, AuthUser>();
const usersByEmail = new Map<string, string>();
const usersByPhone = new Map<string, string>();

export async function createAuthUser(data: {
  email: string;
  password: string;
  name?: string;
  phone?: string;
}): Promise<AuthUser> {
  const id = `user-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  const passwordHash = await bcrypt.hash(data.password, 10);
  const user: AuthUser = {
    id,
    email: data.email.toLowerCase(),
    phone: data.phone ?? null,
    phoneVerified: false,
    passwordHash,
    name: data.name ?? data.email.split("@")[0],
    role: null,
    isSuspended: false,
    freelancerStatus: null,
  };
  usersById.set(id, user);
  usersByEmail.set(user.email, id);
  if (user.phone) usersByPhone.set(user.phone, id);
  return user;
}

export async function findUserByEmail(email: string): Promise<AuthUser | null> {
  const id = usersByEmail.get(email.toLowerCase());
  return id ? (usersById.get(id) ?? null) : null;
}

export async function findUserByPhone(phone: string): Promise<AuthUser | null> {
  const normalized = phone.replace(/\s+/g, "");
  const id = usersByPhone.get(normalized);
  return id ? (usersById.get(id) ?? null) : null;
}

export async function findUserById(id: string): Promise<AuthUser | null> {
  return usersById.get(id) ?? null;
}

export async function updateAuthUser(
  id: string,
  data: Partial<Pick<AuthUser, "role" | "name" | "phone" | "phoneVerified" | "freelancerStatus" | "isSuspended">>
): Promise<AuthUser | null> {
  const user = usersById.get(id);
  if (!user) return null;
  const updated = { ...user, ...data };
  usersById.set(id, updated);
  return updated;
}

export function listAuthUsers(): AuthUser[] {
  return Array.from(usersById.values());
}

export async function verifyPassword(user: AuthUser, password: string): Promise<boolean> {
  if (!user.passwordHash) return false;
  return bcrypt.compare(password, user.passwordHash);
}

/** Seed a demo admin account */
export async function ensureDemoAdmin() {
  const existing = await findUserByEmail("admin@craftlink.demo");
  if (existing) return existing;
  const admin = await createAuthUser({
    email: "admin@craftlink.demo",
    password: "admin123",
    name: "Admin",
  });
  await updateAuthUser(admin.id, { role: "ADMIN" });
  return findUserById(admin.id);
}
