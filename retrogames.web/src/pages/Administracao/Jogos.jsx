import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { obterMensagemErro } from "../../api/erros";
import { jogoApi } from "../../api/servicos";
import { formatarPreco } from "../../lib/formato";
import { Carregando, EstadoVazio } from "../../components/MensagensEstado";

export default function Jogos() {
    const navigate = useNavigate();

    const [jogos, setJogos] = useState([]);
    const [busca, setBusca] = useState("");
    const [pagina, setPagina] = useState(1);
    const [totalItens, setTotalItens] = useState(0);
    const [totalPaginas, setTotalPaginas] = useState(1);
    const [carregando, setCarregando] = useState(true);
    const [erro, setErro] = useState("");
    const [aviso, setAviso] = useState("");
    const [desativandoId, setDesativandoId] = useState(null);

    const tamanhoPagina = 10;

    const carregarJogos = useCallback(async () => {
        setCarregando(true);
        setErro("");
        try {
            const dados = await jogoApi.listar({
                busca,
                pagina,
                tamanhoPagina,
                incluirInativos: true,
            });

            const itens = dados?.itens ?? dados?.Itens ?? [];
            const total = dados?.totalItens ?? dados?.TotalItens ?? itens.length;
            const paginas =
                dados?.totalPaginas ??
                dados?.TotalPaginas ??
                Math.max(1, Math.ceil(total / tamanhoPagina));

            setJogos(itens);
            setTotalItens(total);
            setTotalPaginas(Math.max(1, paginas));
        } catch (err) {
            setErro(obterMensagemErro(err, "Não foi possível carregar os jogos."));
        } finally {
            setCarregando(false);
        }
    }, [busca, pagina]);

    useEffect(() => {
        carregarJogos();
    }, [carregarJogos]);

    async function handleDesativar(jogo) {
        if (!window.confirm(`Deseja realmente desativar o jogo "${jogo.nome}"?`)) {
            return;
        }

        setDesativandoId(jogo.id);
        setErro("");
        setAviso("");
        try {
            await jogoApi.desativar(jogo.id);
            setAviso(`Jogo "${jogo.nome}" desativado.`);
            await carregarJogos();
        } catch (err) {
            setErro(obterMensagemErro(err, "Não foi possível desativar o jogo."));
        } finally {
            setDesativandoId(null);
        }
    }

    return (
        <div>
            <header className="rg-cabecalho-pagina">
                <div>
                    <h1 className="h3 rg-titulo-pagina">Administração — Jogos</h1>
                    <p className="rg-subtitulo-pagina">
                        Gerencie catálogo, estoque, preços e disponibilidade dos títulos.
                    </p>
                </div>
                <Link className="btn rg-btn-primario" to="/admin/jogos/novo">
                    Novo jogo
                </Link>
            </header>

            {aviso && (
                <div className="rg-alerta rg-alerta-sucesso mb-3" role="alert">
                    {aviso}
                </div>
            )}

            {erro && (
                <div className="rg-alerta rg-alerta-erro mb-3" role="alert">
                    {erro}
                </div>
            )}

            <div className="rg-painel mb-3">
                <div className="row g-2 align-items-center">
                    <div className="col-12 col-md-7">
                        <label htmlFor="filtro-admin-jogos" className="form-label visually-hidden">
                            Buscar jogo
                        </label>
                        <input
                            id="filtro-admin-jogos"
                            type="search"
                            className="form-control rg-input"
                            placeholder="Buscar por nome do jogo..."
                            value={busca}
                            onChange={(e) => {
                                setBusca(e.target.value);
                                setPagina(1);
                            }}
                        />
                    </div>
                    <div className="col-12 col-md-5 text-md-end small" style={{ color: "var(--rg-menta)" }}>
                        Total localizado: <strong className="text-white">{totalItens}</strong> jogo(s)
                    </div>
                </div>
            </div>

            {carregando && <Carregando mensagem="Carregando jogos..." />}

            {!carregando && jogos.length === 0 && (
                <EstadoVazio mensagem="Nenhum jogo encontrado para o filtro atual." />
            )}

            {!carregando && jogos.length > 0 && (
                <div className="rg-painel">
                    <div className="table-responsive">
                        <table className="table rg-tabela table-striped align-middle">
                            <thead>
                                <tr>
                                    <th>Nome</th>
                                    <th>Plataforma</th>
                                    <th>Condição</th>
                                    <th>Preço</th>
                                    <th>Estoque</th>
                                    <th>Situação</th>
                                    <th className="text-end">Ações</th>
                                </tr>
                            </thead>
                            <tbody>
                                {jogos.map((jogo) => {
                                    const ativo = jogo.ativo ?? jogo.stAtivo ?? true;
                                    return (
                                        <tr key={jogo.id}>
                                            <td className="fw-semibold text-white">{jogo.nome}</td>
                                            <td>{jogo.nomePlataforma || "—"}</td>
                                            <td>{jogo.descricaoCondicao || "—"}</td>
                                            <td>{formatarPreco(jogo.preco ?? 0)}</td>
                                            <td>{jogo.estoque ?? 0}</td>
                                            <td>
                                                <span
                                                    className={`rg-badge ${
                                                        ativo ? "rg-badge-ativo" : "rg-badge-inativo"
                                                    }`}
                                                >
                                                    {ativo ? "Ativo" : "Inativo"}
                                                </span>
                                            </td>
                                            <td className="text-end text-nowrap">
                                                <button
                                                    type="button"
                                                    className="btn btn-sm rg-btn-contorno me-2"
                                                    onClick={() => navigate(`/admin/jogos/${jogo.id}/editar`)}
                                                >
                                                    Editar
                                                </button>
                                                <button
                                                    type="button"
                                                    className="btn btn-sm rg-btn-alerta"
                                                    disabled={!ativo || desativandoId === jogo.id}
                                                    onClick={() => handleDesativar(jogo)}
                                                >
                                                    {desativandoId === jogo.id ? "Desativando..." : "Desativar"}
                                                </button>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>

                    <div
                        className="d-flex justify-content-between align-items-center flex-wrap gap-2 mt-3 pt-3"
                        style={{ borderTop: "1px solid var(--rg-borda)" }}
                    >
                        <span className="small" style={{ color: "var(--rg-menta)" }}>
                            Página {pagina} de {totalPaginas} ({totalItens} jogos)
                        </span>
                        <div className="d-flex gap-2">
                            <button
                                type="button"
                                className="btn btn-sm rg-btn-contorno"
                                disabled={pagina <= 1}
                                onClick={() => setPagina((p) => Math.max(1, p - 1))}
                            >
                                Anterior
                            </button>
                            <button
                                type="button"
                                className="btn btn-sm rg-btn-contorno"
                                disabled={pagina >= totalPaginas}
                                onClick={() => setPagina((p) => p + 1)}
                            >
                                Próxima
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
