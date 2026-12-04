import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { jogoApi } from "../../api/servicos";
import { obterMensagemErro } from "../../api/erros";
import { formatarPreco } from "../../lib/formato";
import { Carregando, MensagemErro } from "../../components/MensagensEstado";

export default function DetalheJogo() {
    const { id } = useParams();

    const [jogo, setJogo] = useState(null);
    const [carregando, setCarregando] = useState(true);
    const [erro, setErro] = useState("");
    const [recarga, setRecarga] = useState(0);

    useEffect(() => {
        let ativo = true;
        setCarregando(true);
        setErro("");
        setJogo(null);

        jogoApi
            .buscarPorId(id)
            .then((dados) => {
                if (!ativo) return;
                setJogo(dados);
            })
            .catch((e) => {
                if (!ativo) return;
                setErro(obterMensagemErro(e, "Jogo não encontrado."));
            })
            .finally(() => {
                if (ativo) setCarregando(false);
            });

        return () => {
            ativo = false;
        };
    }, [id, recarga]);

    if (carregando) {
        return (
            <div>
                <Carregando mensagem="Carregando detalhes do jogo..." />
                <Link to="/" className="btn btn-outline-secondary btn-sm">
                    Voltar ao catálogo
                </Link>
            </div>
        );
    }

    if (erro) {
        return (
            <div>
                <MensagemErro
                    mensagem={erro}
                    aoTentarNovamente={() => setRecarga((r) => r + 1)}
                />
                <Link to="/" className="btn btn-outline-secondary">
                    Voltar ao catálogo
                </Link>
            </div>
        );
    }

    if (!jogo) {
        return (
            <div>
                <MensagemErro mensagem="Jogo não encontrado." />
                <Link to="/" className="btn btn-outline-secondary">
                    Voltar ao catálogo
                </Link>
            </div>
        );
    }

    const generos = jogo.nomesGeneros ?? jogo.generos?.map((g) => g.nome) ?? [];
    const estoqueNum = Number(jogo.estoque ?? 0);
    const descricaoLimpa =
        typeof jogo.descricao === "string" && jogo.descricao.trim() !== ""
            ? jogo.descricao.trim()
            : "Sem descrição cadastrada.";

    return (
        <div>
            <div className="mb-3">
                <Link to="/" className="btn btn-outline-secondary btn-sm">
                    &larr; Voltar ao catálogo
                </Link>
            </div>

            <article className="card">
                <div className="card-body">
                    <div className="text-muted small mb-1">
                        {jogo.nomePlataforma || "Plataforma não informada"}
                        {jogo.anoLancamento ? ` (${jogo.anoLancamento})` : ""}
                    </div>

                    <h1 className="h3 card-title mb-3">{jogo.nome}</h1>

                    <p className="card-text mb-4">{descricaoLimpa}</p>

                    <dl className="row mb-0">
                        <dt className="col-sm-3">Plataforma</dt>
                        <dd className="col-sm-9">{jogo.nomePlataforma || "—"}</dd>

                        <dt className="col-sm-3">Condição</dt>
                        <dd className="col-sm-9">{jogo.descricaoCondicao || "—"}</dd>

                        <dt className="col-sm-3">Ano de lançamento</dt>
                        <dd className="col-sm-9">{jogo.anoLancamento ?? "—"}</dd>

                        <dt className="col-sm-3">Gêneros</dt>
                        <dd className="col-sm-9">{generos.join(", ") || "—"}</dd>

                        <dt className="col-sm-3">Preço</dt>
                        <dd className="col-sm-9 fw-semibold">{formatarPreco(jogo.preco)}</dd>

                        <dt className="col-sm-3">Estoque</dt>
                        <dd className="col-sm-9">
                            {estoqueNum > 0 ? (
                                <span>{estoqueNum} unidade(s) disponível(is)</span>
                            ) : (
                                <span className="badge text-bg-secondary">Esgotado</span>
                            )}
                        </dd>
                    </dl>
                </div>
            </article>
        </div>
    );
}