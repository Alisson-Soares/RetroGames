import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { cadastrarCliente } from "../../services/api";
import MolduraPergaminho from "../../components/MolduraPergaminho";

export default function Cadastro() {
    const navigate = useNavigate();
    const [nome, setNome] = useState("");
    const [email, setEmail] = useState("");
    const [senha, setSenha] = useState("");
    const [erro, setErro] = useState("");
    const [enviando, setEnviando] = useState(false);

    async function handleSubmit(e) {
        e.preventDefault();
        setErro("");
        setEnviando(true);
        try {
            await cadastrarCliente({ nome, email, senha });
            navigate("/meus-pedidos");
        } catch (err) {
            setErro(err.message || "Não foi possível concluir o cadastro.");
        } finally {
            setEnviando(false);
        }
    }

    return (
        <MolduraPergaminho
            titulo="Registro de Aventureiro"
            subtitulo="Assine o pergaminho para criar sua conta de cliente."
            seloTexto="NOVO"
            rodape={
                <div className="d-flex flex-column gap-1">
                    <span>
                        Já assinou anteriormente? <Link to="/login">Entrar</Link>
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

            <form onSubmit={handleSubmit}>
                <div className="mb-3">
                    <label htmlFor="cadastro-nome" className="form-label">
                        Nome completo
                    </label>
                    <input
                        id="cadastro-nome"
                        type="text"
                        className="form-control rg-pergaminho-campo"
                        placeholder="Seu nome no registro"
                        value={nome}
                        onChange={(e) => setNome(e.target.value)}
                        disabled={enviando}
                        required
                    />
                </div>

                <div className="mb-3">
                    <label htmlFor="cadastro-email" className="form-label">
                        E-mail
                    </label>
                    <input
                        id="cadastro-email"
                        type="email"
                        className="form-control rg-pergaminho-campo"
                        placeholder="cliente@retrogames.local"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        disabled={enviando}
                        required
                    />
                </div>

                <div className="mb-4">
                    <label htmlFor="cadastro-senha" className="form-label">
                        Senha (mínimo 6 caracteres)
                    </label>
                    <input
                        id="cadastro-senha"
                        type="password"
                        className="form-control rg-pergaminho-campo"
                        placeholder="••••••••"
                        value={senha}
                        onChange={(e) => setSenha(e.target.value)}
                        minLength={6}
                        disabled={enviando}
                        required
                    />
                </div>

                <button
                    type="submit"
                    className="btn rg-pergaminho-btn w-100"
                    disabled={enviando}
                >
                    {enviando ? "Lavando selo..." : "Assinar e Cadastrar"}
                </button>
            </form>
        </MolduraPergaminho>
    );
}
