import mongoose from "mongoose";

const lashMapSchema = new mongoose.Schema(
  {
    map: { type: String }
  },
  { _id: false }
);

const clientSchema = new mongoose.Schema(
  {
    salonId: { type: mongoose.Schema.Types.ObjectId, ref: "Salon", index: true },
    name: { type: String, required: true },
    phone: { type: String },
    email: { type: String },
    notes: { type: String },
    lashMapping: lashMapSchema
  },
  { timestamps: true }
);

export default mongoose.model("Client", clientSchema);
