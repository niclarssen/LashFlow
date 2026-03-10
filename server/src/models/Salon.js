import mongoose from "mongoose";
import bcrypt from "bcryptjs";

const salonSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true, lowercase: true },
    passwordHash: { type: String, required: true },
    slug: { type: String, required: true, unique: true, lowercase: true },
    phone: { type: String }
  },
  { timestamps: true }
);

salonSchema.methods.setPassword = async function (password) {
  const salt = await bcrypt.genSalt(10);
  this.passwordHash = await bcrypt.hash(password, salt);
};

salonSchema.methods.validatePassword = async function (password) {
  return bcrypt.compare(password, this.passwordHash);
};

export default mongoose.model("Salon", salonSchema);
