import { Router } from "express";
import Professional from "../models/Professional.js";
import Salon from "../models/Salon.js";
import { requireAuth } from "../middleware/auth.js";

const router = Router();

router.get("/public/:slug", async (req, res) => {
  const salon = await Salon.findOne({ slug: req.params.slug });
  if (!salon) return res.status(404).json({ error: "not_found" });
  const items = await Professional.find({ salonId: salon._id });
  res.json(items.map((p) => ({ id: p._id, name: p.name, workingHours: p.workingHours })));
});

router.use(requireAuth);

router.get("/", async (req, res) => {
  const items = await Professional.find({ salonId: req.salonId });
  res.json(items);
});

router.post("/", async (req, res) => {
  const item = await Professional.create({ ...req.body, salonId: req.salonId });
  res.status(201).json(item);
});

router.put("/:id", async (req, res) => {
  const updated = await Professional.findOneAndUpdate(
    { _id: req.params.id, salonId: req.salonId },
    req.body,
    { new: true }
  );
  if (!updated) return res.status(404).json({ error: "not_found" });
  res.json(updated);
});

router.delete("/:id", async (req, res) => {
  await Professional.deleteOne({ _id: req.params.id, salonId: req.salonId });
  res.status(204).end();
});

export default router;
