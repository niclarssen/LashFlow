import mongoose from "mongoose";

const professionalSchema = new mongoose.Schema(
  {
    salonId: { type: mongoose.Schema.Types.ObjectId, ref: "Salon", index: true },
    name: { type: String, required: true },
    email: { type: String },
    phone: { type: String },
    workingHours: {
      start: { type: String, default: "09:00" },
      end: { type: String, default: "18:00" }
    }
  },
  { timestamps: true }
);

export default mongoose.model("Professional", professionalSchema);
