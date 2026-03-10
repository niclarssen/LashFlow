import mongoose from "mongoose";

const appointmentSchema = new mongoose.Schema(
  {
    salonId: { type: mongoose.Schema.Types.ObjectId, ref: "Salon", index: true },
    clientId: { type: mongoose.Schema.Types.ObjectId, ref: "Client", required: true },
    serviceId: { type: mongoose.Schema.Types.ObjectId, ref: "Service", required: true },
    professionalId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Professional",
      required: true
    },
    date: { type: Date, required: true },
    durationMin: { type: Number, required: true },
    status: { type: String, enum: ["scheduled", "cancelled", "done"], default: "scheduled" }
  },
  { timestamps: true }
);

appointmentSchema.index({ professionalId: 1, date: 1 });

export default mongoose.model("Appointment", appointmentSchema);
