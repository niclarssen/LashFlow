import { useEffect, useMemo, useState } from "react";

import { useParams } from "react-router-dom";
import { Card, Input, Select, Button } from "../components/UI.jsx";

const API = import.meta.env.VITE_API_URL || "http://localhost:5000";

export default function Booking() {
  const { slug } = useParams();
  const [salon, setSalon] = useState(null);
  const [services, setServices] = useState([]);
  const [professionals, setProfessionals] = useState([]);
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [serviceId, setServiceId] = useState("");
  const [professionalId, setProfessionalId] = useState("");
  const [slots, setSlots] = useState([]);
  const [client, setClient] = useState({ name: "", phone: "", email: "" });
  const [selectedISO, setSelectedISO] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    async function load() {
      const sRes = await fetch(`${API}/api/salon/by-slug/${slug}`);
      if (sRes.ok) setSalon(await sRes.json());
      const svRes = await fetch(`${API}/api/services/public/${slug}`);
      if (svRes.ok) setServices(await svRes.json());
      const pRes = await fetch(`${API}/api/professionals/public/${slug}`);
      if (pRes.ok) setProfessionals(await pRes.json());
    }
    load();
  }, [slug]);

  useEffect(() => {
    async function loadSlots() {
      if (!serviceId || !professionalId || !date) return;
      const params = new URLSearchParams({ slug, serviceId, professionalId, date });
      const res = await fetch(`${API}/api/appointments/public/slots?` + params.toString());
      if (res.ok) {
        const data = await res.json();
        setSlots(data.slots);
      }
    }
    loadSlots();
  }, [serviceId, professionalId, date, slug]);

  async function book() {
    setMessage("");
    const res = await fetch(`${API}/api/appointments/public/book`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ slug, serviceId, professionalId, dateISO: selectedISO, client })
    });
    const data = await res.json();
    if (!res.ok) {
      setMessage(data.message || "Não foi possível realizar o agendamento");
      return;
    }
    setMessage("Agendamento confirmado!");
  }

  return (
    <div className="min-h-screen p-4">
      <div className="max-w-3xl mx-auto">
        <div className="text-center mb-4">
          <div className="text-2xl font-semibold text-brand-800">{salon?.name || "Agenda"}</div>
          <div className="text-sm text-gray-500">Escolha serviço, profissional, data e horário</div>
        </div>
        <div className="grid md:grid-cols-2 gap-4">
          <Card className="p-4">
            <div className="space-y-2">
              <Select value={serviceId} onChange={(e) => setServiceId(e.target.value)}>
                <option value="">Selecione um serviço</option>
                {services.map((s) => (
                  <option key={s.id} value={s.id}>{s.name}</option>
                ))}
              </Select>
              <Select value={professionalId} onChange={(e) => setProfessionalId(e.target.value)}>
                <option value="">Selecione um profissional</option>
                {professionals.map((p) => (
                  <option key={p.id} value={p.id}>{p.name}</option>
                ))}
              </Select>
              <Input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
              <div className="grid grid-cols-3 gap-2 max-h-60 overflow-auto">
                {slots.map((iso) => (
                  <button
                    key={iso}
                    onClick={() => setSelectedISO(iso)}
                    className={"px-3 py-2 rounded-lg border text-sm " + (selectedISO === iso ? "bg-brand-600 text-white border-brand-600" : "bg-white")}
                  >
                    {new Date(iso).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                  </button>
                ))}
                {!slots.length && <div className="text-sm text-gray-500">Sem horários livres</div>}
              </div>
            </div>
          </Card>
          <Card className="p-4">
            <div className="space-y-2">
              <Input placeholder="Nome" value={client.name} onChange={(e) => setClient({ ...client, name: e.target.value })} />
              <Input placeholder="Telefone" value={client.phone} onChange={(e) => setClient({ ...client, phone: e.target.value })} />
              <Input placeholder="Email" value={client.email} onChange={(e) => setClient({ ...client, email: e.target.value })} />
              <Button onClick={book} className="w-full" disabled={!selectedISO || !client.name || !client.phone}>Confirmar agendamento</Button>
              {message && <div className="text-sm text-brand-700">{message}</div>}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
