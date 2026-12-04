import { Link, NavLink, Outlet, useNavigate } from "react-router-dom";
import { useAutenticacao } from "../hooks/useAutenticacao";
import { useCarrinho } from "../contexts/CarrinhoContext";
import LogoRetroGames from "./LogoRetroGames";
import TarjasLaterais from "./TarjasLaterais";

export default function Layout() {
    const { usuario, estaAutenticado, ehAdministrador, sair } = useAutenticacao();
    const { totalItens } = useCarrinho();
    const navigate = useNavigate();

    const nomeExibicao = usuario?.nome || usuario?.noUsuario || "Usuário";

    async function handleSair() {
        await sair();
        navigate("/", { replace: true });
    }

    return (
        <div className="rg-app-shell">
            <nav className="navbar navbar-expand-lg navbar-dark rg-navbar">
                <div className="container">
                    <Link className="navbar-brand py-1" to="/">
                        <LogoRetroGames />
                    </Link>

                    <button
                        className="navbar-toggler"
                        type="button"
                        data-bs-toggle="collapse"
                        data-bs-target="#menuPrincipal"
                        aria-controls="menuPrincipal"
                        aria-expanded="false"
                        aria-label="Alternar navegação"
                    >
                        <span className="navbar-toggler-icon" />
                    </button>

                    <div className="collapse navbar-collapse" id="menuPrincipal">
                        <ul className="navbar-nav me-auto mb-2 mb-lg-0 gap-lg-1">
                            <li className="nav-item">
                                <NavLink className="nav-link rg-nav-link" to="/" end>
                                    Catálogo
                                </NavLink>
                            </li>

                            <li className="nav-item">
                                <NavLink className="nav-link rg-nav-link" to="/carrinho">
                                    Carrinho
                                    <span className="rg-carrinho-badge">{totalItens}</span>
                                </NavLink>
                            </li>

                            <li className="nav-item">
                                <NavLink className="nav-link rg-nav-link" to="/meus-pedidos">
                                    Meus Pedidos
                                </NavLink>
                            </li>

                            {ehAdministrador && (
                                <li className="nav-item dropdown">
                                    <a
                                        className="nav-link rg-nav-link dropdown-toggle"
                                        href="#admin"
                                        role="button"
                                        data-bs-toggle="dropdown"
                                        aria-expanded="false"
                                    >
                                        Administração
                                    </a>
                                    <ul className="dropdown-menu rg-dropdown-menu">
                                        <li>
                                            <NavLink className="dropdown-item" to="/admin/jogos">
                                                Jogos
                                            </NavLink>
                                        </li>
                                        <li>
                                            <NavLink className="dropdown-item" to="/admin/plataformas">
                                                Plataformas
                                            </NavLink>
                                        </li>
                                    </ul>
                                </li>
                            )}
                        </ul>

                        <div className="d-flex align-items-center gap-2">
                            {estaAutenticado ? (
                                <>
                                    <span className="small me-1" style={{ color: "var(--rg-menta-clara)" }}>
                                        Olá, <strong className="text-white">{nomeExibicao}</strong>
                                    </span>
                                    <button
                                        type="button"
                                        className="btn rg-btn-contorno btn-sm"
                                        onClick={handleSair}
                                    >
                                        Sair
                                    </button>
                                </>
                            ) : (
                                <>
                                    <Link className="btn rg-btn-contorno btn-sm" to="/cadastro">
                                        Cadastrar
                                    </Link>
                                    <Link className="btn rg-btn-primario btn-sm" to="/login">
                                        Entrar
                                    </Link>
                                </>
                            )}
                        </div>
                    </div>
                </div>
            </nav>

            <div className="rg-palco">
                <TarjasLaterais lado="esquerda" />

                <main className="rg-conteudo-principal">
                    <Outlet />
                </main>

                <TarjasLaterais lado="direita" />
            </div>

            <footer className="rg-footer">
                RetroGames &bull; Catálogo Retrô em Verde Esmeralda &amp; Circuito Clássico
            </footer>
        </div>
    );
}
