import { Router } from "express";
import Salon from "../models/Salon.js";
import { issueToken } from "../middleware/auth.js";

const router = Router();

router.post("/register", async (req, res) => {
  const { name, email, password, slug, phone } = req.body;
  if (!name || !email || !password || !slug) {
    return res.status(400).json({ error: "missing_fields" });
  }
  const exists = await Salon.findOne({ $or: [{ email }, { slug }] });
  if (exists) return res.status(409).json({ error: "conflict" });
  const salon = new Salon({ name, email, passwordHash: "", slug, phone });
  await salon.setPassword(password);
  await salon.save();
  const token = issueToken({ salonId: salon._id.toString() });
  res.json({ token, salon: { id: salon._id, name, email, slug, phone } });
});

router.post("/login", async (req, res) => {
  const { email, password } = req.body;
  const salon = await Salon.findOne({ email });
  if (!salon) return res.status(401).json({ error: "invalid_credentials" });
  const valid = await salon.validatePassword(password);
  if (!valid) return res.status(401).json({ error: "invalid_credentials" });
  const token = issueToken({ salonId: salon._id.toString() });
  res.json({
    token,
    salon: { id: salon._id, name: salon.name, email: salon.email, slug: salon.slug }
  });
});

export default router;
