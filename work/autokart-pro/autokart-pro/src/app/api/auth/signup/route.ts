import { NextRequest, NextResponse } from "next/server";
import { signToken, type SessionUser } from "@/lib/auth";
import { supabase } from "@/lib/supabase";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { email, password, shopName, ownerName, phone } = body;

    if (!email || !password || !shopName || !ownerName) {
      return NextResponse.json(
        { error: "email, password, shopName and ownerName are required" },
        { status: 400 }
      );
    }

    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          shopName,
          ownerName,
          phone,
          role: "owner",
        },
      },
    });

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }

    if (!data.user) {
      return NextResponse.json(
        {
          error:
            "Account created, but sign-in requires email confirmation in Supabase. Disable email confirmation or confirm the email, then log in.",
        },
        { status: 202 }
      );
    }

    const profile = data.user.user_metadata ?? {};
    const user: SessionUser = {
      id: data.user.id,
      email: data.user.email ?? email.toLowerCase(),
      name: profile.ownerName ?? ownerName,
      role: "owner",
      shopId: profile.shopId ?? data.user.id,
      shopName: profile.shopName ?? shopName,
    };

    const token = signToken(user);

    const res = NextResponse.json({
      user,
    });

    res.cookies.set("autokart_token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 60 * 60 * 24 * 30,
      path: "/",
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
