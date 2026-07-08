import { Schema, models, model } from "mongoose";

export interface IStockMovement {
  _id: string;
  shopId: string;
  productId: string;
  type: "sale" | "purchase" | "manual_increase" | "manual_decrease" | "audit";
  quantityChange: number; // negative for decreases
  reason?: string;
  referenceId?: string; // billId or purchaseOrderId
  createdBy: string;
  createdAt: Date;
}

const StockMovementSchema = new Schema<IStockMovement>(
  {
    shopId: { type: String, required: true, index: true },
    productId: { type: String, required: true, index: true },
    type: {
      type: String,
      enum: ["sale", "purchase", "manual_increase", "manual_decrease", "audit"],
      required: true,
    },
    quantityChange: { type: Number, required: true },
    reason: String,
    referenceId: String,
    createdBy: { type: String, required: true },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

export default models.StockMovement ||
  model<IStockMovement>("StockMovement", StockMovementSchema);
