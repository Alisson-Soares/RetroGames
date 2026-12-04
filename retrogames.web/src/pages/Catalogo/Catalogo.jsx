import { useCallback, useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { generoApi, jogoApi, plataformaApi } from "../../api/servicos";
import { obterMensagemErro } from "../../api/erros";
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

    const buscaUrl = searchParams.get("busca") ?? "";
    const idPlataformaUrl = searchParams.get("idPlataforma") ?? "";
    const idGeneroUrl = searchParams.get("idGenero") ?? "";
    const paginaUrl = Math.max(1, Number(searchParams.get("pagina") || 1) || 1);

    const [textoBusca, setTextoBusca] = useState(buscaUrl);
    const [plataformas, setPlataformas] = useState([]);
    const [generos, setGeneros] = useState([]);

    const [jogos, setJogos] = useState([]);
    const [totalPaginas, setTotalPaginas] = useState(1);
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
            const proximo = new URLSearchParams(searchParams);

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

            setSearchParams(proximo);
        },
        [searchParams, setSearchParams]
    );

    useEffect(() => {
        let ativo = true;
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
            })
            .then((dados) => {
                if (!ativo) return;
                const itens = dados?.itens ?? [];
                const totalItens = dados?.totalItens ?? dados?.total ?? itens.length;
                const calculado =
                    dados?.totalPaginas ??
                    Math.max(1, Math.ceil(totalItens / TAMANHO_PAGINA));

                setJogos(itens);
                setTotalPaginas(Math.max(1, calculado));
            })
            .catch((e) => {
                if (!ativo) return;
                setErro(obterMensagemErro(e, "Não foi possível carregar o catálogo."));
                setJogos([]);
            })
            .finally(() => {
                if (ativo) setCarregando(false);
            });

        return () => {
            ativo = false;
        };
    }, [buscaUrl, idPlataformaUrl, idGeneroUrl, paginaUrl, recarga]);

    function handleSubmitBusca(e) {
        e.preventDefault();
        atualizarParametros({ busca: textoBusca.trim() }, true);
    }

    return (
        <div>
            <h1 className="h3 mb-4">Catálogo de Jogos</h1>

            <form className="row g-2 mb-4" onSubmit={handleSubmitBusca}>
                <div className="col-md-5">
                    <label htmlFor="campoBusca" className="visually-hidden">
                        Buscar jogo por nome
                    </label>
                    <input
                        id="campoBusca"
                        type="search"
                        className="form-control"
                        placeholder="Buscar por nome..."
                        value={textoBusca}
                        onChange={(e) => setTextoBusca(e.target.value)}
                    />
                </div>

                <div className="col-md-3">
                    <label htmlFor="filtroPlataforma" className="visually-hidden">
                        Filtrar por plataforma
                    </label>
                    <select
                        id="filtroPlataforma"
                        className="form-select"
                        value={idPlataformaUrl}
                        onChange={(e) =>
                            atualizarParametros({ idPlataforma: e.target.value }, true)
                        }
                    >
                        <option value="">Todas as plataformas</option>
                        {plataformas.map((p) => (
                            <option key={p.id} value={p.id}>
                                {p.nome}
                            </option>
                        ))}
                    </select>
                </div>

                <div className="col-md-2">
                    <label htmlFor="filtroGenero" className="visually-hidden">
                        Filtrar por gênero
                    </label>
                    <select
                        id="filtroGenero"
                        className="form-select"
                        value={idGeneroUrl}
                        onChange={(e) =>
                            atualizarParametros({ idGenero: e.target.value }, true)
                        }
                    >
                        <option value="">Todos os gêneros</option>
                        {generos.map((g) => (
                            <option key={g.id} value={g.id}>
                                {g.nome}
                            </option>
                        ))}
                    </select>
                </div>

                <div className="col-md-2 d-grid">
                    <button type="submit" className="btn btn-primary">
                        Buscar
                    </button>
                </div>
            </form>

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
                            <CardJogo key={jogo.id} jogo={jogo} />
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