import { Router } from "express";
import Service from "../models/Service.js";
import { requireAuth } from "../middleware/auth.js";

const router = Router();

router.get("/public/:slug", async (req, res) => {
  const slug = req.params.slug;
  const services = await Service.find({}).populate({
    path: "salonId",
    select: "slug",
    match: { slug }
  });
  const filtered = services.filter((s) => s.salonId);
  res.json(filtered.map((s) => ({ id: s._id, name: s.name, price: s.price, durationMin: s.durationMin, hasMaintenance: s.hasMaintenance })));
});

router.use(requireAuth);

router.get("/", async (req, res) => {
  const items = await Service.find({ salonId: req.salonId });
  res.json(items);
});

router.post("/", async (req, res) => {
  const item = await Service.create({ ...req.body, salonId: req.salonId });
  res.status(201).json(item);
});

router.put("/:id", async (req, res) => {
  const updated = await Service.findOneAndUpdate(
    { _id: req.params.id, salonId: req.salonId },
    req.body,
    { new: true }
  );
  if (!updated) return res.status(404).json({ error: "not_found" });
  res.json(updated);
});

router.delete("/:id", async (req, res) => {
  await Service.deleteOne({ _id: req.params.id, salonId: req.salonId });
  res.status(204).end();
});

export default router;
