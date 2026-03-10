import { Link } from "react-router-dom";

export default function App() {
  return (
    <div className="min-h-full flex flex-col items-center justify-center p-6">
      <div className="max-w-md w-full text-center">
        <h1 className="text-3xl font-semibold text-brand-800">lashFLOW</h1>
        <p className="text-gray-600 mt-2">Sistema simples de agendamento para beleza</p>
        <div className="mt-6 space-y-3">
          <Link to="/admin" className="btn w-full">Entrar no painel</Link>
          <Link to="/demo/agenda" className="btn w-full bg-brand-500">Ver página pública</Link>
        </div>
      </div>
    </div>
  );
}
