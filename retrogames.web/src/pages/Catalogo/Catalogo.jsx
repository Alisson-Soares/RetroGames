import { useCallback, useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { generoApi, jogoApi, plataformaApi } from "../../api/servicos";
import { obterMensagemErro } from "../../api/erros";
import { useCarrinho } from "../../contexts/CarrinhoContext";
import BarraBuscaCarro from "../../components/BarraBuscaCarro";
import FiltrosHollowKnight from "../../components/FiltrosHollowKnight";
import CardJogo from "../../components/CardJogo";
import Paginacao from "../../components/Paginacao";
import {
    Carregando,
    EstadoVazio,
    MensagemErro,
} from "../../components/MensagensEstado";

const TAMANHO_PAGINA = 12;

export default function Catalogo() {
    const [searchParams, setSearchParams] = useSearchParams();
    const { adicionarItem } = useCarrinho();

    const buscaUrl = searchParams.get("busca") ?? "";
    const idPlataformaUrl = searchParams.get("idPlataforma") ?? "";
    const idGeneroUrl = searchParams.get("idGenero") ?? "";
    const paginaUrl = Math.max(1, Number(searchParams.get("pagina") || 1) || 1);

    const [textoBusca, setTextoBusca] = useState(buscaUrl);
    const [plataformas, setPlataformas] = useState([]);
    const [generos, setGeneros] = useState([]);

    const [jogos, setJogos] = useState([]);
    const [totalPaginas, setTotalPaginas] = useState(1);
    const [avisoCarrinho, setAvisoCarrinho] = useState("");
    const [carregando, setCarregando] = useState(true);
    const [erro, setErro] = useState("");
    const [recarga, setRecarga] = useState(0);

    useEffect(() => {
        setTextoBusca(buscaUrl);
    }, [buscaUrl]);

    useEffect(() => {
        let ativo = true;

        Promise.all([plataformaApi.listar(), generoApi.listar()])
            .then(([listaPlataformas, listaGeneros]) => {
                if (!ativo) return;
                setPlataformas(listaPlataformas || []);
                setGeneros(listaGeneros || []);
            })
            .catch(() => {
                // Falhas nos filtros não impedem a listagem principal de jogos
            });

        return () => {
            ativo = false;
        };
    }, []);

    const atualizarParametros = useCallback(
        (atualizacoes, resetarPagina = false) => {
            setSearchParams((prev) => {
                const proximo = new URLSearchParams(prev);

                for (const [chave, valor] of Object.entries(atualizacoes)) {
                    if (valor === "" || valor === null || valor === undefined) {
                        proximo.delete(chave);
                    } else {
                        proximo.set(chave, String(valor));
                    }
                }

                if (resetarPagina) {
                    proximo.set("pagina", "1");
                }

                return proximo;
            });
        },
        [setSearchParams]
    );

    useEffect(() => {
        const controller = new AbortController();
        setCarregando(true);
        setErro("");

        jogoApi
            .listar({
                busca: buscaUrl,
                idPlataforma: idPlataformaUrl,
                idGenero: idGeneroUrl,
                pagina: paginaUrl,
                tamanhoPagina: TAMANHO_PAGINA,
                incluirInativos: false,
                signal: controller.signal,
            })
            .then((dados) => {
                const itens = dados?.itens ?? [];
                const totalItens = dados?.totalItens ?? dados?.total ?? itens.length;
                const calculado =
                    dados?.totalPaginas ??
                    Math.max(1, Math.ceil(totalItens / TAMANHO_PAGINA));

                setJogos(itens);
                setTotalPaginas(Math.max(1, calculado));
            })
            .catch((e) => {
                if (e.name === "CanceledError" || e.code === "ERR_CANCELED") return;
                setErro(obterMensagemErro(e, "Não foi possível carregar o catálogo."));
                setJogos([]);
            })
            .finally(() => {
                if (!controller.signal.aborted) setCarregando(false);
            });

        return () => {
            controller.abort();
        };
    }, [buscaUrl, idPlataformaUrl, idGeneroUrl, paginaUrl, recarga]);

    function handleSubmitBusca(e) {
        e.preventDefault();
        atualizarParametros({ busca: textoBusca.trim() }, true);
    }

    function handleLimparFiltros() {
        setTextoBusca("");
        atualizarParametros({ busca: "", idPlataforma: "", idGenero: "" }, true);
    }

    function handleAdicionarAoCarrinho(jogo) {
        adicionarItem(
            {
                id: jogo.id,
                nome: jogo.nome,
                preco: jogo.preco,
                nomePlataforma: jogo.nomePlataforma ?? jogo.plataforma?.nome ?? "",
                estoque: jogo.estoque,
            },
            1
        );
        setAvisoCarrinho(`"${jogo.nome}" adicionado ao carrinho.`);
    }

    const temFiltrosAtivos = Boolean(buscaUrl || idPlataformaUrl || idGeneroUrl);

    return (
        <div>
            <header className="rg-cabecalho-pagina">
                <div>
                    <h1 className="h3 rg-titulo-pagina">Catálogo de Jogos</h1>
                    <p className="rg-subtitulo-pagina">
                        Acelere sua busca pela pista e explore clássicos por plataforma ou gênero.
                    </p>
                </div>
                <span className="rg-badge rg-badge-ativo">Acervo Retrô</span>
            </header>

            {avisoCarrinho && (
                <div
                    className="rg-alerta rg-alerta-sucesso d-flex flex-wrap justify-content-between align-items-center gap-2 mb-4"
                    role="alert"
                >
                    <span>{avisoCarrinho}</span>
                    <Link to="/carrinho" className="btn btn-sm rg-btn-primario">
                        Ver carrinho
                    </Link>
                </div>
            )}

            <BarraBuscaCarro
                valor={textoBusca}
                aoAlterar={setTextoBusca}
                aoEnviar={handleSubmitBusca}
                placeholder="Digite o nome do jogo para acelerar..."
            />

            <FiltrosHollowKnight
                plataformas={plataformas}
                generos={generos}
                idPlataformaSelecionada={idPlataformaUrl}
                idGeneroSelecionado={idGeneroUrl}
                aoSelecionarPlataforma={(valor) =>
                    atualizarParametros({ idPlataforma: valor }, true)
                }
                aoSelecionarGenero={(valor) =>
                    atualizarParametros({ idGenero: valor }, true)
                }
                temFiltrosAtivos={temFiltrosAtivos}
                aoLimparFiltros={handleLimparFiltros}
            />

            {carregando && <Carregando mensagem="Carregando catálogo..." />}

            {!carregando && erro && (
                <MensagemErro
                    mensagem={erro}
                    aoTentarNovamente={() => setRecarga((r) => r + 1)}
                />
            )}

            {!carregando && !erro && jogos.length === 0 && (
                <EstadoVazio mensagem="Nenhum jogo encontrado para os filtros selecionados." />
            )}

            {!carregando && !erro && jogos.length > 0 && (
                <>
                    <div className="row row-cols-1 row-cols-sm-2 row-cols-lg-3 g-3">
                        {jogos.map((jogo) => (
                            <CardJogo
                                key={jogo.id}
                                jogo={jogo}
                                aoAdicionarAoCarrinho={() => handleAdicionarAoCarrinho(jogo)}
                            />
                        ))}
                    </div>

                    <Paginacao
                        pagina={paginaUrl}
                        totalPaginas={totalPaginas}
                        aoMudarPagina={(novaPagina) =>
                            atualizarParametros({ pagina: novaPagina }, false)
                        }
                    />
                </>
            )}
        </div>
    );
}
