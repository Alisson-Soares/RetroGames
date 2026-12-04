export default function IlustracaoGuardioesCarrinho({ totalItens }) {
    return (
        <div className="rg-guardioes-cena">
            <div className="d-flex flex-column flex-md-row align-items-center justify-content-between gap-3">
                <div className="flex-grow-1" style={{ width: "100%" }}>
                    <svg
                        viewBox="0 0 640 210"
                        className="rg-guardioes-svg"
                        fill="none"
                        aria-hidden="true"
                    >
                        {/* Fundo de circuito e círculos pontilhados */}
                        <circle cx="320" cy="108" r="88" stroke="#10b981" strokeWidth="1.2" strokeDasharray="3 6" opacity="0.5" />
                        <circle cx="135" cy="108" r="64" stroke="#6ee7b7" strokeWidth="1" strokeDasharray="2 5" opacity="0.35" />
                        <circle cx="505" cy="108" r="64" stroke="#6ee7b7" strokeWidth="1" strokeDasharray="2 5" opacity="0.35" />
                        <path d="M30 184H610" stroke="#6ee7b7" strokeWidth="2" strokeLinecap="round" />

                        {/* 1. CJ (GTA) à esquerda segurando cartucho */}
                        <g transform="translate(70, 26)">
                            {/* Cabeça + corte baixo */}
                            <rect x="44" y="16" width="28" height="32" rx="12" fill="#0a2a1e" stroke="#ffffff" strokeWidth="2" />
                            <path d="M44 26C44 17 50 13 58 13C66 13 72 17 72 26" fill="#03110c" stroke="#6ee7b7" strokeWidth="1.5" />
                            {/* Óculos escuros Grove Street */}
                            <rect x="48" y="27" width="8" height="5" rx="1.5" fill="#ffffff" />
                            <rect x="60" y="27" width="8" height="5" rx="1.5" fill="#ffffff" />
                            <line x1="56" y1="29" x2="60" y2="29" stroke="#ffffff" strokeWidth="1.4" />
                            {/* Regata branca clássica + detalhes verdes */}
                            <path
                                d="M36 52L46 48H70L80 52L76 106H40Z"
                                fill="#ffffff"
                                stroke="#10b981"
                                strokeWidth="2"
                            />
                            <path d="M50 48L54 64M66 48L62 64" stroke="#062117" strokeWidth="2" />
                            {/* Calça verde Grove Street */}
                            <path d="M41 106L38 156H54L58 122L62 156H78L75 106Z" fill="#0a2a1e" stroke="#6ee7b7" strokeWidth="1.8" />
                            {/* Braço e cartucho protegido */}
                            <path d="M77 58L102 74L92 86L72 74" fill="#0a2a1e" stroke="#ffffff" strokeWidth="1.8" />
                            <rect x="92" y="64" width="28" height="36" rx="4" fill="#03110c" stroke="#6ee7b7" strokeWidth="2" />
                            <rect x="97" y="70" width="18" height="11" fill="#10b981" />
                            <text x="106" y="92" textAnchor="middle" fill="#ffffff" fontSize="6" fontWeight="700">
                                GTA
                            </text>
                        </g>

                        {/* 2. Caçador (Monster Hunter World) ao centro protegendo a pilha de jogos */}
                        <g transform="translate(244, 14)">
                            {/* Espada Grande erguida atrás */}
                            <path d="M108 8L124 22L86 122L72 114Z" fill="#d1fae5" stroke="#10b981" strokeWidth="2" />
                            <line x1="68" y1="120" x2="90" y2="128" stroke="#ffffff" strokeWidth="3" strokeLinecap="round" />

                            {/* Elmo com chifres de Caçador */}
                            <path d="M48 24L32 8L54 18H76L98 8L82 24L84 46L65 54L46 46Z" fill="#0a2a1e" stroke="#ffffff" strokeWidth="2" />
                            <path d="M52 32H78L74 40H56Z" fill="#03110c" stroke="#6ee7b7" strokeWidth="1.5" />
                            {/* Ombreiras e armadura */}
                            <path d="M26 56L46 48H84L104 56L94 114H36Z" fill="#0f3a29" stroke="#6ee7b7" strokeWidth="2" />
                            <path d="M22 56C22 46 36 44 44 54L36 68Z" fill="#ffffff" stroke="#10b981" strokeWidth="1.6" />
                            <path d="M108 56C108 46 94 44 86 54L94 68Z" fill="#ffffff" stroke="#10b981" strokeWidth="1.6" />

                            {/* Pilha de caixas de jogos protegida à frente */}
                            <g transform="translate(26, 98)">
                                <rect x="0" y="28" width="78" height="22" rx="3" fill="#03110c" stroke="#ffffff" strokeWidth="1.8" />
                                <rect x="8" y="8" width="62" height="20" rx="3" fill="#062117" stroke="#6ee7b7" strokeWidth="1.8" />
                                <rect x="18" y="-10" width="44" height="18" rx="3" fill="#10b981" stroke="#ffffff" strokeWidth="1.6" />
                                <circle cx="40" cy="-1" r="4" fill="#ffffff" />
                            </g>
                        </g>

                        {/* 3. Cuphead à direita segurando jogo e vigiando */}
                        <g transform="translate(444, 24)">
                            {/* Canudo dobrado */}
                            <path d="M72 22L86 2L102 8" stroke="#ffffff" strokeWidth="5.5" strokeLinecap="round" strokeLinejoin="round" />
                            <path d="M72 22L86 2L102 8" stroke="#10b981" strokeWidth="2" strokeDasharray="4 4" strokeLinecap="round" />
                            {/* Cabeça de xícara */}
                            <path d="M34 30H94L88 68C86 78 42 78 40 68Z" fill="#ffffff" stroke="#10b981" strokeWidth="2" />
                            <path d="M35 38C22 38 20 56 36 56" stroke="#ffffff" strokeWidth="3.5" strokeLinecap="round" />
                            {/* Olhos */}
                            <ellipse cx="55" cy="49" rx="7" ry="10" fill="#03110c" />
                            <ellipse cx="73" cy="49" rx="7" ry="10" fill="#03110c" />
                            <circle cx="57" cy="47" r="2.2" fill="#ffffff" />
                            <circle cx="75" cy="47" r="2.2" fill="#ffffff" />
                            {/* Corpo e calção esmeralda */}
                            <rect x="48" y="76" width="32" height="32" rx="6" fill="#03110c" stroke="#ffffff" strokeWidth="1.8" />
                            <rect x="46" y="96" width="36" height="18" rx="4" fill="#10b981" stroke="#ffffff" strokeWidth="1.8" />
                            {/* Pernas e sapatos */}
                            <path d="M54 114V146M74 114V146" stroke="#ffffff" strokeWidth="3" strokeLinecap="round" />
                            <ellipse cx="50" cy="150" rx="10" ry="5" fill="#d1fae5" stroke="#10b981" strokeWidth="1.5" />
                            <ellipse cx="78" cy="150" rx="10" ry="5" fill="#d1fae5" stroke="#10b981" strokeWidth="1.5" />
                            {/* Caixa de jogo na mão esquerda + faísca na direita */}
                            <rect x="12" y="76" width="28" height="34" rx="4" fill="#062117" stroke="#6ee7b7" strokeWidth="2" />
                            <circle cx="26" cy="93" r="6" stroke="#ffffff" strokeWidth="1.5" strokeDasharray="2 2" />
                            <path d="M80 86L106 80" stroke="#ffffff" strokeWidth="3" strokeLinecap="round" />
                            <path d="M110 74L122 70L116 80L125 86L112 86" stroke="#6ee7b7" strokeWidth="2" strokeLinecap="round" />
                        </g>
                    </svg>
                </div>

                <div className="text-center text-md-start" style={{ maxWidth: 260 }}>
                    <span className="rg-badge rg-badge-ativo mb-2">
                        {totalItens} {totalItens === 1 ? "jogo protegido" : "jogos protegidos"}
                    </span>
                    <h2
                        className="h5 mb-1"
                        style={{ fontFamily: "var(--rg-fonte-titulo)", color: "#ffffff" }}
                    >
                        Esquadrão em Guarda
                    </h2>
                    <p className="small mb-0" style={{ color: "var(--rg-menta-clara)" }}>
                        CJ, o Caçador do Novo Mundo e Cuphead estão protegendo os itens do seu carrinho até você finalizar o pedido.
                    </p>
                </div>
            </div>
        </div>
    );
}
