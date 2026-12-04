import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { obterErrosDosCampos, obterMensagemErro } from "../../api/erros";
import {
    condicaoJogoApi,
    generoApi,
    jogoApi,
    plataformaApi,
} from "../../api/servicos";
import { Carregando } from "../../components/MensagensEstado";

const ESTADO_INICIAL = {
    nome: "",
    descricao: "",
    anoLancamento: "",
    preco: "",
    estoque: "",
    idPlataforma: "",
    idCondicaoJogo: "",
    idsGeneros: [],
};

export default function FormularioJogo() {
    const { id } = useParams();
    const navigate = useNavigate();
    const ehEdicao = Boolean(id);

    const [form, setForm] = useState(ESTADO_INICIAL);
    const [plataformas, setPlataformas] = useState([]);
    const [condicoes, setCondicoes] = useState([]);
    const [generos, setGeneros] = useState([]);

    const [carregandoDados, setCarregandoDados] = useState(true);
    const [salvando, setSalvando] = useState(false);
    const [erroGeral, setErroGeral] = useState("");
    const [errosCampos, setErrosCampos] = useState({});

    useEffect(() => {
        let ativo = true;

        async function carregarAuxiliaresEJogo() {
            setCarregandoDados(true);
            setErroGeral("");
            try {
                const [listaPlat, listaCond, listaGen] = await Promise.all([
                    plataformaApi.listar(),
                    condicaoJogoApi.listar(),
                    generoApi.listar(),
                ]);

                if (!ativo) return;

                const plats = Array.isArray(listaPlat) ? listaPlat : listaPlat?.itens ?? [];
                const conds = Array.isArray(listaCond) ? listaCond : listaCond?.itens ?? [];
                const gens = Array.isArray(listaGen) ? listaGen : listaGen?.itens ?? [];

                setPlataformas(plats);
                setCondicoes(conds);
                setGeneros(gens);

                if (ehEdicao) {
                    const detalhe = await jogoApi.buscarPorId(id);
                    if (!ativo) return;

                    const generosIds =
                        detalhe?.idsGeneros ??
                        detalhe?.generos?.map((g) => g.id) ??
                        [];

                    setForm({
                        nome: detalhe?.nome ?? "",
                        descricao: detalhe?.descricao ?? "",
                        anoLancamento: detalhe?.anoLancamento ?? "",
                        preco: detalhe?.preco ?? "",
                        estoque: detalhe?.estoque ?? "",
                        idPlataforma: detalhe?.idPlataforma ?? plats[0]?.id ?? "",
                        idCondicaoJogo: detalhe?.idCondicaoJogo ?? conds[0]?.id ?? "",
                        idsGeneros: generosIds.map(Number),
                    });
                } else {
                    setForm((prev) => ({
                        ...prev,
                        idPlataforma: prev.idPlataforma || plats[0]?.id || "",
                        idCondicaoJogo: prev.idCondicaoJogo || conds[0]?.id || "",
                    }));
                }
            } catch (err) {
                if (ativo) {
                    setErroGeral(obterMensagemErro(err, "Não foi possível carregar os dados do formulário."));
                }
            } finally {
                if (ativo) setCarregandoDados(false);
            }
        }

        carregarAuxiliaresEJogo();
        return () => {
            ativo = false;
        };
    }, [id, ehEdicao]);

    function alternarGenero(idGenero) {
        const numId = Number(idGenero);
        setForm((prev) => {
            const jaMarcado = prev.idsGeneros.includes(numId);
            return {
                ...prev,
                idsGeneros: jaMarcado
                    ? prev.idsGeneros.filter((item) => item !== numId)
                    : [...prev.idsGeneros, numId],
            };
        });
    }

    async function handleSubmit(e) {
        e.preventDefault();
        setSalvando(true);
        setErroGeral("");
        setErrosCampos({});

        const payload = {
            nome: form.nome.trim(),
            descricao: form.descricao.trim() ? form.descricao.trim() : null,
            anoLancamento: form.anoLancamento === "" ? null : Number(form.anoLancamento),
            preco: form.preco === "" ? null : Number(form.preco),
            estoque: form.estoque === "" ? null : Number(form.estoque),
            idPlataforma: form.idPlataforma === "" ? null : Number(form.idPlataforma),
            idCondicaoJogo: form.idCondicaoJogo === "" ? null : Number(form.idCondicaoJogo),
            idsGeneros: form.idsGeneros.map(Number),
        };

        try {
            if (ehEdicao) {
                await jogoApi.alterar(id, payload);
            } else {
                await jogoApi.inserir(payload);
            }
            navigate("/admin/jogos", { replace: true });
        } catch (err) {
            setErrosCampos(obterErrosDosCampos(err));
            setErroGeral(obterMensagemErro(err, "Não foi possível salvar o jogo."));
        } finally {
            setSalvando(false);
        }
    }

    const campoErro = (chave) =>
        errosCampos[chave] || errosCampos[chave.charAt(0).toUpperCase() + chave.slice(1)];

    if (carregandoDados) {
        return <Carregando mensagem="Carregando formulário..." />;
    }

    return (
        <div style={{ maxWidth: 800 }} className="mx-auto">
            <header className="rg-cabecalho-pagina">
                <div>
                    <h1 className="h3 rg-titulo-pagina">
                        {ehEdicao ? `Editar jogo #${id}` : "Novo jogo"}
                    </h1>
                    <p className="rg-subtitulo-pagina">
                        Preencha os atributos técnicos e comerciais do título.
                    </p>
                </div>
                <Link className="btn rg-btn-contorno btn-sm" to="/admin/jogos">
                    Voltar à lista
                </Link>
            </header>

            {erroGeral && (
                <div className="rg-alerta rg-alerta-erro mb-3" role="alert">
                    {erroGeral}
                </div>
            )}

            <form onSubmit={handleSubmit} className="rg-painel" noValidate>
                <div className="mb-3">
                    <label htmlFor="jogo-nome" className="form-label">
                        Nome
                    </label>
                    <input
                        id="jogo-nome"
                        type="text"
                        className={`form-control ${campoErro("nome") ? "is-invalid" : ""}`}
                        value={form.nome}
                        onChange={(e) => setForm({ ...form, nome: e.target.value })}
                        disabled={salvando}
                    />
                    {campoErro("nome") && <div className="invalid-feedback">{campoErro("nome")}</div>}
                </div>

                <div className="mb-3">
                    <label htmlFor="jogo-descricao" className="form-label">
                        Descrição
                    </label>
                    <textarea
                        id="jogo-descricao"
                        rows={3}
                        className={`form-control ${campoErro("descricao") ? "is-invalid" : ""}`}
                        value={form.descricao}
                        onChange={(e) => setForm({ ...form, descricao: e.target.value })}
                        disabled={salvando}
                    />
                    {campoErro("descricao") && (
                        <div className="invalid-feedback">{campoErro("descricao")}</div>
                    )}
                </div>

                <div className="row g-3 mb-3">
                    <div className="col-12 col-sm-4">
                        <label htmlFor="jogo-ano" className="form-label">
                            Ano de lançamento
                        </label>
                        <input
                            id="jogo-ano"
                            type="number"
                            className={`form-control ${campoErro("anoLancamento") ? "is-invalid" : ""}`}
                            value={form.anoLancamento}
                            onChange={(e) => setForm({ ...form, anoLancamento: e.target.value })}
                            disabled={salvando}
                        />
                        {campoErro("anoLancamento") && (
                            <div className="invalid-feedback">{campoErro("anoLancamento")}</div>
                        )}
                    </div>

                    <div className="col-12 col-sm-4">
                        <label htmlFor="jogo-preco" className="form-label">
                            Preço (R$)
                        </label>
                        <input
                            id="jogo-preco"
                            type="number"
                            step="0.01"
                            className={`form-control ${campoErro("preco") ? "is-invalid" : ""}`}
                            value={form.preco}
                            onChange={(e) => setForm({ ...form, preco: e.target.value })}
                            disabled={salvando}
                        />
                        {campoErro("preco") && <div className="invalid-feedback">{campoErro("preco")}</div>}
                    </div>

                    <div className="col-12 col-sm-4">
                        <label htmlFor="jogo-estoque" className="form-label">
                            Estoque
                        </label>
                        <input
                            id="jogo-estoque"
                            type="number"
                            className={`form-control ${campoErro("estoque") ? "is-invalid" : ""}`}
                            value={form.estoque}
                            onChange={(e) => setForm({ ...form, estoque: e.target.value })}
                            disabled={salvando}
                        />
                        {campoErro("estoque") && <div className="invalid-feedback">{campoErro("estoque")}</div>}
                    </div>
                </div>

                <div className="row g-3 mb-3">
                    <div className="col-12 col-sm-6">
                        <label htmlFor="jogo-plataforma" className="form-label">
                            Plataforma
                        </label>
                        <select
                            id="jogo-plataforma"
                            className={`form-select ${campoErro("idPlataforma") ? "is-invalid" : ""}`}
                            value={form.idPlataforma}
                            onChange={(e) => setForm({ ...form, idPlataforma: e.target.value })}
                            disabled={salvando}
                        >
                            <option value="">Selecione...</option>
                            {plataformas.map((p) => (
                                <option key={p.id} value={p.id}>
                                    {p.nome}
                                </option>
                            ))}
                        </select>
                        {campoErro("idPlataforma") && (
                            <div className="invalid-feedback">{campoErro("idPlataforma")}</div>
                        )}
                    </div>

                    <div className="col-12 col-sm-6">
                        <label htmlFor="jogo-condicao" className="form-label">
                            Condição
                        </label>
                        <select
                            id="jogo-condicao"
                            className={`form-select ${campoErro("idCondicaoJogo") ? "is-invalid" : ""}`}
                            value={form.idCondicaoJogo}
                            onChange={(e) => setForm({ ...form, idCondicaoJogo: e.target.value })}
                            disabled={salvando}
                        >
                            <option value="">Selecione...</option>
                            {condicoes.map((c) => (
                                <option key={c.id} value={c.id}>
                                    {c.descricao}
                                </option>
                            ))}
                        </select>
                        {campoErro("idCondicaoJogo") && (
                            <div className="invalid-feedback">{campoErro("idCondicaoJogo")}</div>
                        )}
                    </div>
                </div>

                <div className="mb-4">
                    <span className="form-label d-block">Gêneros</span>
                    <div className="d-flex flex-wrap gap-3">
                        {generos.map((g) => {
                            const idNum = Number(g.id);
                            const marcado = form.idsGeneros.includes(idNum);
                            return (
                                <div className="form-check" key={idNum}>
                                    <input
                                        id={`genero-${idNum}`}
                                        type="checkbox"
                                        className="form-check-input"
                                        checked={marcado}
                                        onChange={() => alternarGenero(idNum)}
                                        disabled={salvando}
                                    />
                                    <label htmlFor={`genero-${idNum}`} className="form-check-label">
                                        {g.nome}
                                    </label>
                                </div>
                            );
                        })}
                    </div>
                    {campoErro("idsGeneros") && (
                        <div className="text-danger small mt-1">{campoErro("idsGeneros")}</div>
                    )}
                </div>

                <div className="d-flex gap-2">
                    <button type="submit" className="btn rg-btn-primario px-4" disabled={salvando}>
                        {salvando ? "Salvando..." : "Salvar"}
                    </button>
                    <Link className="btn rg-btn-contorno" to="/admin/jogos">
                        Cancelar
                    </Link>
                </div>
            </form>
        </div>
    );
}
