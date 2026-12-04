import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAutenticacao } from "../hooks/useAutenticacao";
import { Carregando } from "./MensagensEstado";

export default function RotaProtegida({ somenteAdministrador = false }) {
    const { carregando, estaAutenticado, ehAdministrador } = useAutenticacao();
    const location = useLocation();

    if (carregando) {
        return (
            <div className="py-4">
                <Carregando mensagem="Verificando sessão..." />
            </div>
        );
    }

    if (!estaAutenticado) {
        const voltarPara = encodeURIComponent(location.pathname + location.search);
        return <Navigate to={`/login?voltarPara=${voltarPara}`} replace />;
    }

    if (somenteAdministrador && !ehAdministrador) {
        return <Navigate to="/" replace />;
    }

    return <Outlet />;
}
