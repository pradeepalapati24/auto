import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import Product from "@/lib/models/Product";
import { DEMO_USER } from "@/lib/auth";
import { getSessionUser } from "@/lib/session";

const demoProducts = [
  {
    _id: "demo-101",
    name: "Premium Engine Oil",
    brand: "Castrol",
    category: "Lubricants",
    vehicleCompatibility: "Universal",
    mrp: 899,
    sellingPrice: 799,
    purchasePrice: 620,
    quantity: 8,
    minStock: 5,
    isFavorite: true,
  },
  {
    _id: "demo-102",
    name: "Alloy Wheel Cleaner",
    brand: "3M",
    category: "Cleaning",
    vehicleCompatibility: "Universal",
    mrp: 499,
    sellingPrice: 449,
    purchasePrice: 300,
    quantity: 15,
    minStock: 6,
  },
  {
    _id: "demo-103",
    name: "LED Headlamp Kit",
    brand: "Philips",
    category: "Lighting",
    vehicleCompatibility: "H4 / H7",
    mrp: 2499,
    sellingPrice: 2199,
    purchasePrice: 1700,
    quantity: 4,
    minStock: 5,
  },
];

export async function GET(req: NextRequest) {
  const user = getSessionUser(req);
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  if (process.env.DEMO_MODE === "true" && user.id === DEMO_USER.id) {
    const { searchParams } = new URL(req.url);
    const q = searchParams.get("q")?.toLowerCase() ?? "";
    const products = demoProducts.filter((p) =>
      !q || [p.name, p.brand, p.category, p.vehicleCompatibility].some((value) => value?.toLowerCase().includes(q))
    );
    return NextResponse.json({ products });
  }

  await connectDB();

  const { searchParams } = new URL(req.url);
  const q = searchParams.get("q");
  const category = searchParams.get("category");
  const lowStockOnly = searchParams.get("lowStock") === "true";

  const filter: Record<string, unknown> = { shopId: user.shopId };
  if (category) filter.category = category;
  if (q) {
    filter.$or = [
      { name: { $regex: q, $options: "i" } },
      { brand: { $regex: q, $options: "i" } },
      { sku: { $regex: q, $options: "i" } },
      { barcode: { $regex: q, $options: "i" } },
      { vehicleCompatibility: { $regex: q, $options: "i" } },
    ];
  }

  let products = await Product.find(filter).sort({ createdAt: -1 }).lean();

  if (lowStockOnly) {
    products = products.filter((p) => p.quantity <= p.minStock);
  }

  return NextResponse.json({ products });
}

export async function POST(req: NextRequest) {
  const user = getSessionUser(req);
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (process.env.DEMO_MODE === "true" && user.id === DEMO_USER.id) {
    const body = await req.json();
    return NextResponse.json({ product: { _id: `demo-${Date.now()}`, ...body } }, { status: 201 });
  }

  await connectDB();
  const body = await req.json();

  if (!body.name || !body.category) {
    return NextResponse.json(
      { error: "Product name and category are required" },
      { status: 400 }
    );
  }

  const product = await Product.create({ ...body, shopId: user.shopId });
  return NextResponse.json({ product }, { status: 201 });
}
