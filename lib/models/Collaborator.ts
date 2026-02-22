import mongoose, { Schema, Document } from "mongoose";

export interface ICollaborator extends Document {
  name: string;
  lastName: string;
  birthDay?: number;
  birthMonth?: number;
  instagram?: string;
  cpf?: string;
  email?: string;
  phone?: string;
  active: boolean;
  createdAt: Date;
}

const CollaboratorSchema = new Schema<ICollaborator>({
  name: { type: String, required: true, trim: true },
  lastName: { type: String, required: true, trim: true },
  birthDay: { type: Number, min: 1, max: 31 },
  birthMonth: { type: Number, min: 1, max: 12 },
  instagram: { type: String, trim: true },
  cpf: { type: String, trim: true },
  email: { type: String, trim: true, lowercase: true },
  phone: { type: String, trim: true },
  active: { type: Boolean, default: true },
  createdAt: { type: Date, default: Date.now },
});

export default mongoose.models.Collaborator || mongoose.model<ICollaborator>("Collaborator", CollaboratorSchema);
