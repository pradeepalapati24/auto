import { NextRequest, NextResponse } from "next/server";
import { supabase, supabaseConfigured } from "@/lib/supabase";
import { signToken, type SessionUser, DEMO_USER } from "@/lib/auth";

export async function POST(req: NextRequest) {
  try {
    const { email, password, rememberMe } = await req.json();

    if (!email || !password) {
      return NextResponse.json(
        { error: "Email and password are required" },
        { status: 400 }
      );
    }

    let user: SessionUser;

    if (supabaseConfigured && supabase) {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error || !data.user) {
        return NextResponse.json({ error: "Invalid email or password" }, { status: 401 });
      }

      const profile = data.user.user_metadata ?? {};
      user = {
        id: data.user.id,
        email: data.user.email ?? email.toLowerCase(),
        name: profile.ownerName ?? profile.full_name ?? data.user.email ?? "Owner",
        role: "owner",
        shopId: profile.shopId ?? data.user.id,
        shopName: profile.shopName ?? "AutoKart Shop",
      };
    } else {
      user = { ...DEMO_USER, email, name: "Demo Owner" };
    }

    const token = signToken(user);

    const res = NextResponse.json({
      user,
    });

    // "Remember me" controls how long the cookie survives; otherwise it's a session cookie.
    res.cookies.set("autokart_token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      ...(rememberMe ? { maxAge: 60 * 60 * 24 * 30 } : {}),
    });

    return res;
  } catch (err) {
    console.error(err);
    const message =
      err instanceof Error && /Supabase|fetch|network/i.test(err.message)
        ? "Supabase is unavailable right now. Check the project URL and API key."
        : "Something went wrong";
    return NextResponse.json({ error: message }, { status: 503 });
  }
}
