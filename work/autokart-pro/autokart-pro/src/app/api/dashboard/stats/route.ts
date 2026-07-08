import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import Bill from "@/lib/models/Bill";
import type { IBillItem } from "@/lib/models/Bill";
import Product from "@/lib/models/Product";
import Customer from "@/lib/models/Customer";
import { DEMO_USER } from "@/lib/auth";
import { getSessionUser } from "@/lib/session";

function demoStats() {
  return {
    todaySales: 16800,
    todayProfit: 4200,
    monthSales: 89400,
    monthProfit: 21100,
    productCount: 12,
    customerCount: 24,
    pendingPayments: 6200,
    inventoryValue: 143000,
    lowStockCount: 3,
    outOfStockCount: 1,
    lowStockProducts: [
      { _id: "demo-1", name: "Engine Oil Filter", quantity: 2, minStock: 5 },
      { _id: "demo-2", name: "Brake Pads", quantity: 4, minStock: 6 },
      { _id: "demo-3", name: "Wiper Blade", quantity: 1, minStock: 5 },
    ],
  };
}

export async function GET(req: NextRequest) {
  const user = getSessionUser(req);
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (process.env.DEMO_MODE === "true" && user.id === DEMO_USER.id) {
    return NextResponse.json(demoStats());
  }

  await connectDB();

  const startOfToday = new Date();
  startOfToday.setHours(0, 0, 0, 0);

  const startOfMonth = new Date();
  startOfMonth.setDate(1);
  startOfMonth.setHours(0, 0, 0, 0);

  const [todayBills, monthBills, products, customerCount] = await Promise.all([
    Bill.find({ shopId: user.shopId, createdAt: { $gte: startOfToday } }),
    Bill.find({ shopId: user.shopId, createdAt: { $gte: startOfMonth } }),
    Product.find({ shopId: user.shopId }),
    Customer.countDocuments({ shopId: user.shopId }),
  ]);

  const sum = (bills: typeof todayBills, field: "grandTotal") =>
    bills.reduce((acc, b) => acc + (b[field] || 0), 0);

  const productCostMap = new Map(products.map((p) => [p._id.toString(), p.purchasePrice]));
  const profitFor = (bills: typeof todayBills) =>
    bills.reduce((acc, b) => {
      const billProfit = b.items.reduce((sum: number, item: IBillItem) => {
        const cost = productCostMap.get(item.productId) ?? 0;
        return sum + (item.rate - cost) * item.quantity;
      }, 0);
      return acc + billProfit;
    }, 0);

  const lowStock = products.filter((p) => p.quantity > 0 && p.quantity <= p.minStock);
  const outOfStock = products.filter((p) => p.quantity === 0);
  const inventoryValue = products.reduce((acc, p) => acc + p.purchasePrice * p.quantity, 0);
  const pendingPayments = await Customer.aggregate([
    { $match: { shopId: user.shopId } },
    { $group: { _id: null, total: { $sum: "$pendingAmount" } } },
  ]);

  return NextResponse.json({
    todaySales: sum(todayBills, "grandTotal"),
    todayProfit: profitFor(todayBills),
    monthSales: sum(monthBills, "grandTotal"),
    monthProfit: profitFor(monthBills),
    productCount: products.length,
    customerCount,
    pendingPayments: pendingPayments[0]?.total ?? 0,
    inventoryValue,
    lowStockCount: lowStock.length,
    outOfStockCount: outOfStock.length,
    lowStockProducts: lowStock.slice(0, 5),
  });
}
