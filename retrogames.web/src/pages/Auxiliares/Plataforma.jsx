import { useEffect, useState } from "react";
import { obterErrosDosCampos, obterMensagemErro } from "../../api/erros";
import { plataformaApi } from "../../api/servicos";

const FORM_VAZIO = {
    nome: "",
    fabricante: "",
    anoLancamento: "",
};

export default function Plataforma() {
    const [plataformas, setPlataformas] = useState([]);
    const [carregando, setCarregando] = useState(true);
    const [erroCarga, setErroCarga] = useState("");

    const [editandoId, setEditandoId] = useState(null);
    const [form, setForm] = useState(FORM_VAZIO);
    const [salvando, setSalvando] = useState(false);
    const [erroForm, setErroForm] = useState("");
    const [errosCampos, setErrosCampos] = useState({});
    const [aviso, setAviso] = useState("");

    async function carregarPlataformas() {
        setCarregando(true);
        setErroCarga("");
        try {
            const lista = await plataformaApi.listar();
            setPlataformas(Array.isArray(lista) ? lista : lista?.itens ?? []);
        } catch (err) {
            setErroCarga(obterMensagemErro(err, "Não foi possível carregar as plataformas."));
        } finally {
            setCarregando(false);
        }
    }

    useEffect(() => {
        carregarPlataformas();
    }, []);

    function iniciarEdicao(item) {
        setEditandoId(item.id);
        setForm({
            nome: item.nome ?? "",
            fabricante: item.fabricante ?? "",
            anoLancamento: item.anoLancamento ?? "",
        });
        setErroForm("");
        setErrosCampos({});
        setAviso("");
    }

    function cancelarEdicao() {
        setEditandoId(null);
        setForm(FORM_VAZIO);
        setErroForm("");
        setErrosCampos({});
    }

    async function handleSubmit(e) {
        e.preventDefault();
        setSalvando(true);
        setErroForm("");
        setErrosCampos({});
        setAviso("");

        const payload = {
            nome: form.nome.trim(),
            fabricante: form.fabricante.trim(),
            anoLancamento: form.anoLancamento === "" ? null : Number(form.anoLancamento),
        };

        try {
            if (editandoId) {
                await plataformaApi.alterar(editandoId, payload);
                setAviso("Plataforma alterada com sucesso.");
            } else {
                await plataformaApi.inserir(payload);
                setAviso("Plataforma cadastrada com sucesso.");
            }
            cancelarEdicao();
            await carregarPlataformas();
        } catch (err) {
            setErrosCampos(obterErrosDosCampos(err));
            setErroForm(obterMensagemErro(err, "Não foi possível salvar a plataforma."));
        } finally {
            setSalvando(false);
        }
    }

    async function handleExcluir(item) {
        if (!window.confirm(`Deseja realmente excluir a plataforma "${item.nome}"?`)) {
            return;
        }

        setErroForm("");
        setAviso("");
        try {
            await plataformaApi.excluir(item.id);
            if (editandoId === item.id) cancelarEdicao();
            setAviso("Plataforma excluída com sucesso.");
            await carregarPlataformas();
        } catch (err) {
            setErroForm(obterMensagemErro(err, "Não foi possível excluir a plataforma."));
        }
    }

    const erroNome = errosCampos.nome || errosCampos.Nome;
    const erroFabricante = errosCampos.fabricante || errosCampos.Fabricante;
    const erroAno = errosCampos.anoLancamento || errosCampos.AnoLancamento;

    return (
        <div className="container py-4">
            <h1 className="h3 mb-4">Administração — Plataformas</h1>

            <div className="row g-4">
                <div className="col-12 col-lg-4">
                    <div className="card shadow-sm">
                        <div className="card-body">
                            <h2 className="h5 mb-3">
                                {editandoId ? `Editar plataforma #${editandoId}` : "Nova plataforma"}
                            </h2>

                            {aviso && (
                                <div className="alert alert-success py-2" role="alert">
                                    {aviso}
                                </div>
                            )}

                            {erroForm && (
                                <div className="alert alert-danger py-2" role="alert">
                                    {erroForm}
                                </div>
                            )}

                            <form onSubmit={handleSubmit} noValidate>
                                <div className="mb-3">
                                    <label htmlFor="plat-nome" className="form-label">
                                        Nome
                                    </label>
                                    <input
                                        id="plat-nome"
                                        type="text"
                                        className={`form-control ${erroNome ? "is-invalid" : ""}`}
                                        value={form.nome}
                                        onChange={(e) => setForm({ ...form, nome: e.target.value })}
                                        disabled={salvando}
                                    />
                                    {erroNome && <div className="invalid-feedback">{erroNome}</div>}
                                </div>

                                <div className="mb-3">
                                    <label htmlFor="plat-fabricante" className="form-label">
                                        Fabricante
                                    </label>
                                    <input
                                        id="plat-fabricante"
                                        type="text"
                                        className={`form-control ${erroFabricante ? "is-invalid" : ""}`}
                                        value={form.fabricante}
                                        onChange={(e) => setForm({ ...form, fabricante: e.target.value })}
                                        disabled={salvando}
                                    />
                                    {erroFabricante && (
                                        <div className="invalid-feedback">{erroFabricante}</div>
                                    )}
                                </div>

                                <div className="mb-3">
                                    <label htmlFor="plat-ano" className="form-label">
                                        Ano de lançamento
                                    </label>
                                    <input
                                        id="plat-ano"
                                        type="number"
                                        className={`form-control ${erroAno ? "is-invalid" : ""}`}
                                        value={form.anoLancamento}
                                        onChange={(e) => setForm({ ...form, anoLancamento: e.target.value })}
                                        disabled={salvando}
                                    />
                                    {erroAno && <div className="invalid-feedback">{erroAno}</div>}
                                </div>

                                <div className="d-flex gap-2">
                                    <button
                                        type="submit"
                                        className="btn btn-primary"
                                        disabled={salvando}
                                    >
                                        {salvando ? "Salvando..." : editandoId ? "Salvar" : "Incluir"}
                                    </button>
                                    {editandoId && (
                                        <button
                                            type="button"
                                            className="btn btn-outline-secondary"
                                            onClick={cancelarEdicao}
                                            disabled={salvando}
                                        >
                                            Cancelar
                                        </button>
                                    )}
                                </div>
                            </form>
                        </div>
                    </div>
                </div>

                <div className="col-12 col-lg-8">
                    <div className="card shadow-sm">
                        <div className="card-body">
                            <h2 className="h5 mb-3">Plataformas cadastradas</h2>

                            {carregando && <p className="text-muted">Carregando plataformas...</p>}

                            {!carregando && erroCarga && (
                                <div className="alert alert-danger">{erroCarga}</div>
                            )}

                            {!carregando && !erroCarga && plataformas.length === 0 && (
                                <p className="text-muted mb-0">Nenhuma plataforma cadastrada.</p>
                            )}

                            {!carregando && !erroCarga && plataformas.length > 0 && (
                                <div className="table-responsive">
                                    <table className="table table-striped align-middle mb-0">
                                        <thead>
                                        <tr>
                                            <th>Nome</th>
                                            <th>Fabricante</th>
                                            <th>Ano</th>
                                            <th className="text-end">Ações</th>
                                        </tr>
                                        </thead>
                                        <tbody>
                                        {plataformas.map((item) => (
                                            <tr key={item.id}>
                                                <td>{item.nome}</td>
                                                <td>{item.fabricante}</td>
                                                <td>{item.anoLancamento}</td>
                                                <td className="text-end text-nowrap">
                                                    <button
                                                        type="button"
                                                        className="btn btn-sm btn-outline-primary me-2"
                                                        onClick={() => iniciarEdicao(item)}
                                                    >
                                                        Editar
                                                    </button>
                                                    <button
                                                        type="button"
                                                        className="btn btn-sm btn-outline-danger"
                                                        onClick={() => handleExcluir(item)}
                                                    >
                                                        Excluir
                                                    </button>
                                                </td>
                                            </tr>
                                        ))}
                                        </tbody>
                                    </table>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}