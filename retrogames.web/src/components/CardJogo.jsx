import { Link } from "react-router-dom";
import { formatarPreco } from "../lib/formato";

export default function CardJogo({ jogo, aoAdicionarAoCarrinho }) {
    const generos = jogo.nomesGeneros ?? jogo.generos?.map((g) => g.nome) ?? [];
    const esgotado = Number(jogo.estoque ?? 0) <= 0;

    return (
        <div className="col">
            <article className="rg-card-jogo">
                {/* Moldura geométrica com linhas quebradas nas diagonais (preto + esmeralda + branco) */}
                <svg
                    className="rg-card-moldura"
                    viewBox="0 0 300 220"
                    preserveAspectRatio="none"
                    fill="none"
                    aria-hidden="true"
                >
                    {/* Cantos chanfrados superiores/inferiores e segmentos quebrados */}
                    <path d="M18 2L2 18V74" stroke="#6ee7b7" strokeWidth="2.2" />
                    <path d="M2 94V138" stroke="#10b981" strokeWidth="1.5" strokeDasharray="8 6" />
                    <path d="M2 162V218H82" stroke="#ffffff" strokeWidth="1.8" />
                    <path d="M104 218H198" stroke="#10b981" strokeWidth="1.6" strokeDasharray="10 6" />
                    <path d="M220 218H282L298 202V146" stroke="#6ee7b7" strokeWidth="2.2" />
                    <path d="M298 124V80" stroke="#ffffff" strokeWidth="1.5" strokeDasharray="8 6" />
                    <path d="M298 58V2H214" stroke="#ffffff" strokeWidth="1.8" />
                    <path d="M192 2H106" stroke="#10b981" strokeWidth="1.6" strokeDasharray="10 6" />
                    <path d="M84 2H18" stroke="#6ee7b7" strokeWidth="2.2" />

                    {/* Traços diagonais internos quebrados */}
                    <path d="M24 8L8 24" stroke="#ffffff" strokeWidth="1.4" />
                    <path d="M276 212L292 196" stroke="#ffffff" strokeWidth="1.4" />
                    <circle cx="82" cy="218" r="2.2" fill="#ffffff" />
                    <circle cx="214" cy="2" r="2.2" fill="#6ee7b7" />
                </svg>

                <div className="rg-card-jogo-conteudo">
                    <div className="rg-card-plataforma mb-1">
                        {jogo.nomePlataforma || "Plataforma não informada"}
                        {jogo.anoLancamento ? ` • ${jogo.anoLancamento}` : ""}
                    </div>

                    <h2 className="rg-card-titulo">{jogo.nome}</h2>

                    <p className="rg-card-meta mb-1">
                        <strong>Condição:</strong> {jogo.descricaoCondicao || "—"}
                    </p>

                    <p className="rg-card-meta mb-3">
                        <strong>Gêneros:</strong> {generos.join(", ") || "—"}
                    </p>

                    <div className="mt-auto pt-2" style={{ borderTop: "1px dashed rgba(110, 231, 183, 0.25)" }}>
                        <div className="d-flex align-items-center justify-content-between gap-2 mb-2">
                            <strong className="rg-card-preco">{formatarPreco(jogo.preco)}</strong>
                            {esgotado && (
                                <span className="rg-badge rg-badge-inativo">Esgotado</span>
                            )}
                        </div>

                        <div className="d-grid gap-2">
                            {aoAdicionarAoCarrinho && (
                                <button
                                    type="button"
                                    className="btn rg-btn-primario btn-sm"
                                    disabled={esgotado}
                                    onClick={() => aoAdicionarAoCarrinho(jogo)}
                                >
                                    {esgotado ? "Esgotado" : "Adicionar ao carrinho"}
                                </button>
                            )}

                            <Link
                                to={`/jogos/${jogo.id}`}
                                className="btn rg-btn-contorno btn-sm"
                            >
                                Ver detalhes
                            </Link>
                        </div>
                    </div>
                </div>
            </article>
        </div>
    );
}
