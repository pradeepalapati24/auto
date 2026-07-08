import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import Supplier from "@/lib/models/Supplier";
import { getSessionUser } from "@/lib/session";

type RouteContext = { params: Promise<{ id: string }> };

export async function PUT(req: NextRequest, { params }: RouteContext) {
  const user = getSessionUser(req);
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await params;
  await connectDB();
  const body = await req.json();
  const supplier = await Supplier.findOneAndUpdate({ _id: id, shopId: user.shopId }, { $set: body }, { new: true });
  if (!supplier) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json({ supplier });
}

export async function DELETE(req: NextRequest, { params }: RouteContext) {
  const user = getSessionUser(req);
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await params;
  await connectDB();
  const result = await Supplier.findOneAndDelete({ _id: id, shopId: user.shopId });
  if (!result) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json({ success: true });
}