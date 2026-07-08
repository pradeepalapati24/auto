import { NextRequest } from "next/server";
import { DEMO_USER, verifyToken, SessionUser } from "./auth";

export function getSessionUser(req: NextRequest): SessionUser | null {
  if (process.env.DEMO_MODE === "true") return DEMO_USER;
  const token = req.cookies.get("autokart_token")?.value;
  if (!token) return null;
  return verifyToken(token);
}
