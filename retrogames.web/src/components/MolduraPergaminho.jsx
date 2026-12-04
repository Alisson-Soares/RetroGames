function ElmosDecorativos() {
    return (
        <div className="rg-elmos-rodape" aria-hidden="true">
            <svg width="260" height="62" viewBox="0 0 260 62" fill="none">
                {/* Elmo 1: Chifres estilo Vessel / Cavaleiro */}
                <g transform="translate(18, 4)">
                    <path
                        d="M14 14C10 4 15 0 20 7C22 10 24 14 25 17H33C34 14 36 10 38 7C43 0 48 4 44 14C48 22 48 38 40 46H18C10 38 10 22 14 14Z"
                        fill="#ffffff"
                        stroke="#10b981"
                        strokeWidth="1.8"
                    />
                    <ellipse cx="23" cy="29" rx="4" ry="5.5" fill="#03110c" />
                    <ellipse cx="35" cy="29" rx="4" ry="5.5" fill="#03110c" />
                </g>

                {/* Elmo 2: Caçador com crista e viseira esmeralda */}
                <g transform="translate(101, 2)">
                    <path
                        d="M12 18L4 6L18 14H40L54 6L46 18L50 38L39 50H19L8 38Z"
                        fill="#0a2a1e"
                        stroke="#6ee7b7"
                        strokeWidth="1.8"
                    />
                    <path d="M29 4V26" stroke="#ffffff" strokeWidth="2.4" strokeLinecap="round" />
                    <path d="M16 26H42L38 35H20Z" fill="#03110c" stroke="#ffffff" strokeWidth="1.4" />
                    <path d="M21 30H37" stroke="#6ee7b7" strokeWidth="2" strokeLinecap="round" />
                </g>

                {/* Elmo 3: Elmo medieval clássico com viseira e pluma */}
                <g transform="translate(184, 4)">
                    <path
                        d="M29 3C36 3 41 7 43 13C37 11 33 11 29 14Z"
                        fill="#6ee7b7"
                    />
                    <path
                        d="M15 22C15 12 22 7 29 7C36 7 43 12 43 22V44L29 50L15 44Z"
                        fill="#d1fae5"
                        stroke="#10b981"
                        strokeWidth="1.8"
                    />
                    <path d="M18 24H40V32H18Z" fill="#03110c" stroke="#062117" strokeWidth="1.2" />
                    <path d="M22 28H36M29 24V46" stroke="#6ee7b7" strokeWidth="1.5" />
                </g>
            </svg>
            <div className="rg-elmos-legenda">Guardiões do Registro RetroGames</div>
        </div>
    );
}

export default function MolduraPergaminho({
    titulo,
    subtitulo,
    seloTexto = "SELO",
    children,
    rodape,
}) {
    return (
        <section className="rg-pergaminho-wrapper">
            <div className="rg-pergaminho-rolo" aria-hidden="true" />

            <div className="rg-pergaminho-folha">
                <div className="rg-pergaminho-borda-interna">
                    <div className="rg-pergaminho-assinatura-cabecalho">
                        <div>
                            <h1 className="h3 rg-pergaminho-titulo">{titulo}</h1>
                            {subtitulo && (
                                <p className="rg-pergaminho-subtitulo mb-0">{subtitulo}</p>
                            )}
                            {/* Traço de assinatura sendo escrito com pena */}
                            <svg
                                width="190"
                                height="30"
                                viewBox="0 0 190 30"
                                fill="none"
                                aria-hidden="true"
                                className="mt-2"
                            >
                                <path
                                    className="rg-assinatura-traco"
                                    d="M4 21C16 11 24 25 36 16C48 7 54 24 68 17C82 10 92 22 108 15C124 8 134 21 152 17"
                                    stroke="#063826"
                                    strokeWidth="2"
                                    strokeLinecap="round"
                                />
                                <g className="rg-pena-svg">
                                    <path
                                        d="M153 17L168 3C175 2 180 6 177 12L157 19Z"
                                        fill="#10b981"
                                        stroke="#042217"
                                        strokeWidth="1.2"
                                    />
                                    <path d="M153 17L172 6" stroke="#ffffff" strokeWidth="1" />
                                </g>
                            </svg>
                        </div>

                        <div className="rg-selo-esmeralda" aria-hidden="true">
                            <span>{seloTexto}</span>
                        </div>
                    </div>

                    {children}

                    {rodape && (
                        <div className="rg-pergaminho-rodape-links mt-3 text-center small">
                            {rodape}
                        </div>
                    )}
                </div>
            </div>

            <div className="rg-pergaminho-rolo" aria-hidden="true" />

            <ElmosDecorativos />
        </section>
    );
}
