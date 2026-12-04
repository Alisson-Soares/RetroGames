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
    obterSessaoAtual,
} from "./services/api";

const FORM_INICIAL = {
    id: null,
    nome: "",
    descricao: "",
    anoLancamento: 1995,
    preco: "99.90",
    estoque: 10,
    idPlataforma: "",
    idCondicaoJogo: 1,
    idsGeneros: [],
};

export default function App() {
    const [jogos, setJogos] = useState([]);
    const [generos, setGeneros] = useState([]);
    const [plataformas, setPlataformas] = useState([]);
    const [condicoes, setCondicoes] = useState([]);

    const [busca, setBusca] = useState("");
    const [generoSelecionado, setGeneroSelecionado] = useState("");
    const [pagina, setPagina] = useState(1);
    const [total, setTotal] = useState(0);
    const [carregando, setCarregando] = useState(false);
    const [erro, setErro] = useState("");
    const [aviso, setAviso] = useState("");

    const [usuarioLogado, setUsuarioLogado] = useState(null);
    const [emailLogin, setEmailLogin] = useState("");
    const [senhaLogin, setSenhaLogin] = useState("");
    const [erroLogin, setErroLogin] = useState("");
    const [enviandoLogin, setEnviandoLogin] = useState(false);

    const [jogoDetalhe, setJogoDetalhe] = useState(null);
    const [formJogo, setFormJogo] = useState(FORM_INICIAL);
    const [salvandoJogo, setSalvandoJogo] = useState(false);

    const tamanhoPagina = 6;
    const isAdmin = usuarioLogado?.perfil === "Administrador";

    async function carregarCatalogo(paginaAlvo = pagina, buscaAlvo = busca, generoAlvo = generoSelecionado) {
        setCarregando(true);
        setErro("");
        try {
            const dados = await listarJogos({
                busca: buscaAlvo,
                idsGeneros: generoAlvo ? [Number(generoAlvo)] : [],
                pagina: paginaAlvo,
                tamanhoPagina,
            });
            setJogos(dados.itens || []);
            setTotal(dados.totalItens ?? dados.total ?? 0);
        } catch (e) {
            setErro(e.message);
        } finally {
            setCarregando(false);
        }
    }

    useEffect(() => {
        obterSessaoAtual()
            .then(setUsuarioLogado)
            .catch(() => setUsuarioLogado(null));

        listarGeneros()
            .then(setGeneros)
            .catch((e) => setErro(e.message));

        listarPlataformas()
            .then((lista) => {
                setPlataformas(lista || []);
                if (lista?.length) {
                    setFormJogo((prev) => ({ ...prev, idPlataforma: prev.idPlataforma || lista[0].id }));
                }
            })
            .catch(() => {});

        listarCondicoesJogo()
            .then((lista) => {
                setCondicoes(lista || []);
                if (lista?.length) {
                    setFormJogo((prev) => ({ ...prev, idCondicaoJogo: prev.idCondicaoJogo || lista[0].id }));
                }
            })
            .catch(() => {});
    }, []);

    useEffect(() => {
        let ativo = true;
        setCarregando(true);
        setErro("");

        listarJogos({
            busca,
            idsGeneros: generoSelecionado ? [Number(generoSelecionado)] : [],
            pagina,
            tamanhoPagina,
        })
            .then((dados) => {
                if (!ativo) return;
                setJogos(dados.itens || []);
                setTotal(dados.totalItens ?? dados.total ?? 0);
            })
            .catch((e) => {
                if (ativo) setErro(e.message);
            })
            .finally(() => {
                if (ativo) setCarregando(false);
            });

        return () => {
            ativo = false;
        };
    }, [busca, generoSelecionado, pagina]);

    async function handleLogin(e) {
        e.preventDefault();
        setErroLogin("");
        setEnviandoLogin(true);
        try {
            const usuario = await loginAdmin(emailLogin, senhaLogin);
            setUsuarioLogado(usuario);
            setEmailLogin("");
            setSenhaLogin("");
        } catch (err) {
            setErroLogin(err.message || "Falha ao autenticar.");
        } finally {
            setEnviandoLogin(false);
        }
    }

    async function handleLogout() {
        setErroLogin("");
        try {
            await logoutAdmin();
        } finally {
            setUsuarioLogado(null);
            setFormJogo((prev) => ({
                ...FORM_INICIAL,
                idPlataforma: plataformas[0]?.id || "",
                idCondicaoJogo: condicoes[0]?.id || 1,
            }));
        }
    }

    async function handleVerDetalhe(id) {
        setErro("");
        try {
            const detalhe = await buscarDetalheJogo(id);
            setJogoDetalhe(detalhe);
        } catch (e) {
            setErro(e.message);
        }
    }

    function iniciarEdicao(jogo) {
        setAviso("");
        setErro("");
        setFormJogo({
            id: jogo.id,
            nome: jogo.nome || "",
            descricao: jogo.descricao || "",
            anoLancamento: jogo.anoLancamento || 1995,
            preco: String(jogo.preco ?? "0.00"),
            estoque: jogo.estoque ?? 0,
            idPlataforma: jogo.idPlataforma || plataformas[0]?.id || "",
            idCondicaoJogo: jogo.idCondicaoJogo || condicoes[0]?.id || 1,
            idsGeneros: jogo.idsGeneros || [],
        });
    }

    function alternarGeneroForm(idGenero) {
        setFormJogo((prev) => {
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

        if (!formJogo.idsGeneros.length) {
            setErro("Selecione ao menos um gênero para o jogo.");
            return;
        }

        const payload = {
            nome: formJogo.nome.trim(),
            descricao: formJogo.descricao.trim() || null,
            anoLancamento: Number(formJogo.anoLancamento),
            preco: Number(formJogo.preco),
            estoque: Number(formJogo.estoque),
            idPlataforma: Number(formJogo.idPlataforma),
            idCondicaoJogo: Number(formJogo.idCondicaoJogo),
            idsGeneros: formJogo.idsGeneros.map(Number),
        };

        setSalvandoJogo(true);
        try {
            if (formJogo.id) {
                await alterarJogo(formJogo.id, payload);
                setAviso("Jogo atualizado com sucesso.");
            } else {
                await criarJogo(payload);
                setAviso("Jogo cadastrado com sucesso.");
            }
            setFormJogo({
                ...FORM_INICIAL,
                idPlataforma: plataformas[0]?.id || "",
                idCondicaoJogo: condicoes[0]?.id || 1,
            });
            await carregarCatalogo(pagina);
        } catch (err) {
            setErro(err.message);
        } finally {
            setSalvandoJogo(false);
        }
    }

    async function handleDesativarJogo(id) {
        setErro("");
        setAviso("");
        try {
            await desativarJogo(id);
            setAviso("Jogo desativado com sucesso.");
            if (jogoDetalhe?.id === id) setJogoDetalhe(null);
            await carregarCatalogo(pagina);
        } catch (err) {
            setErro(err.message);
        }
    }

    const totalPaginas = Math.max(1, Math.ceil(total / tamanhoPagina));
    const generosDetalhe = jogoDetalhe
        ? (jogoDetalhe.nomesGeneros ?? jogoDetalhe.generos?.map((g) => g.nome) ?? [])
        : [];

    return (
        <main style={{ maxWidth: 960, margin: "2rem auto", fontFamily: "sans-serif", padding: "0 1rem" }}>
            <header style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "1rem", flexWrap: "wrap", marginBottom: "1.5rem" }}>
                <h1 style={{ margin: 0 }}>RetroGames — Catálogo</h1>

                {usuarioLogado ? (
                    <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
                        <span>
                            Logado como <strong>{usuarioLogado.nome}</strong> ({usuarioLogado.perfil})
                        </span>
                        <button type="button" onClick={handleLogout}>
                            Sair
                        </button>
                    </div>
                ) : (
                    <form onSubmit={handleLogin} style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap", alignItems: "center" }}>
                        <input
                            type="email"
                            placeholder="E-mail admin"
                            value={emailLogin}
                            onChange={(e) => setEmailLogin(e.target.value)}
                            required
                        />
                        <input
                            type="password"
                            placeholder="Senha"
                            value={senhaLogin}
                            onChange={(e) => setSenhaLogin(e.target.value)}
                            required
                        />
                        <button type="submit" disabled={enviandoLogin}>
                            {enviandoLogin ? "Entrando..." : "Entrar"}
                        </button>
                    </form>
                )}
            </header>

            {erroLogin && <p style={{ color: "crimson" }}>{erroLogin}</p>}
            {aviso && <p style={{ color: "seagreen" }}>{aviso}</p>}
            {erro && <p style={{ color: "crimson" }}>{erro}</p>}

            {isAdmin && (
                <section style={{ border: "1px solid #8bc38b", borderRadius: 8, padding: "1rem", marginBottom: "1.5rem" }}>
                    <h2 style={{ marginTop: 0 }}>{formJogo.id ? `Editar Jogo #${formJogo.id}` : "Novo Jogo (Admin)"}</h2>
                    <form onSubmit={handleSalvarJogo} style={{ display: "grid", gap: "0.75rem" }}>
                        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: "0.75rem" }}>
                            <input
                                type="text"
                                placeholder="Nome do jogo"
                                value={formJogo.nome}
                                onChange={(e) => setFormJogo({ ...formJogo, nome: e.target.value })}
                                required
                            />
                            <input
                                type="number"
                                placeholder="Ano"
                                value={formJogo.anoLancamento}
                                onChange={(e) => setFormJogo({ ...formJogo, anoLancamento: e.target.value })}
                                required
                            />
                            <input
                                type="number"
                                step="0.01"
                                placeholder="Preço"
                                value={formJogo.preco}
                                onChange={(e) => setFormJogo({ ...formJogo, preco: e.target.value })}
                                required
                            />
                            <input
                                type="number"
                                placeholder="Estoque"
                                value={formJogo.estoque}
                                onChange={(e) => setFormJogo({ ...formJogo, estoque: e.target.value })}
                                required
                            />
                        </div>

                        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: "0.75rem" }}>
                            <select
                                value={formJogo.idPlataforma}
                                onChange={(e) => setFormJogo({ ...formJogo, idPlataforma: e.target.value })}
                                required
                            >
                                <option value="">Selecione a plataforma</option>
                                {plataformas.map((p) => (
                                    <option key={p.id} value={p.id}>
                                        {p.nome}
                                    </option>
                                ))}
                            </select>

                            <select
                                value={formJogo.idCondicaoJogo}
                                onChange={(e) => setFormJogo({ ...formJogo, idCondicaoJogo: e.target.value })}
                                required
                            >
                                {condicoes.map((c) => (
                                    <option key={c.id} value={c.id}>
                                        {c.descricao}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <input
                            type="text"
                            placeholder="Descrição (opcional)"
                            value={formJogo.descricao}
                            onChange={(e) => setFormJogo({ ...formJogo, descricao: e.target.value })}
                        />

                        <div>
                            <strong>Gêneros:</strong>
                            <div style={{ display: "flex", gap: "0.75rem", flexWrap: "wrap", marginTop: "0.25rem" }}>
                                {generos.map((g) => (
                                    <label key={g.id} style={{ display: "flex", alignItems: "center", gap: "0.25rem" }}>
                                        <input
                                            type="checkbox"
                                            checked={formJogo.idsGeneros.includes(g.id)}
                                            onChange={() => alternarGeneroForm(g.id)}
                                        />
                                        {g.nome}
                                    </label>
                                ))}
                            </div>
                        </div>

                        <div style={{ display: "flex", gap: "0.5rem" }}>
                            <button type="submit" disabled={salvandoJogo}>
                                {salvandoJogo ? "Salvando..." : formJogo.id ? "Salvar alterações" : "Cadastrar jogo"}
                            </button>
                            {formJogo.id && (
                                <button
                                    type="button"
                                    onClick={() =>
                                        setFormJogo({
                                            ...FORM_INICIAL,
                                            idPlataforma: plataformas[0]?.id || "",
                                            idCondicaoJogo: condicoes[0]?.id || 1,
                                        })
                                    }
                                >
                                    Cancelar edição
                                </button>
                            )}
                        </div>
                    </form>
                </section>
            )}

            {jogoDetalhe && (
                <section style={{ border: "1px solid #888", borderRadius: 8, padding: "1rem", marginBottom: "1.5rem" }}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                        <h2 style={{ margin: 0 }}>{jogoDetalhe.nome}</h2>
                        <button type="button" onClick={() => setJogoDetalhe(null)}>
                            Fechar
                        </button>
                    </div>
                    <p>{jogoDetalhe.descricao || "Sem descrição cadastrada."}</p>
                    <p>
                        <strong>Plataforma:</strong> {jogoDetalhe.nomePlataforma || "—"} ({jogoDetalhe.anoLancamento}) |{" "}
                        <strong>Condição:</strong> {jogoDetalhe.descricaoCondicao || "—"}
                    </p>
                    <p>
                        <strong>Preço:</strong> R$ {Number(jogoDetalhe.preco).toFixed(2)} | <strong>Estoque:</strong> {jogoDetalhe.estoque}
                    </p>
                    <p>
                        <strong>Gêneros:</strong> {generosDetalhe.join(", ") || "—"}
                    </p>
                </section>
            )}

            <div style={{ display: "flex", gap: "0.75rem", marginBottom: "1.5rem", flexWrap: "wrap" }}>
                <input
                    type="text"
                    placeholder="Buscar jogo por nome..."
                    value={busca}
                    onChange={(e) => {
                        setBusca(e.target.value);
                        setPagina(1);
                    }}
                />

                <select
                    value={generoSelecionado}
                    onChange={(e) => {
                        setGeneroSelecionado(e.target.value);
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
            </div>

            {carregando && <p>Carregando catálogo...</p>}

            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))", gap: "1rem" }}>
                {jogos.map((jogo) => (
                    <article key={jogo.id} style={{ border: "1px solid #ccc", borderRadius: 8, padding: "1rem" }}>
                        <h3>{jogo.nome}</h3>
                        <p><strong>Plataforma:</strong> {jogo.nomePlataforma || "—"} ({jogo.anoLancamento})</p>
                        <p><strong>Condição:</strong> {jogo.descricaoCondicao || "—"}</p>
                        <p><strong>Preço:</strong> R$ {Number(jogo.preco).toFixed(2)} | <strong>Estoque:</strong> {jogo.estoque}</p>
                        <p><strong>Gêneros:</strong> {(jogo.nomesGeneros || []).join(", ") || "—"}</p>

                        <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap", marginTop: "0.75rem" }}>
                            <button type="button" onClick={() => handleVerDetalhe(jogo.id)}>
                                Detalhes
                            </button>
                            {isAdmin && (
                                <>
                                    <button type="button" onClick={() => iniciarEdicao(jogo)}>
                                        Editar
                                    </button>
                                    <button type="button" onClick={() => handleDesativarJogo(jogo.id)}>
                                        Desativar
                                    </button>
                                </>
                            )}
                        </div>
                    </article>
                ))}
            </div>

            <div style={{ display: "flex", gap: "1rem", alignItems: "center", marginTop: "1.5rem" }}>
                <button disabled={pagina <= 1} onClick={() => setPagina((p) => p - 1)}>
                    Anterior
                </button>
                <span>Página {pagina} de {totalPaginas} ({total} jogos)</span>
                <button disabled={pagina >= totalPaginas} onClick={() => setPagina((p) => p + 1)}>
                    Próxima
                </button>
            </div>
        </main>
    );
}