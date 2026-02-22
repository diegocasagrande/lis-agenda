import mongoose, { Schema, Document, Types } from "mongoose";

export interface IAppointment extends Document {
  client: Types.ObjectId;
  service: Types.ObjectId;
  collaborator: Types.ObjectId;
  date: Date;
  startTime: string;
  endTime: string;
  notes?: string;
  status: "scheduled" | "completed" | "cancelled";
  createdAt: Date;
}

const AppointmentSchema = new Schema<IAppointment>({
  client: { type: Schema.Types.ObjectId, ref: "Client", required: true },
  service: { type: Schema.Types.ObjectId, ref: "Service", required: true },
  collaborator: { type: Schema.Types.ObjectId, ref: "Collaborator", required: true },
  date: { type: Date, required: true },
  startTime: { type: String, required: true },
  endTime: { type: String, required: true },
  notes: { type: String, trim: true },
  status: {
    type: String,
    enum: ["scheduled", "completed", "cancelled"],
    default: "scheduled",
  },
  createdAt: { type: Date, default: Date.now },
});

AppointmentSchema.index({ date: 1, collaborator: 1 });
AppointmentSchema.index({ date: 1 });

export default mongoose.models.Appointment || mongoose.model<IAppointment>("Appointment", AppointmentSchema);
