import mongoose, { Schema, Document } from "mongoose";

export interface IService extends Document {
  name: string;
  description: string;
  price: number;
  durationMinutes: number;
  active: boolean;
}

const ServiceSchema = new Schema<IService>({
  name: { type: String, required: true, trim: true },
  description: { type: String, trim: true, default: "" },
  price: { type: Number, required: true, min: 0 },
  durationMinutes: { type: Number, required: true, min: 1 },
  active: { type: Boolean, default: true },
});

export default mongoose.models.Service || mongoose.model<IService>("Service", ServiceSchema);
