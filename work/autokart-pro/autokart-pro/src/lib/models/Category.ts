import { Schema, models, model } from "mongoose";

export interface ICategory {
  _id: string;
  shopId: string;
  name: string;
  createdAt: Date;
}

const CategorySchema = new Schema<ICategory>(
  {
    shopId: { type: String, required: true, index: true },
    name: { type: String, required: true, trim: true },
  },
  { timestamps: true }
);

CategorySchema.index({ shopId: 1, name: 1 }, { unique: true });

export default models.Category || model<ICategory>("Category", CategorySchema);
