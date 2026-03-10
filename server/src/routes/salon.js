import { Router } from "express";
import Salon from "../models/Salon.js";

const router = Router();

router.get("/by-slug/:slug", async (req, res) => {
  const salon = await Salon.findOne({ slug: req.params.slug }).select(
    "name email slug phone"
  );
  if (!salon) return res.status(404).json({ error: "not_found" });
  res.json(salon);
});

export default router;
