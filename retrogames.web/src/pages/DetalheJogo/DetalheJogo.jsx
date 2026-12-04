import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { jogoApi } from "../../api/servicos";

export default function DetalheJogo() {
    const { id } = useParams();
    const [jogo, setJogo] = useState(null);
    const [carregando, setCarregando] = useState(true);
    const [erro, setErro] = useState("");

    useEffect(() => {
        let ativo = true;
        setCarregando(true);
        setErro("");

        jogoApi
            .buscarPorId(id)
            .then((dados) => {
                if (ativo) setJogo(dados);
            })
            .catch((err) => {
                if (ativo) {
                    setErro(
                        err?.response?.data?.errorMessage ||
                        err?.response?.data?.mensagem ||
                        err?.message ||
                        "Jogo não encontrado."
                    );
                }
            })
            .finally(() => {
                if (ativo) setCarregando(false);
            });

        return () => {
            ativo = false;
        };
    }, [id]);

    return (
        <div className="container py-4">
            <div className="mb-3">
                <Link to="/" className="btn btn-outline-secondary btn-sm">
                    Voltar ao catálogo
                </Link>
            </div>

            {carregando && <p className="text-muted">Carregando detalhe do jogo...</p>}

            {!carregando && erro && (
                <div className="alert alert-danger" role="alert">
                    {erro}
                </div>
            )}

            {!carregando && !erro && jogo && (
                <div className="card shadow-sm">
                    <div className="card-body">
                        <h1 className="h3 mb-2">{jogo.nome}</h1>
                        <p className="text-muted mb-3">
                            {jogo.descricao || "Sem descrição cadastrada."}
                        </p>
                        <p className="mb-1">
                            <strong>Plataforma:</strong>{" "}
                            {jogo.nomePlataforma || jogo.plataforma?.nome || "—"} ({jogo.anoLancamento})
                        </p>
                        <p className="mb-1">
                            <strong>Condição:</strong>{" "}
                            {jogo.descricaoCondicao || jogo.condicaoJogo?.descricao || "—"}
                        </p>
                        <p className="mb-1">
                            <strong>Preço:</strong> R$ {Number(jogo.preco ?? 0).toFixed(2)} |{" "}
                            <strong>Estoque:</strong> {jogo.estoque ?? 0}
                        </p>
                        <p className="mb-0">
                            <strong>Gêneros:</strong>{" "}
                            {(
                                jogo.nomesGeneros ??
                                jogo.generos?.map((g) => g.nome) ??
                                []
                            ).join(", ") || "—"}
                        </p>
                    </div>
                </div>
            )}
        </div>
    );
}