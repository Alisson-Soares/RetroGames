import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { useAutenticacao } from "../../hooks/useAutenticacao";
import MolduraPergaminho from "../../components/MolduraPergaminho";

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
            setErro(
                err?.response?.data?.errorMessage ||
                err?.response?.data?.mensagem ||
                err?.message ||
                "E-mail ou senha inválidos."
            );
        } finally {
            setEnviando(false);
        }
    }

    return (
        <MolduraPergaminho
            titulo="Pergaminho de Acesso"
            subtitulo="Assine o registro para entrar na guilda RetroGames."
            seloTexto="ACESSO"
            rodape={
                <div className="d-flex flex-column gap-1">
                    <span>
                        Ainda não possui assinatura? <Link to="/cadastro">Criar conta</Link>
                    </span>
                    <Link to="/" className="text-decoration-none">
                        Voltar ao catálogo
                    </Link>
                </div>
            }
        >
            {erro && (
                <div className="rg-pergaminho-erro" role="alert">
                    {erro}
                </div>
            )}

            <form onSubmit={handleSubmit} noValidate>
                <div className="mb-3">
                    <label htmlFor="login-email" className="form-label">
                        E-mail do portador
                    </label>
                    <input
                        id="login-email"
                        type="email"
                        className="form-control rg-pergaminho-campo"
                        placeholder="aventureiro@retrogames.local"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        disabled={enviando}
                        required
                    />
                </div>

                <div className="mb-4">
                    <label htmlFor="login-senha" className="form-label">
                        Palavra-chave (Senha)
                    </label>
                    <input
                        id="login-senha"
                        type="password"
                        className="form-control rg-pergaminho-campo"
                        placeholder="••••••••"
                        value={senha}
                        onChange={(e) => setSenha(e.target.value)}
                        disabled={enviando}
                        required
                    />
                </div>

                <button
                    type="submit"
                    className="btn rg-pergaminho-btn w-100"
                    disabled={enviando}
                >
                    {enviando ? "Assinando pergaminho..." : "Assinar e Entrar"}
                </button>
            </form>
        </MolduraPergaminho>
    );
}
