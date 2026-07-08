import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import Product from "@/lib/models/Product";
import Bill, { IBillItem } from "@/lib/models/Bill";
import Customer from "@/lib/models/Customer";
import StockMovement from "@/lib/models/StockMovement";
import { getSessionUser } from "@/lib/session";

async function nextInvoiceNumber(shopId: string) {
  const last = await Bill.findOne({ shopId }).sort({ createdAt: -1 }).lean<{ invoiceNumber: string } | null>();
  const lastNum = last ? parseInt(last.invoiceNumber.split("-")[1] || "0", 10) : 0;
  return `AK-${String(lastNum + 1).padStart(6, "0")}`;
}

export async function POST(req: NextRequest) {
  const user = getSessionUser(req);
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  await connectDB();

  const body = await req.json();
  const {
    customerName,
    customerPhone,
    vehicleNumber,
    items,
    discount = 0,
    paymentMethod,
    amountPaid,
  } = body;

  if (!customerName || !items?.length || !paymentMethod) {
    return NextResponse.json(
      { error: "customerName, items and paymentMethod are required" },
      { status: 400 }
    );
  }

  const productIds = items.map((item: { productId: string }) => item.productId);
  const products = await Product.find({ _id: { $in: productIds }, shopId: user.shopId });
  const productMap = new Map(products.map((product) => [product._id.toString(), product]));

  const billItems: IBillItem[] = [];
  let subtotal = 0;
  let gstAmount = 0;

  for (const line of items as { productId: string; quantity: number }[]) {
    const product = productMap.get(line.productId);
    if (!product) {
      return NextResponse.json({ error: `Product ${line.productId} not found` }, { status: 404 });
    }
    if (product.quantity < line.quantity) {
      return NextResponse.json(
        { error: `Insufficient stock for ${product.name}. Only ${product.quantity} left.` },
        { status: 409 }
      );
    }

    const lineSubtotal = product.sellingPrice * line.quantity;
    const lineGst = (lineSubtotal * product.gstPercent) / 100;

    billItems.push({
      productId: product._id.toString(),
      name: product.name,
      quantity: line.quantity,
      rate: product.sellingPrice,
      gstPercent: product.gstPercent,
      total: lineSubtotal + lineGst,
    });

    subtotal += lineSubtotal;
    gstAmount += lineGst;
  }

  const grandTotal = Math.max(subtotal + gstAmount - discount, 0);
  const balanceDue = Math.max(grandTotal - (amountPaid ?? grandTotal), 0);

  for (const line of items as { productId: string; quantity: number }[]) {
    await Product.updateOne({ _id: line.productId }, { $inc: { quantity: -line.quantity } });
    await StockMovement.create({
      shopId: user.shopId,
      productId: line.productId,
      type: "sale",
      quantityChange: -line.quantity,
      createdBy: user.id,
    });
  }

  const invoiceNumber = await nextInvoiceNumber(user.shopId);

  const bill = await Bill.create({
    shopId: user.shopId,
    invoiceNumber,
    customerName,
    customerPhone,
    vehicleNumber,
    items: billItems,
    subtotal,
    discount,
    gstAmount,
    grandTotal,
    paymentMethod,
    amountPaid: amountPaid ?? grandTotal,
    balanceDue,
    createdBy: user.id,
  });

  if (customerPhone) {
    await Customer.findOneAndUpdate(
      { shopId: user.shopId, phone: customerPhone },
      {
        $setOnInsert: { name: customerName, phone: customerPhone },
        $set: { vehicleNumber },
        $inc: { pendingAmount: balanceDue, rewardPoints: Math.floor(grandTotal / 100) },
      },
      { upsert: true }
    );
  }

  return NextResponse.json({ bill }, { status: 201 });
}

export async function GET(req: NextRequest) {
  const user = getSessionUser(req);
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  await connectDB();
  const bills = await Bill.find({ shopId: user.shopId }).sort({ createdAt: -1 }).limit(50);
  return NextResponse.json({ bills });
}