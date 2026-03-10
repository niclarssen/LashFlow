import { Router } from "express";
import Appointment from "../models/Appointment.js";
import Professional from "../models/Professional.js";
import Service from "../models/Service.js";
import Salon from "../models/Salon.js";
import Client from "../models/Client.js";
import { requireAuth } from "../middleware/auth.js";
import { addMinutes, parseTimeToMinutes } from "../utils/time.js";

const router = Router();

router.get("/public/slots", async (req, res) => {
  const { slug, professionalId, serviceId, date } = req.query;
  const salon = await Salon.findOne({ slug });
  if (!salon) return res.status(404).json({ error: "not_found" });
  const pro = await Professional.findOne({ _id: professionalId, salonId: salon._id });
  const service = await Service.findOne({ _id: serviceId, salonId: salon._id });
  if (!pro || !service) return res.status(400).json({ error: "invalid_params" });

  const day = new Date(date);
  const startMin = parseTimeToMinutes(pro.workingHours.start);
  const endMin = parseTimeToMinutes(pro.workingHours.end);
  const duration = service.durationMin;
  const appts = await Appointment.find({
    salonId: salon._id,
    professionalId: pro._id,
    status: "scheduled",
    date: {
      $gte: new Date(day.getFullYear(), day.getMonth(), day.getDate(), 0, 0, 0),
      $lte: new Date(day.getFullYear(), day.getMonth(), day.getDate(), 23, 59, 59)
    }
  });
  const busy = appts.map((a) => ({
    start: a.date,
    end: addMinutes(a.date, a.durationMin)
  }));
  const slots = [];
  for (let t = startMin; t + duration <= endMin; t += 15) {
    const slotStart = new Date(day.getFullYear(), day.getMonth(), day.getDate(), Math.floor(t / 60), t % 60, 0);
    const slotEnd = addMinutes(slotStart, duration);
    const conflict = busy.some((b) => slotStart < b.end && slotEnd > b.start);
    if (!conflict) slots.push(slotStart.toISOString());
  }
  res.json({ slots });
});

router.post("/public/book", async (req, res) => {
  const { slug, professionalId, serviceId, dateISO, client } = req.body;
  const salon = await Salon.findOne({ slug });
  if (!salon) return res.status(404).json({ error: "not_found" });
  const pro = await Professional.findOne({ _id: professionalId, salonId: salon._id });
  const service = await Service.findOne({ _id: serviceId, salonId: salon._id });
  if (!pro || !service) return res.status(400).json({ error: "invalid_params" });
  let clientDoc = await Client.findOne({ salonId: salon._id, phone: client.phone });
  if (!clientDoc) {
    clientDoc = await Client.create({
      salonId: salon._id,
      name: client.name,
      email: client.email,
      phone: client.phone
    });
  }
  const now = new Date(dateISO);
  if (/manuten[cç][aã]o/i.test(service.name)) {
    const lastApp = await Appointment.findOne({
      salonId: salon._id,
      clientId: clientDoc._id
    })
      .sort({ date: -1 })
      .populate("serviceId");
    if (!lastApp) {
      return res.status(400).json({
        error: "maintenance_without_history"
      });
    }
    const days = Math.floor((now - lastApp.date) / (1000 * 60 * 60 * 24));
    const name = service.name.toLowerCase();
    let minDays = 0;
    let maxDays = 25;
    const m = name.match(/(\d+)[^\d]+(\d+)/);
    if (m) {
      minDays = parseInt(m[1], 10);
      maxDays = parseInt(m[2], 10);
    }
    if (days > 25) {
      return res.status(400).json({
        error: "maintenance_expired",
        message:
          "Ops! Parece que o prazo da manutenção já passou. Será necessário marcar uma nova aplicação."
      });
    }
    if (minDays && days < minDays) {
      return res.status(400).json({ error: "too_early" });
    }
    if (maxDays && days > maxDays) {
      return res.status(400).json({
        error: "outside_window",
        message:
          "Ops! Parece que o prazo da manutenção já passou. Será necessário marcar uma nova aplicação."
      });
    }
  }
  const start = new Date(dateISO);
  const end = addMinutes(start, service.durationMin);
  const overlap = await Appointment.findOne({
    salonId: salon._id,
    professionalId: pro._id,
    status: "scheduled",
    date: { $lt: end, $gte: addMinutes(start, -service.durationMin) }
  });
  if (overlap) return res.status(409).json({ error: "time_unavailable" });
  const appt = await Appointment.create({
    salonId: salon._id,
    clientId: clientDoc._id,
    serviceId: service._id,
    professionalId: pro._id,
    date: start,
    durationMin: service.durationMin
  });
  res.status(201).json({ id: appt._id });
});

router.use(requireAuth);

router.get("/", async (req, res) => {
  const items = await Appointment.find({ salonId: req.salonId }).sort({ date: 1 }).limit(200).populate("clientId serviceId professionalId");
  res.json(items);
});

router.post("/", async (req, res) => {
  const { clientId, serviceId, professionalId, dateISO } = req.body;
  const service = await Service.findOne({ _id: serviceId, salonId: req.salonId });
  if (!service) return res.status(400).json({ error: "invalid_service" });
  const start = new Date(dateISO);
  const end = addMinutes(start, service.durationMin);
  const overlap = await Appointment.findOne({
    salonId: req.salonId,
    professionalId,
    status: "scheduled",
    date: { $lt: end, $gte: addMinutes(start, -service.durationMin) }
  });
  if (overlap) return res.status(409).json({ error: "time_unavailable" });
  const appt = await Appointment.create({
    salonId: req.salonId,
    clientId,
    serviceId,
    professionalId,
    date: start,
    durationMin: service.durationMin
  });
  res.status(201).json(appt);
});

router.put("/:id/cancel", async (req, res) => {
  const appt = await Appointment.findOneAndUpdate(
    { _id: req.params.id, salonId: req.salonId },
    { status: "cancelled" },
    { new: true }
  ).populate("clientId");
  if (!appt) return res.status(404).json({ error: "not_found" });
  const message = `Agendamento cancelado.`;
  console.log("Mensagem ao cliente:", appt.clientId?.phone, message);
  res.json(appt);
});

export default router;
