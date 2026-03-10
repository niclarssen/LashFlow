import mongoose from "mongoose";

const serviceSchema = new mongoose.Schema(
  {
    salonId: { type: mongoose.Schema.Types.ObjectId, ref: "Salon", index: true },
    name: { type: String, required: true },
    price: { type: Number, required: true },
    durationMin: { type: Number, required: true },
    hasMaintenance: { type: Boolean, default: false }
  },
  { timestamps: true }
);

export default mongoose.model("Service", serviceSchema);
