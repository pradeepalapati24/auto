import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import Supplier from "@/lib/models/Supplier";
import { getSessionUser } from "@/lib/session";

export async function GET(req: NextRequest) {
  const user = getSessionUser(req);
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  await connectDB();
  const suppliers = await Supplier.find({ shopId: user.shopId }).sort({ createdAt: -1 }).lean();
  return NextResponse.json({ suppliers });
}

export async function POST(req: NextRequest) {
  const user = getSessionUser(req);
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  await connectDB();
  const body = await req.json();
  if (!body.name) return NextResponse.json({ error: "Supplier name is required" }, { status: 400 });
  const supplier = await Supplier.create({ ...body, shopId: user.shopId });
  return NextResponse.json({ supplier }, { status: 201 });
}
