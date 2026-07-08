import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import Product from "@/lib/models/Product";
import Purchase, { IPurchaseItem } from "@/lib/models/Purchase";
import StockMovement from "@/lib/models/StockMovement";
import { getSessionUser } from "@/lib/session";

async function nextPurchaseNumber(shopId: string) {
  const last = await Purchase.findOne({ shopId }).sort({ createdAt: -1 }).lean<{ invoiceNumber: string } | null>();
  const lastNum = last ? parseInt(last.invoiceNumber.split("-")[1] || "0", 10) : 0;
  return `PO-${String(lastNum + 1).padStart(6, "0")}`;
}

export async function GET(req: NextRequest) {
  const user = getSessionUser(req);
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  await connectDB();
  const purchases = await Purchase.find({ shopId: user.shopId }).sort({ createdAt: -1 }).limit(50);
  return NextResponse.json({ purchases });
}

export async function POST(req: NextRequest) {
  const user = getSessionUser(req);
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  await connectDB();
  const body = await req.json();
  const { supplierId, supplierName, items, paymentMethod = "cash", billDate } = body;

  if (!supplierName || !items?.length) {
    return NextResponse.json({ error: "supplierName and items are required" }, { status: 400 });
  }

  const productIds = items.map((item: { productId: string }) => item.productId);
  const products = await Product.find({ _id: { $in: productIds }, shopId: user.shopId });
  const productMap = new Map(products.map((product) => [product._id.toString(), product]));

  const purchaseItems: IPurchaseItem[] = [];
  let subtotal = 0;
  let gstAmount = 0;

  for (const line of items as { productId: string; quantity: number; price: number }[]) {
    const product = productMap.get(line.productId);
    if (!product) {
      return NextResponse.json({ error: `Product ${line.productId} not found` }, { status: 404 });
    }

    const lineTotal = line.quantity * line.price;
    const lineGst = (lineTotal * product.gstPercent) / 100;

    purchaseItems.push({
      productId: product._id.toString(),
      name: product.name,
      quantity: line.quantity,
      price: line.price,
      total: lineTotal + lineGst,
    });

    subtotal += lineTotal;
    gstAmount += lineGst;
  }

  const totalAmount = subtotal + gstAmount;
  const invoiceNumber = await nextPurchaseNumber(user.shopId);

  const purchase = await Purchase.create({
    shopId: user.shopId,
    supplierId,
    supplierName,
    invoiceNumber,
    billDate: billDate ? new Date(billDate) : new Date(),
    items: purchaseItems,
    subtotal,
    gstAmount,
    totalAmount,
    paymentMethod,
    createdBy: user.id,
  });

  for (const line of items as { productId: string; quantity: number }[]) {
    await Product.updateOne({ _id: line.productId }, { $inc: { quantity: line.quantity } });
    await StockMovement.create({
      shopId: user.shopId,
      productId: line.productId,
      type: "purchase",
      quantityChange: line.quantity,
      reason: `Purchase ${invoiceNumber}`,
      referenceId: purchase._id.toString(),
      createdBy: user.id,
    });
  }

  return NextResponse.json({ purchase }, { status: 201 });
}
