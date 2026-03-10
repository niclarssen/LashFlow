import { useState } from "react";
import { Input, Button, Card } from "../../components/UI.jsx";
import { useNavigate } from "react-router-dom";

const API = import.meta.env.VITE_API_URL || "http://localhost:5000";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const navigate = useNavigate();

  async function onSubmit(e) {
    e.preventDefault();
    setError("");
    const res = await fetch(`${API}/api/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password })
    });
    const data = await res.json();
    if (!res.ok) {
      setError("Credenciais inválidas");
      return;
    }
    localStorage.setItem("token", data.token);
    navigate("/admin/dashboard");
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-6">
      <Card className="w-full max-w-md p-6">
        <h1 className="text-xl font-semibold text-brand-800">Entrar</h1>
        {error && <div className="text-red-600 text-sm mt-2">{error}</div>}
        <form className="space-y-3 mt-4" onSubmit={onSubmit}>
          <Input placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} />
          <Input type="password" placeholder="Senha" value={password} onChange={(e) => setPassword(e.target.value)} />
          <Button className="w-full">Entrar</Button>
        </form>
      </Card>
    </div>
  );
}
