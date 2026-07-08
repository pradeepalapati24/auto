import { cookies } from "next/headers";
import { DEMO_USER, verifyToken, SessionUser } from "./auth";

export async function getCurrentUser(): Promise<SessionUser | null> {
  if (process.env.DEMO_MODE === "true") return DEMO_USER;
  const cookieStore = await cookies();
  const token = cookieStore.get("autokart_token")?.value;
  if (!token) return null;
  return verifyToken(token);
}
