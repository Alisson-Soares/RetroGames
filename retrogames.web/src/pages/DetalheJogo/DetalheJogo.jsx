import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { jogoApi } from "../../api/servicos";
import { obterMensagemErro } from "../../api/erros";
import { formatarPreco } from "../../lib/formato";
import { Carregando, MensagemErro } from "../../components/MensagensEstado";
import { useCarrinho } from "../../contexts/CarrinhoContext";

export default function DetalheJogo() {
    const { id } = useParams();
    const { adicionarItem } = useCarrinho();

    const [jogo, setJogo] = useState(null);
    const [quantidade, setQuantidade] = useState(1);
    const [avisoCarrinho, setAvisoCarrinho] = useState("");
    const [carregando, setCarregando] = useState(true);
    const [erro, setErro] = useState("");
    const [recarga, setRecarga] = useState(0);

    useEffect(() => {
        let ativo = true;
        setCarregando(true);
        setErro("");
        setAvisoCarrinho("");
        setQuantidade(1);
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
                <Link to="/" className="btn rg-btn-contorno btn-sm">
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
                <Link to="/" className="btn rg-btn-contorno">
                    Voltar ao catálogo
                </Link>
            </div>
        );
    }

    if (!jogo) {
        return (
            <div>
                <MensagemErro mensagem="Jogo não encontrado." />
                <Link to="/" className="btn rg-btn-contorno">
                    Voltar ao catálogo
                </Link>
            </div>
        );
    }

    const generos = jogo.nomesGeneros ?? jogo.generos?.map((g) => g.nome) ?? [];
    const estoqueNum = Number(jogo.estoque ?? 0);
    const maxPermitido = Math.max(0, Math.min(10, estoqueNum));
    const descricaoLimpa =
        typeof jogo.descricao === "string" && jogo.descricao.trim() !== ""
            ? jogo.descricao.trim()
            : "Sem descrição cadastrada.";

    function handleAdicionarAoCarrinho() {
        if (maxPermitido <= 0) return;

        const qtdLimitada = Math.max(1, Math.min(maxPermitido, Number(quantidade) || 1));
        adicionarItem(
            {
                id: jogo.id,
                nome: jogo.nome,
                preco: jogo.preco,
                nomePlataforma: jogo.nomePlataforma ?? jogo.plataforma?.nome ?? "",
                estoque: estoqueNum,
            },
            qtdLimitada
        );
        setAvisoCarrinho(
            `${qtdLimitada} unidade(s) de "${jogo.nome}" adicionada(s) ao carrinho.`
        );
    }

    return (
        <div>
            <div className="mb-3">
                <Link to="/" className="btn rg-btn-contorno btn-sm">
                    &larr; Voltar ao catálogo
                </Link>
            </div>

            {avisoCarrinho && (
                <div
                    className="rg-alerta rg-alerta-sucesso d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3"
                    role="alert"
                >
                    <span>{avisoCarrinho}</span>
                    <Link to="/carrinho" className="btn btn-sm rg-btn-primario">
                        Ir para o carrinho
                    </Link>
                </div>
            )}

            <article className="rg-painel-destaque">
                <div className="d-flex flex-wrap align-items-center justify-content-between gap-2 mb-2">
                    <span className="rg-card-plataforma">
                        {jogo.nomePlataforma || "Plataforma não informada"}
                        {jogo.anoLancamento ? ` • ${jogo.anoLancamento}` : ""}
                    </span>
                    <span className={`rg-badge ${estoqueNum > 0 ? "rg-badge-ativo" : "rg-badge-inativo"}`}>
                        {estoqueNum > 0 ? `${estoqueNum} em estoque` : "Esgotado"}
                    </span>
                </div>

                <h1 className="h2 rg-titulo-pagina mb-3">{jogo.nome}</h1>

                <p className="mb-4" style={{ color: "var(--rg-menta-clara)", lineHeight: 1.65 }}>
                    {descricaoLimpa}
                </p>

                <dl className="row mb-4 gy-2" style={{ borderTop: "1px dashed var(--rg-borda)", paddingTop: "1rem" }}>
                    <dt className="col-sm-3 text-white">Plataforma</dt>
                    <dd className="col-sm-9 mb-0">{jogo.nomePlataforma || "—"}</dd>

                    <dt className="col-sm-3 text-white">Condição</dt>
                    <dd className="col-sm-9 mb-0">{jogo.descricaoCondicao || "—"}</dd>

                    <dt className="col-sm-3 text-white">Ano de lançamento</dt>
                    <dd className="col-sm-9 mb-0">{jogo.anoLancamento ?? "—"}</dd>

                    <dt className="col-sm-3 text-white">Gêneros</dt>
                    <dd className="col-sm-9 mb-0">
                        {generos.length > 0 ? (
                            <div className="d-flex flex-wrap gap-2">
                                {generos.map((g) => (
                                    <span key={g} className="rg-badge">
                                        {g}
                                    </span>
                                ))}
                            </div>
                        ) : (
                            "—"
                        )}
                    </dd>

                    <dt className="col-sm-3 text-white">Preço</dt>
                    <dd className="col-sm-9 mb-0 rg-card-preco">{formatarPreco(jogo.preco)}</dd>

                    <dt className="col-sm-3 text-white">Estoque</dt>
                    <dd className="col-sm-9 mb-0">
                        {estoqueNum > 0 ? (
                            <span>{estoqueNum} unidade(s) disponível(is)</span>
                        ) : (
                            <span className="rg-badge rg-badge-inativo">Esgotado</span>
                        )}
                    </dd>
                </dl>

                <div
                    className="d-flex flex-wrap align-items-center gap-3 pt-3"
                    style={{ borderTop: "1px solid var(--rg-borda)" }}
                >
                    <label htmlFor="qtd-detalhe" className="form-label mb-0 small text-white">
                        Qtd (1–{Math.max(1, maxPermitido)}):
                    </label>
                    <input
                        id="qtd-detalhe"
                        type="number"
                        min={1}
                        max={Math.max(1, maxPermitido)}
                        className="form-control rg-input"
                        style={{ width: 92 }}
                        value={maxPermitido > 0 ? Math.min(quantidade, maxPermitido) : 1}
                        disabled={maxPermitido <= 0}
                        onChange={(e) =>
                            setQuantidade(
                                Math.max(
                                    1,
                                    Math.min(maxPermitido, Number(e.target.value) || 1)
                                )
                            )
                        }
                    />
                    <button
                        type="button"
                        className="btn rg-btn-primario px-4"
                        disabled={maxPermitido <= 0}
                        onClick={handleAdicionarAoCarrinho}
                    >
                        {maxPermitido > 0 ? "Adicionar ao carrinho" : "Sem estoque"}
                    </button>
                </div>
            </article>
        </div>
    );
}
