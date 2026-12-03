import { useEffect, useState } from "react";
import {
    alterarJogo,
    buscarDetalheJogo,
    criarJogo,
    desativarJogo,
    listarCondicoesJogo,
    listarGeneros,
    listarJogos,
    listarPlataformas,
    loginAdmin,
    logoutAdmin,
    obterTokenSalvo,
} from "./services/api";

const FORM_VAZIO = {
    nome: "",
    descricao: "",
    anoLancamento: 1995,
    preco: 100,
    estoque: 1,
    idPlataforma: "",
    idCondicaoJogo: "",
    idsGeneros: [],
};

export default function App() {
    const [jogos, setJogos] = useState([]);
    const [generos, setGeneros] = useState([]);
    const [plataformas, setPlataformas] = useState([]);
    const [condicoes, setCondicoes] = useState([]);
    const [busca, setBusca] = useState("");
    const [generoId, setGeneroId] = useState("");
    const [pagina, setPagina] = useState(1);
    const [total, setTotal] = useState(0);
    const [jogoDetalhe, setJogoDetalhe] = useState(null);
    const [recarga, setRecarga] = useState(0);

    const [email, setEmail] = useState("admin@retrogames.local");
    const [senha, setSenha] = useState("");
    const [autenticado, setAutenticado] = useState(() => Boolean(obterTokenSalvo()));

    const [editandoId, setEditandoId] = useState(null);
    const [form, setForm] = useState(FORM_VAZIO);

    const [carregando, setCarregando] = useState(false);
    const [erro, setErro] = useState("");
    const [aviso, setAviso] = useState("");

    const tamanhoPagina = 6;

    useEffect(() => {
        Promise.all([listarGeneros(), listarPlataformas(), listarCondicoesJogo()])
            .then(([gens, plats, conds]) => {
                setGeneros(gens);
                setPlataformas(plats);
                setCondicoes(conds);
                setForm((prev) => ({
                    ...prev,
                    idPlataforma: prev.idPlataforma || (plats[0]?.id ?? ""),
                    idCondicaoJogo: prev.idCondicaoJogo || (conds[0]?.id ?? ""),
                }));
            })
            .catch((e) => setErro(`Domínios: ${e.message}`));
    }, []);

    useEffect(() => {
        let ativo = true;
        setCarregando(true);
        setErro("");

        listarJogos({
            busca,
            idsGeneros: generoId ? [Number(generoId)] : [],
            pagina,
            tamanhoPagina,
        })
            .then((dados) => {
                if (!ativo) return;
                setJogos(dados.itens ?? dados.Itens ?? []);
                setTotal(dados.totalItens ?? dados.total ?? dados.Total ?? 0);
            })
            .catch((e) => {
                if (ativo) setErro(`Catálogo: ${e.message}`);
            })
            .finally(() => {
                if (ativo) setCarregando(false);
            });

        return () => {
            ativo = false;
        };
    }, [busca, generoId, pagina, recarga]);

    async function handleLogin(e) {
        e.preventDefault();
        setErro("");
        setAviso("");
        try {
            const resp = await loginAdmin(email, senha);
            setAutenticado(true);
            setSenha("");
            setAviso(`Autenticado como ${resp.nome} (${resp.perfil}).`);
        } catch (err) {
            setErro(err.message);
        }
    }

    function handleLogout() {
        logoutAdmin();
        setAutenticado(false);
        setEditandoId(null);
        setForm(FORM_VAZIO);
        setAviso("Sessão encerrada.");
    }

    async function handleVerDetalhe(id) {
        setErro("");
        try {
            const detalhe = await buscarDetalheJogo(id);
            setJogoDetalhe(detalhe);
        } catch (err) {
            setErro(err.message);
        }
    }

    function iniciarEdicao(jogo) {
        setErro("");
        setAviso("");
        setEditandoId(jogo.id);
        setForm({
            nome: jogo.nome,
            descricao: jogo.descricao || "",
            anoLancamento: jogo.anoLancamento,
            preco: jogo.preco,
            estoque: jogo.estoque,
            idPlataforma: jogo.idPlataforma ?? jogo.plataforma?.id ?? plataformas[0]?.id ?? "",
            idCondicaoJogo: jogo.idCondicaoJogo ?? jogo.condicaoJogo?.id ?? condicoes[0]?.id ?? "",
            idsGeneros: (jogo.generos || []).map((g) => g.id),
        });
    }

    function alternarGeneroForm(idGenero) {
        setForm((prev) => {
            const existe = prev.idsGeneros.includes(idGenero);
            return {
                ...prev,
                idsGeneros: existe
                    ? prev.idsGeneros.filter((id) => id !== idGenero)
                    : [...prev.idsGeneros, idGenero],
            };
        });
    }

    async function handleSalvarJogo(e) {
        e.preventDefault();
        setErro("");
        setAviso("");

        const payload = {
            nome: form.nome,
            descricao: form.descricao || null,
            anoLancamento: Number(form.anoLancamento),
            preco: Number(form.preco),
            estoque: Number(form.estoque),
            idPlataforma: Number(form.idPlataforma),
            idCondicaoJogo: Number(form.idCondicaoJogo),
            idsGeneros: form.idsGeneros.map(Number),
        };

        try {
            if (editandoId) {
                await alterarJogo(editandoId, payload);
                setAviso("Jogo alterado com sucesso.");
            } else {
                await criarJogo(payload);
                setAviso("Jogo cadastrado com sucesso.");
            }
            setEditandoId(null);
            setForm({
                ...FORM_VAZIO,
                idPlataforma: plataformas[0]?.id ?? "",
                idCondicaoJogo: condicoes[0]?.id ?? "",
            });
            setRecarga((r) => r + 1);
        } catch (err) {
            setErro(err.message);
        }
    }

    async function handleDesativar(id, nome) {
        setErro("");
        setAviso("");
        try {
            await desativarJogo(id);
            setAviso(`"${nome}" foi desativado do catálogo.`);
            if (jogoDetalhe?.id === id) setJogoDetalhe(null);
            setRecarga((r) => r + 1);
        } catch (err) {
            setErro(err.message);
        }
    }

    const totalPaginas = Math.max(1, Math.ceil(total / tamanhoPagina));

    return (
        <main style={{ maxWidth: 980, margin: "2rem auto", fontFamily: "sans-serif", padding: "0 1rem" }}>
            <header style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "1rem", flexWrap: "wrap", marginBottom: "1.5rem" }}>
                <h1 style={{ margin: 0 }}>RetroGames</h1>

                {autenticado ? (
                    <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
                        <span>Modo Administrador ativo</span>
                        <button onClick={handleLogout}>Sair</button>
                    </div>
                ) : (
                    <form onSubmit={handleLogin} style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap" }}>
                        <input
                            type="email"
                            placeholder="E-mail"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            required
                        />
                        <input
                            type="password"
                            placeholder="Senha"
                            value={senha}
                            onChange={(e) => setSenha(e.target.value)}
                            required
                        />
                        <button type="submit">Entrar</button>
                    </form>
                )}
            </header>

            {aviso && <p style={{ color: "seagreen", fontWeight: "bold" }}>{aviso}</p>}
            {erro && <p style={{ color: "crimson", fontWeight: "bold" }}>{erro}</p>}

            {autenticado && (
                <section style={{ border: "1px solid #bbb", borderRadius: 8, padding: "1rem", marginBottom: "1.5rem", background: "#f7f7f7" }}>
                    <h2 style={{ marginTop: 0 }}>{editandoId ? `Editando Jogo #${editandoId}` : "Cadastrar Novo Jogo"}</h2>
                    <form onSubmit={handleSalvarJogo} style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: "0.75rem" }}>
                        <input
                            type="text"
                            placeholder="Nome do jogo"
                            value={form.nome}
                            onChange={(e) => setForm({ ...form, nome: e.target.value })}
                            required
                        />
                        <input
                            type="number"
                            placeholder="Ano"
                            value={form.anoLancamento}
                            onChange={(e) => setForm({ ...form, anoLancamento: e.target.value })}
                            required
                        />
                        <input
                            type="number"
                            step="0.01"
                            placeholder="Preço (R$)"
                            value={form.preco}
                            onChange={(e) => setForm({ ...form, preco: e.target.value })}
                            required
                        />
                        <input
                            type="number"
                            placeholder="Estoque"
                            value={form.estoque}
                            onChange={(e) => setForm({ ...form, estoque: e.target.value })}
                            required
                        />
                        <select
                            value={form.idPlataforma}
                            onChange={(e) => setForm({ ...form, idPlataforma: e.target.value })}
                            required
                        >
                            {plataformas.map((p) => (
                                <option key={p.id} value={p.id}>{p.nome}</option>
                            ))}
                        </select>
                        <select
                            value={form.idCondicaoJogo}
                            onChange={(e) => setForm({ ...form, idCondicaoJogo: e.target.value })}
                            required
                        >
                            {condicoes.map((c) => (
                                <option key={c.id} value={c.id}>{c.descricao}</option>
                            ))}
                        </select>
                        <input
                            type="text"
                            placeholder="Descrição (opcional)"
                            value={form.descricao}
                            onChange={(e) => setForm({ ...form, descricao: e.target.value })}
                            style={{ gridColumn: "1 / -1" }}
                        />
                        <div style={{ gridColumn: "1 / -1", display: "flex", gap: "0.75rem", flexWrap: "wrap", alignItems: "center" }}>
                            <strong>Gêneros:</strong>
                            {generos.map((g) => (
                                <label key={g.id} style={{ display: "flex", gap: "0.25rem", alignItems: "center" }}>
                                    <input
                                        type="checkbox"
                                        checked={form.idsGeneros.includes(g.id)}
                                        onChange={() => alternarGeneroForm(g.id)}
                                    />
                                    {g.nome}
                                </label>
                            ))}
                        </div>
                        <div style={{ gridColumn: "1 / -1", display: "flex", gap: "0.5rem" }}>
                            <button type="submit">{editandoId ? "Salvar alterações" : "Cadastrar jogo"}</button>
                            {editandoId && (
                                <button
                                    type="button"
                                    onClick={() => {
                                        setEditandoId(null);
                                        setForm(FORM_VAZIO);
                                    }}
                                >
                                    Cancelar edição
                                </button>
                            )}
                        </div>
                    </form>
                </section>
            )}

            <section style={{ display: "flex", gap: "0.75rem", marginBottom: "1.5rem", flexWrap: "wrap" }}>
                <input
                    type="text"
                    placeholder="Buscar por nome (ex: Mario, Zelda)..."
                    value={busca}
                    onChange={(e) => {
                        setBusca(e.target.value);
                        setPagina(1);
                    }}
                />

                <select
                    value={generoId}
                    onChange={(e) => {
                        setGeneroId(e.target.value);
                        setPagina(1);
                    }}
                >
                    <option value="">Todos os gêneros</option>
                    {generos.map((g) => (
                        <option key={g.id} value={g.id}>
                            {g.nome}
                        </option>
                    ))}
                </select>

                {(busca || generoId) && (
                    <button
                        type="button"
                        onClick={() => {
                            setBusca("");
                            setGeneroId("");
                            setPagina(1);
                        }}
                    >
                        Limpar filtros
                    </button>
                )}
            </section>

            {carregando && <p>Carregando catálogo...</p>}

            {!carregando && !erro && jogos.length === 0 && (
                <p>Nenhum jogo encontrado para o filtro atual.</p>
            )}

            <section style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(270px, 1fr))", gap: "1rem" }}>
                {jogos.map((jogo) => (
                    <article key={jogo.id} style={{ border: "1px solid #ccc", borderRadius: 8, padding: "1rem" }}>
                        <h3 style={{ marginTop: 0 }}>{jogo.nome}</h3>
                        <p><strong>Plataforma:</strong> {jogo.nomePlataforma ?? jogo.plataforma?.nome} ({jogo.anoLancamento})</p>
                        <p><strong>Condição:</strong> {jogo.descricaoCondicao ?? jogo.condicaoJogo?.descricao}</p>
                        <p><strong>Preço:</strong> R$ {Number(jogo.preco).toFixed(2)} | <strong>Estoque:</strong> {jogo.estoque}</p>
                        <p>
                            <strong>Gêneros:</strong>{" "}
                            {(jogo.nomesGeneros ?? jogo.generos?.map((g) => g.nome) ?? []).join(", ")}
                        </p>
                        <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap" }}>
                            <button onClick={() => handleVerDetalhe(jogo.id)}>Ver detalhe</button>
                            {autenticado && (
                                <>
                                    <button onClick={() => iniciarEdicao(jogo)}>Editar</button>
                                    <button onClick={() => handleDesativar(jogo.id, jogo.nome)}>Desativar</button>
                                </>
                            )}
                        </div>
                    </article>
                ))}
            </section>

            {jogoDetalhe && (
                <section style={{ marginTop: "1.5rem", border: "1px solid #888", borderRadius: 8, padding: "1rem", background: "#fafafa" }}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                        <h2 style={{ margin: 0 }}>{jogoDetalhe.nome}</h2>
                        <button onClick={() => setJogoDetalhe(null)}>Fechar</button>
                    </div>
                    <p>{jogoDetalhe.descricao || "Sem descrição cadastrada."}</p>
                    <p>
                        <strong>Plataforma:</strong> {jogoDetalhe.nomePlataforma ?? jogoDetalhe.plataforma?.nome} |{" "}
                        <strong>Preço:</strong> R$ {Number(jogoDetalhe.preco).toFixed(2)} |{" "}
                        <strong>Estoque:</strong> {jogoDetalhe.estoque}
                    </p>
                </section>
            )}

            <footer style={{ display: "flex", gap: "1rem", alignItems: "center", marginTop: "1.5rem" }}>
                <button disabled={pagina <= 1} onClick={() => setPagina((p) => p - 1)}>
                    Anterior
                </button>
                <span>Página {pagina} de {totalPaginas} ({total} jogos)</span>
                <button disabled={pagina >= totalPaginas} onClick={() => setPagina((p) => p + 1)}>
                    Próxima
                </button>
            </footer>
        </main>
    );
}