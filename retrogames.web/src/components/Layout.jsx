import { Link, NavLink, Outlet, useNavigate } from "react-router-dom";
import { useAutenticacao } from "../hooks/useAutenticacao";

export default function Layout() {
    const { usuario, estaAutenticado, ehAdministrador, sair } = useAutenticacao();
    const navigate = useNavigate();

    const nomeExibicao = usuario?.nome || usuario?.noUsuario || "Usuário";

    async function handleSair() {
        await sair();
        navigate("/", { replace: true });
    }

    return (
        <div className="min-vh-100 d-flex flex-column">
            <nav className="navbar navbar-expand-lg navbar-dark bg-dark">
                <div className="container">
                    <Link className="navbar-brand fw-bold" to="/">
                        RetroGames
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
                        <ul className="navbar-nav me-auto mb-2 mb-lg-0">
                            <li className="nav-item">
                                <NavLink className="nav-link" to="/" end>
                                    Catálogo
                                </NavLink>
                            </li>

                            {ehAdministrador && (
                                <li className="nav-item dropdown">
                                    <a
                                        className="nav-link dropdown-toggle"
                                        href="#admin"
                                        role="button"
                                        data-bs-toggle="dropdown"
                                        aria-expanded="false"
                                    >
                                        Administração
                                    </a>
                                    <ul className="dropdown-menu">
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
                  <span className="text-light small me-1">
                    Olá, {nomeExibicao}
                  </span>
                                    <button
                                        type="button"
                                        className="btn btn-outline-light btn-sm"
                                        onClick={handleSair}
                                    >
                                        Sair
                                    </button>
                                </>
                            ) : (
                                <Link className="btn btn-outline-light btn-sm" to="/login">
                                    Entrar
                                </Link>
                            )}
                        </div>
                    </div>
                </div>
            </nav>

            <main className="flex-grow-1">
                <Outlet />
            </main>
        </div>
    );
}