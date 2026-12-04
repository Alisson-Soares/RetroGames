import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { obterMensagemErro } from "../../api/erros";
import { jogoApi } from "../../api/servicos";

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
        <div className="container py-4">
            <div className="d-flex justify-content-between align-items-center gap-2 flex-wrap mb-4">
                <h1 className="h3 mb-0">Administração — Jogos</h1>
                <Link className="btn btn-primary" to="/admin/jogos/novo">
                    Novo jogo
                </Link>
            </div>

            {aviso && (
                <div className="alert alert-success" role="alert">
                    {aviso}
                </div>
            )}

            {erro && (
                <div className="alert alert-danger" role="alert">
                    {erro}
                </div>
            )}

            <div className="row g-2 mb-3">
                <div className="col-12 col-md-6">
                    <label htmlFor="filtro-admin-jogos" className="form-label visually-hidden">
                        Buscar jogo
                    </label>
                    <input
                        id="filtro-admin-jogos"
                        type="search"
                        className="form-control"
                        placeholder="Buscar por nome do jogo..."
                        value={busca}
                        onChange={(e) => {
                            setBusca(e.target.value);
                            setPagina(1);
                        }}
                    />
                </div>
            </div>

            {carregando && <p className="text-muted">Carregando jogos...</p>}

            {!carregando && jogos.length === 0 && (
                <div className="alert alert-secondary mb-0">
                    Nenhum jogo encontrado para o filtro atual.
                </div>
            )}

            {!carregando && jogos.length > 0 && (
                <>
                    <div className="table-responsive">
                        <table className="table table-striped align-middle">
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
                                        <td>{jogo.nome}</td>
                                        <td>{jogo.nomePlataforma || "—"}</td>
                                        <td>{jogo.descricaoCondicao || "—"}</td>
                                        <td>R$ {Number(jogo.preco ?? 0).toFixed(2)}</td>
                                        <td>{jogo.estoque ?? 0}</td>
                                        <td>
                        <span className={`badge ${ativo ? "bg-success" : "bg-secondary"}`}>
                          {ativo ? "Ativo" : "Inativo"}
                        </span>
                                        </td>
                                        <td className="text-end text-nowrap">
                                            <button
                                                type="button"
                                                className="btn btn-sm btn-outline-primary me-2"
                                                onClick={() => navigate(`/admin/jogos/${jogo.id}/editar`)}
                                            >
                                                Editar
                                            </button>
                                            <button
                                                type="button"
                                                className="btn btn-sm btn-outline-danger"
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

                    <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mt-3">
            <span className="small text-muted">
              Página {pagina} de {totalPaginas} ({totalItens} jogos)
            </span>
                        <div className="d-flex gap-2">
                            <button
                                type="button"
                                className="btn btn-sm btn-outline-secondary"
                                disabled={pagina <= 1}
                                onClick={() => setPagina((p) => Math.max(1, p - 1))}
                            >
                                Anterior
                            </button>
                            <button
                                type="button"
                                className="btn btn-sm btn-outline-secondary"
                                disabled={pagina >= totalPaginas}
                                onClick={() => setPagina((p) => p + 1)}
                            >
                                Próxima
                            </button>
                        </div>
                    </div>
                </>
            )}
        </div>
    );
}