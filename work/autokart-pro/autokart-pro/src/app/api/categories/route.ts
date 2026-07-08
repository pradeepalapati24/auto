import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import Category from "@/lib/models/Category";
import { getSessionUser } from "@/lib/session";

const DEFAULT_CATEGORIES = [
  "Tyres", "Seat Covers", "Alloy Wheels", "Engine Oil", "Battery", "Horn",
  "LED Lights", "Fog Lamps", "Mirrors", "Car Mats", "Helmets",
  "Cleaning Products", "Car Perfumes", "Accessories", "Bike Accessories",
];

export async function GET(req: NextRequest) {
  const user = getSessionUser(req);
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  await connectDB();
  let categories = await Category.find({ shopId: user.shopId }).sort({ name: 1 });

  // Seed defaults on first visit so a new shop isn't starting from an empty list.
  if (categories.length === 0) {
    await Category.insertMany(
      DEFAULT_CATEGORIES.map((name) => ({ shopId: user.shopId, name }))
    );
    categories = await Category.find({ shopId: user.shopId }).sort({ name: 1 });
  }

  return NextResponse.json({ categories });
}

export async function POST(req: NextRequest) {
  const user = getSessionUser(req);
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  await connectDB();
  const { name } = await req.json();
  if (!name?.trim()) {
    return NextResponse.json({ error: "Category name is required" }, { status: 400 });
  }

  const category = await Category.create({ shopId: user.shopId, name: name.trim() });
  return NextResponse.json({ category }, { status: 201 });
}
