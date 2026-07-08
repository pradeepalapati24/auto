import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

const JWT_SECRET =
  process.env.JWT_SECRET || "autokart-demo-secret-for-preview-deployments";

export type SessionUser = {
  id: string;
  email: string;
  name: string;
  role: "owner" | "manager" | "employee" | "cashier";
  shopId: string;
  shopName: string;
};

export const DEMO_USER: SessionUser = {
  id: "demo-user",
  email: "demo@autokart.local",
  name: "Demo Owner",
  role: "owner",
  shopId: "demo-shop",
  shopName: "AutoKart Demo Shop",
};

export async function hashPassword(plain: string) {
  return bcrypt.hash(plain, 10);
}

export async function verifyPassword(plain: string, hashed: string) {
  return bcrypt.compare(plain, hashed);
}

export function signToken(user: SessionUser) {
  return jwt.sign(user, JWT_SECRET, { expiresIn: "30d" });
}

export function verifyToken(token: string): SessionUser | null {
  try {
    return jwt.verify(token, JWT_SECRET) as SessionUser;
  } catch {
    return null;
  }
}

// Role hierarchy used for simple permission checks across API routes.
const ROLE_RANK: Record<SessionUser["role"], number> = {
  cashier: 0,
  employee: 1,
  manager: 2,
  owner: 3,
};

export function hasRole(user: SessionUser, minimumRole: SessionUser["role"]) {
  return ROLE_RANK[user.role] >= ROLE_RANK[minimumRole];
}
