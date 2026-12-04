import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { useAutenticacao } from "../../hooks/useAutenticacao";

export default function Login() {
    const { entrar } = useAutenticacao();
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();

    const [email, setEmail] = useState("");
    const [senha, setSenha] = useState("");
    const [enviando, setEnviando] = useState(false);
    const [erro, setErro] = useState("");

    const destinoBruto = searchParams.get("voltarPara") || "/";
    const destinoSeguro = destinoBruto.startsWith("/") ? destinoBruto : "/";

    async function handleSubmit(e) {
        e.preventDefault();
        setErro("");
        setEnviando(true);

        try {
            await entrar(email.trim(), senha);
            navigate(destinoSeguro, { replace: true });
        } catch (err) {
            const mensagemApi =
                err?.response?.data?.errorMessage ||
                err?.response?.data?.mensagem ||
                err?.message ||
                "E-mail ou senha inválidos.";
            setErro(mensagemApi);
        } finally {
            setEnviando(false);
        }
    }

    return (
        <div className="container py-5" style={{ maxWidth: 440 }}>
            <div className="card shadow-sm border-0">
                <div className="card-body p-4">
                    <h1 className="h4 mb-3">Entrar</h1>
                    <p className="text-muted small mb-4">
                        Acesse sua conta para gerenciar o catálogo ou acompanhar seus pedidos.
                    </p>

                    {erro && (
                        <div className="alert alert-danger" role="alert">
                            {erro}
                        </div>
                    )}

                    <form onSubmit={handleSubmit} noValidate>
                        <div className="mb-3">
                            <label htmlFor="login-email" className="form-label">
                                E-mail
                            </label>
                            <input
                                id="login-email"
                                type="email"
                                className="form-control"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                disabled={enviando}
                                required
                            />
                        </div>

                        <div className="mb-4">
                            <label htmlFor="login-senha" className="form-label">
                                Senha
                            </label>
                            <input
                                id="login-senha"
                                type="password"
                                className="form-control"
                                value={senha}
                                onChange={(e) => setSenha(e.target.value)}
                                disabled={enviando}
                                required
                            />
                        </div>

                        <button
                            type="submit"
                            className="btn btn-primary w-100"
                            disabled={enviando}
                        >
                            {enviando ? "Entrando..." : "Entrar"}
                        </button>
                    </form>

                    <div className="mt-3 text-center">
                        <Link to="/" className="small text-decoration-none">
                            Voltar ao catálogo
                        </Link>
                    </div>
                </div>
            </div>
        </div>
    );
}