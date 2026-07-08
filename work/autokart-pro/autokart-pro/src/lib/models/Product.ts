import { Schema, models, model } from "mongoose";

export interface IProduct {
  _id: string;
  shopId: string;

  name: string;
  brand?: string;
  category: string;
  vehicleCompatibility?: string;
  description?: string;

  images: string[];

  purchasePrice: number;
  sellingPrice: number;
  mrp: number;
  gstPercent: number;

  supplierId?: string;
  barcode?: string;
  sku?: string;

  quantity: number;
  minStock: number;
  warranty?: string;
  location?: string;
  notes?: string;

  isFavorite: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const ProductSchema = new Schema<IProduct>(
  {
    shopId: { type: String, required: true, index: true },

    name: { type: String, required: true, trim: true },
    brand: String,
    category: { type: String, required: true },
    vehicleCompatibility: String,
    description: String,

    images: { type: [String], default: [] },

    purchasePrice: { type: Number, required: true, default: 0 },
    sellingPrice: { type: Number, required: true, default: 0 },
    mrp: { type: Number, default: 0 },
    gstPercent: { type: Number, default: 18 },

    supplierId: String,
    barcode: { type: String, index: true },
    sku: { type: String, index: true },

    quantity: { type: Number, required: true, default: 0 },
    minStock: { type: Number, required: true, default: 5 },
    warranty: String,
    location: String,
    notes: String,

    isFavorite: { type: Boolean, default: false },
  },
  { timestamps: true }
);

ProductSchema.index({ shopId: 1, name: "text", brand: "text", sku: "text" });

// Virtual: profit per unit — computed on the fly, not stored, so it always
// reflects the current prices without needing a migration if prices change.
ProductSchema.virtual("profit").get(function (this: IProduct) {
  return this.sellingPrice - this.purchasePrice;
});

ProductSchema.set("toJSON", { virtuals: true });

export default models.Product || model<IProduct>("Product", ProductSchema);
