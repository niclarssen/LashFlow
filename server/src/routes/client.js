import { Router } from "express";
import Client from "../models/Client.js";
import { requireAuth } from "../middleware/auth.js";

const router = Router();

router.use(requireAuth);

router.get("/", async (req, res) => {
  const items = await Client.find({ salonId: req.salonId }).sort({ createdAt: -1 });
  res.json(items);
});

router.post("/", async (req, res) => {
  const item = await Client.create({ ...req.body, salonId: req.salonId });
  res.status(201).json(item);
});

router.put("/:id", async (req, res) => {
  const updated = await Client.findOneAndUpdate(
    { _id: req.params.id, salonId: req.salonId },
    req.body,
    { new: true }
  );
  if (!updated) return res.status(404).json({ error: "not_found" });
  res.json(updated);
});

router.delete("/:id", async (req, res) => {
  await Client.deleteOne({ _id: req.params.id, salonId: req.salonId });
  res.status(204).end();
});

export default router;
