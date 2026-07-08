import { Schema, models, model } from "mongoose";

export interface IBillItem {
  productId: string;
  name: string;
  quantity: number;
  rate: number;
  gstPercent: number;
  total: number;
}

export interface IBill {
  _id: string;
  shopId: string;
  invoiceNumber: string;

  customerName: string;
  customerPhone?: string;
  vehicleNumber?: string;
  customerId?: string;

  items: IBillItem[];

  subtotal: number;
  discount: number;
  gstAmount: number;
  grandTotal: number;

  paymentMethod: "cash" | "upi" | "card" | "credit" | "split";
  amountPaid: number;
  balanceDue: number;

  createdBy: string;
  createdAt: Date;
}

const BillItemSchema = new Schema<IBillItem>(
  {
    productId: { type: String, required: true },
    name: { type: String, required: true },
    quantity: { type: Number, required: true },
    rate: { type: Number, required: true },
    gstPercent: { type: Number, required: true },
    total: { type: Number, required: true },
  },
  { _id: false }
);

const BillSchema = new Schema<IBill>(
  {
    shopId: { type: String, required: true, index: true },
    invoiceNumber: { type: String, required: true },

    customerName: { type: String, required: true },
    customerPhone: String,
    vehicleNumber: String,
    customerId: String,

    items: { type: [BillItemSchema], required: true },

    subtotal: { type: Number, required: true },
    discount: { type: Number, default: 0 },
    gstAmount: { type: Number, required: true },
    grandTotal: { type: Number, required: true },

    paymentMethod: {
      type: String,
      enum: ["cash", "upi", "card", "credit", "split"],
      required: true,
    },
    amountPaid: { type: Number, required: true },
    balanceDue: { type: Number, default: 0 },

    createdBy: { type: String, required: true },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

BillSchema.index({ shopId: 1, invoiceNumber: 1 }, { unique: true });

export default models.Bill || model<IBill>("Bill", BillSchema);
