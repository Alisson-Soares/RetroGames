import { Link } from "react-router-dom";

export default function NaoEncontrada() {
    return (
        <div className="rg-painel text-center my-4 py-5">
            <span className="rg-badge rg-badge-inativo mb-3">Erro 404</span>
            <h1 className="h3 rg-titulo-pagina mb-2">Página não encontrada</h1>
            <p className="mb-4" style={{ color: "var(--rg-menta-clara)" }}>
                O endereço acessado não existe no circuito RetroGames.
            </p>
            <Link className="btn rg-btn-primario px-4" to="/">
                Voltar ao catálogo
            </Link>
        </div>
    );
}
