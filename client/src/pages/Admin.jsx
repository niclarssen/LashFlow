import { useState, useEffect } from "react";
import { Card, Button, Input, Select } from "../components/UI.jsx";

const API = import.meta.env.VITE_API_URL || "http://localhost:5000";

function Dashboard() {
  const [stats, setStats] = useState({ atendidosHoje: 0, faturamentoHoje: 0, livres: 0, proximos: [] });
  useEffect(() => { setStats({ atendidosHoje: 0, faturamentoHoje: 0, livres: 0, proximos: [] }); }, []);
  return (
    <div className="space-y-4">
      <div className="grid md:grid-cols-3 gap-4">
        <Card className="p-4"><div className="text-sm text-gray-500">Clientes atendidos hoje</div><div className="text-2xl font-semibold">{stats.atendidosHoje}</div></Card>
        <Card className="p-4"><div className="text-sm text-gray-500">Faturamento do dia</div><div className="text-2xl font-semibold">R$ {stats.faturamentoHoje.toFixed(2)}</div></Card>
        <Card className="p-4"><div className="text-sm text-gray-500">Horários livres</div><div className="text-2xl font-semibold">{stats.livres}</div></Card>
      </div>
      <Card className="p-4"><div className="font-medium mb-2">Próximos atendimentos</div><div className="text-sm text-gray-500">Sem dados ainda</div></Card>
    </div>
  );
}

function Agenda() {
  const [items, setItems] = useState([]);
  useEffect(() => {
    async function load() {
      const res = await fetch(`${API}/api/appointments`, { headers: { Authorization: `Bearer ${localStorage.getItem("token")}` } });
      if (res.ok) setItems(await res.json());
    }
    load();
  }, []);
  return (
    <div>
      <div className="flex items-center justify-between mb-3">
        <div className="text-lg font-medium">Agenda diária</div>
        <div className="flex gap-2">
          <Select><option>Hoje</option></Select>
          <Button>Novo agendamento</Button>
        </div>
      </div>
      <Card className="p-0">
        <table className="w-full text-sm">
          <thead><tr className="text-left text-gray-500"><th className="p-3">Hora</th><th className="p-3">Cliente</th><th className="p-3">Serviço</th><th className="p-3">Profissional</th><th className="p-3">Status</th></tr></thead>
          <tbody>
            {items.map((a) => (
              <tr key={a._id} className="border-t">
                <td className="p-3">{new Date(a.date).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}</td>
                <td className="p-3">{a.clientId?.name}</td>
                <td className="p-3">{a.serviceId?.name}</td>
                <td className="p-3">{a.professionalId?.name}</td>
                <td className="p-3">{a.status}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
    </div>
  );
}

function Clientes() {
  const [items, setItems] = useState([]);
  const [form, setForm] = useState({ name: "", phone: "", email: "", lashMapping: { map: "" } });
  async function load() {
    const res = await fetch(`${API}/api/clients`, { headers: { Authorization: `Bearer ${localStorage.getItem("token")}` } });
    if (res.ok) setItems(await res.json());
  }
  useEffect(() => { load(); }, []);
  async function add() {
    const res = await fetch(`${API}/api/clients`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${localStorage.getItem("token")}` },
      body: JSON.stringify(form)
    });
    if (res.ok) { setForm({ name: "", phone: "", email: "", lashMapping: { map: "" } }); load(); }
  }
  return (
    <div className="grid md:grid-cols-2 gap-4">
      <Card className="p-4">
        <div className="font-medium mb-2">Novo cliente</div>
        <div className="space-y-2">
          <Input placeholder="Nome" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          <Input placeholder="Telefone" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
          <Input placeholder="Email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
          <Input placeholder="Mapeamento de cílios (ex: 8|9|10|11|10)" value={form.lashMapping.map} onChange={(e) => setForm({ ...form, lashMapping: { map: e.target.value } })} />
          <Button onClick={add} className="w-full">Salvar</Button>
        </div>
      </Card>
      <Card className="p-0">
        <table className="w-full text-sm">
          <thead><tr className="text-left text-gray-500"><th className="p-3">Nome</th><th className="p-3">Telefone</th><th className="p-3">Email</th><th className="p-3">Mapeamento</th></tr></thead>
          <tbody>
            {items.map((c) => (
              <tr key={c._id} className="border-t">
                <td className="p-3">{c.name}</td>
                <td className="p-3">{c.phone}</td>
                <td className="p-3">{c.email}</td>
                <td className="p-3">{c.lashMapping?.map}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
    </div>
  );
}

function Servicos() {
  const [items, setItems] = useState([]);
  const [form, setForm] = useState({ name: "", price: 0, durationMin: 60, hasMaintenance: false });
  async function load() {
    const res = await fetch(`${API}/api/services`, { headers: { Authorization: `Bearer ${localStorage.getItem("token")}` } });
    if (res.ok) setItems(await res.json());
  }
  useEffect(() => { load(); }, []);
  async function add() {
    const res = await fetch(`${API}/api/services`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${localStorage.getItem("token")}` },
      body: JSON.stringify({ ...form, price: Number(form.price), durationMin: Number(form.durationMin) })
    });
    if (res.ok) { setForm({ name: "", price: 0, durationMin: 60, hasMaintenance: false }); load(); }
  }
  return (
    <div className="grid md:grid-cols-2 gap-4">
      <Card className="p-4">
        <div className="font-medium mb-2">Novo serviço</div>
        <div className="space-y-2">
          <Input placeholder="Nome" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          <Input placeholder="Valor" type="number" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} />
          <Input placeholder="Duração (min)" type="number" value={form.durationMin} onChange={(e) => setForm({ ...form, durationMin: e.target.value })} />
          <label className="flex items-center gap-2 text-sm text-gray-700">
            <input type="checkbox" checked={form.hasMaintenance} onChange={(e) => setForm({ ...form, hasMaintenance: e.target.checked })} />
            Possui manutenção
          </label>
          <Button onClick={add} className="w-full">Salvar</Button>
        </div>
      </Card>
      <Card className="p-0">
        <table className="w-full text-sm">
          <thead><tr className="text-left text-gray-500"><th className="p-3">Nome</th><th className="p-3">Valor</th><th className="p-3">Duração</th><th className="p-3">Manutenção</th></tr></thead>
          <tbody>
            {items.map((s) => (
              <tr key={s._id} className="border-t">
                <td className="p-3">{s.name}</td>
                <td className="p-3">R$ {s.price}</td>
                <td className="p-3">{s.durationMin} min</td>
                <td className="p-3">{s.hasMaintenance ? "Sim" : "Não"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
    </div>
  );
}

function Profissionais() {
  const [items, setItems] = useState([]);
  const [form, setForm] = useState({ name: "", email: "", phone: "", workingHours: { start: "09:00", end: "18:00" } });
  async function load() {
    const res = await fetch(`${API}/api/professionals`, { headers: { Authorization: `Bearer ${localStorage.getItem("token")}` } });
    if (res.ok) setItems(await res.json());
  }
  useEffect(() => { load(); }, []);
  async function add() {
    const res = await fetch(`${API}/api/professionals`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${localStorage.getItem("token")}` },
      body: JSON.stringify(form)
    });
    if (res.ok) { setForm({ name: "", email: "", phone: "", workingHours: { start: "09:00", end: "18:00" } }); load(); }
  }
  return (
    <div className="grid md:grid-cols-2 gap-4">
      <Card className="p-4">
        <div className="font-medium mb-2">Novo profissional</div>
        <div className="space-y-2">
          <Input placeholder="Nome" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          <Input placeholder="Email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
          <Input placeholder="Telefone" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
          <div className="grid grid-cols-2 gap-2">
            <Input placeholder="Início" value={form.workingHours.start} onChange={(e) => setForm({ ...form, workingHours: { ...form.workingHours, start: e.target.value } })} />
            <Input placeholder="Fim" value={form.workingHours.end} onChange={(e) => setForm({ ...form, workingHours: { ...form.workingHours, end: e.target.value } })} />
          </div>
          <Button onClick={add} className="w-full">Salvar</Button>
        </div>
      </Card>
      <Card className="p-0">
        <table className="w-full text-sm">
          <thead><tr className="text-left text-gray-500"><th className="p-3">Nome</th><th className="p-3">Expediente</th></tr></thead>
        <tbody>
          {items.map((p) => (
            <tr key={p._id} className="border-t">
              <td className="p-3">{p.name}</td>
              <td className="p-3">{p.workingHours.start} - {p.workingHours.end}</td>
            </tr>
          ))}
        </tbody>
        </table>
      </Card>
    </div>
  );
}

export default function Admin() {
  const [tab, setTab] = useState("Dashboard");
  function logout() { localStorage.removeItem("token"); window.location.href = "/admin/login"; }
  return (
    <div className="min-h-screen grid" style={{ gridTemplateColumns: "220px 1fr" }}>
      <aside className="w-56 bg-white h-full border-r border-gray-100 p-4">
        <div className="text-brand-700 font-semibold text-xl mb-6">lashFLOW</div>
        <nav className="space-y-1">
          {["Dashboard","Agenda","Clientes","Serviços","Profissionais"].map((t) => (
            <button key={t} onClick={() => setTab(t)} className={"block w-full text-left px-3 py-2 rounded-lg " + (tab===t ? "bg-brand-50 text-brand-800" : "text-gray-700 hover:bg-gray-50")}>{t}</button>
          ))}
        </nav>
      </aside>
      <div className="p-4">
        <div className="flex items-center justify-between mb-4">
          <div className="text-sm text-gray-500">Painel</div>
          <button onClick={logout} className="px-3 py-2 rounded-lg bg-gray-100">Sair</button>
        </div>
        {tab === "Dashboard" && <Dashboard />}
        {tab === "Agenda" && <Agenda />}
        {tab === "Clientes" && <Clientes />}
        {tab === "Serviços" && <Servicos />}
        {tab === "Profissionais" && <Profissionais />}
      </div>
    </div>
  );
}
