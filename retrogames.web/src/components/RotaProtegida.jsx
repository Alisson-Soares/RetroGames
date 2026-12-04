import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAutenticacao } from "../hooks/useAutenticacao";

export default function RotaProtegida({ somenteAdministrador = false }) {
    const { carregando, estaAutenticado, ehAdministrador } = useAutenticacao();
    const location = useLocation();

    if (carregando) {
        return (
            <div className="container py-5 text-center">
                <p className="text-muted mb-0">Verificando sessão...</p>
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