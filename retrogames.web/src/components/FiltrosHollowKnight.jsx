function OrnamentoHollowKnight({ invertido = false }) {
    return (
        <svg
            width="280"
            height="18"
            viewBox="0 0 280 18"
            fill="none"
            aria-hidden="true"
            style={{ transform: invertido ? "scaleY(-1)" : undefined }}
        >
            <path
                d="M8 9H92C102 9 108 3 118 3C126 3 132 9 140 9C148 9 154 3 162 3C172 3 178 9 188 9H272"
                stroke="#6ee7b7"
                strokeWidth="1.2"
                strokeLinecap="round"
            />
            <path d="M140 2L146 9L140 16L134 9Z" fill="#ffffff" stroke="#10b981" strokeWidth="1" />
            <circle cx="72" cy="9" r="2" fill="#ffffff" />
            <circle cx="208" cy="9" r="2" fill="#ffffff" />
        </svg>
    );
}

function CursorHollowKnight({ lado }) {
    return (
        <span className="rg-hk-cursor" aria-hidden="true">
            <svg width="14" height="12" viewBox="0 0 14 12" fill="none">
                {lado === "esquerda" ? (
                    <path d="M2 6L8 2L12 6L8 10L2 6Z" fill="#ffffff" stroke="#6ee7b7" strokeWidth="1" />
                ) : (
                    <path d="M12 6L6 2L2 6L6 10L12 6Z" fill="#ffffff" stroke="#6ee7b7" strokeWidth="1" />
                )}
            </svg>
        </span>
    );
}

function BotaoOpcaoHollowKnight({ texto, ativo, aoClicar }) {
    return (
        <button
            type="button"
            className={`rg-hk-opcao ${ativo ? "ativa" : ""}`}
            aria-pressed={ativo}
            onClick={aoClicar}
        >
            <CursorHollowKnight lado="esquerda" />
            <span>{texto}</span>
            <CursorHollowKnight lado="direita" />
        </button>
    );
}

export default function FiltrosHollowKnight({
    plataformas,
    generos,
    idPlataformaSelecionada,
    idGeneroSelecionado,
    aoSelecionarPlataforma,
    aoSelecionarGenero,
    temFiltrosAtivos,
    aoLimparFiltros,
}) {
    return (
        <section className="rg-filtros-hk" aria-label="Filtros de plataforma e gênero">
            <div className="rg-hk-ornamento-topo">
                <OrnamentoHollowKnight />
            </div>

            <div>
                <h2 className="rg-hk-grupo-titulo">Plataformas</h2>
                <div className="rg-hk-lista" role="group" aria-label="Filtrar por plataforma">
                    <BotaoOpcaoHollowKnight
                        texto="Todas"
                        ativo={String(idPlataformaSelecionada) === ""}
                        aoClicar={() => aoSelecionarPlataforma("")}
                    />
                    {plataformas.map((p) => (
                        <BotaoOpcaoHollowKnight
                            key={p.id}
                            texto={p.nome}
                            ativo={String(idPlataformaSelecionada) === String(p.id)}
                            aoClicar={() => aoSelecionarPlataforma(String(p.id))}
                        />
                    ))}
                </div>
            </div>

            <div className="rg-hk-divisor" />

            <div>
                <h2 className="rg-hk-grupo-titulo">Gêneros</h2>
                <div className="rg-hk-lista" role="group" aria-label="Filtrar por gênero">
                    <BotaoOpcaoHollowKnight
                        texto="Todos"
                        ativo={String(idGeneroSelecionado) === ""}
                        aoClicar={() => aoSelecionarGenero("")}
                    />
                    {generos.map((g) => (
                        <BotaoOpcaoHollowKnight
                            key={g.id}
                            texto={g.nome}
                            ativo={String(idGeneroSelecionado) === String(g.id)}
                            aoClicar={() => aoSelecionarGenero(String(g.id))}
                        />
                    ))}
                </div>
            </div>

            {temFiltrosAtivos && (
                <div className="text-center mt-3">
                    <button
                        type="button"
                        className="btn btn-sm rg-btn-contorno"
                        onClick={aoLimparFiltros}
                    >
                        Limpar filtros ativos
                    </button>
                </div>
            )}

            <div className="rg-hk-ornamento-base">
                <OrnamentoHollowKnight invertido />
            </div>
        </section>
    );
}
