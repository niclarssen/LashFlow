import express from "express";
import mongoose from "mongoose";
import dotenv from "dotenv";
import cors from "cors";
import { MongoMemoryServer } from "mongodb-memory-server";
import authRoutes from "./routes/auth.js";
import salonRoutes from "./routes/salon.js";
import serviceRoutes from "./routes/service.js";
import professionalRoutes from "./routes/professional.js";
import clientRoutes from "./routes/client.js";
import appointmentRoutes from "./routes/appointment.js";
import Salon from "./models/Salon.js";
import Professional from "./models/Professional.js";
import Service from "./models/Service.js";

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

const MONGO_URI = process.env.MONGO_URI || "";
const PORT = process.env.PORT || 5000;

app.get("/health", (req, res) => {
  res.json({ status: "ok" });
});

app.use("/api/auth", authRoutes);
app.use("/api/salon", salonRoutes);
app.use("/api/services", serviceRoutes);
app.use("/api/professionals", professionalRoutes);
app.use("/api/clients", clientRoutes);
app.use("/api/appointments", appointmentRoutes);

async function start() {
  if (!MONGO_URI) {
    console.log("MONGO_URI ausente. Iniciando MongoDB em memória para desenvolvimento.");
    const mem = await MongoMemoryServer.create();
    const uri = mem.getUri();
    await mongoose.connect(uri);
    await seedDemo();
  } else {
    await mongoose.connect(MONGO_URI);
    await seedDemo();
  }
  app.listen(PORT, () => {
    console.log(`Servidor iniciado na porta ${PORT}`);
  });
}

start().catch((e) => {
  console.error(e);
  process.exit(1);
});

async function seedDemo() {
  const exists = await Salon.findOne({ slug: "demo" });
  if (exists) return;
  const salon = new Salon({
    name: "Studio Demo",
    email: "demo@lashflow.dev",
    passwordHash: "",
    slug: "demo",
    phone: "(00) 00000-0000"
  });
  await salon.setPassword("demo123");
  await salon.save();
  const pro = await Professional.create({
    salonId: salon._id,
    name: "Lash Designer",
    workingHours: { start: "09:00", end: "18:00" }
  });
  await Service.create([
    { salonId: salon._id, name: "Aplicação", price: 150, durationMin: 120, hasMaintenance: true },
    { salonId: salon._id, name: "Manutenção 14–18 dias", price: 90, durationMin: 90, hasMaintenance: true },
    { salonId: salon._id, name: "Manutenção 19–20 dias", price: 100, durationMin: 90, hasMaintenance: true },
    { salonId: salon._id, name: "Manutenção 21–25 dias", price: 110, durationMin: 90, hasMaintenance: true }
  ]);
  console.log("Dados demo criados: login demo@lashflow.dev / senha demo123, slug: demo");
}
