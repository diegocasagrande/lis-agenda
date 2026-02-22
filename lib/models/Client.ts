import mongoose, { Schema, Document } from "mongoose";

export interface IClient extends Document {
  name: string;
  lastName: string;
  birthDay?: number;
  birthMonth?: number;
  instagram?: string;
  cpf?: string;
  email?: string;
  phone?: string;
  createdAt: Date;
}

const ClientSchema = new Schema<IClient>({
  name: { type: String, required: true, trim: true },
  lastName: { type: String, required: true, trim: true },
  birthDay: { type: Number, min: 1, max: 31 },
  birthMonth: { type: Number, min: 1, max: 12 },
  instagram: { type: String, trim: true },
  cpf: { type: String, trim: true },
  email: { type: String, trim: true, lowercase: true },
  phone: { type: String, trim: true },
  createdAt: { type: Date, default: Date.now },
});

export default mongoose.models.Client || mongoose.model<IClient>("Client", ClientSchema);
