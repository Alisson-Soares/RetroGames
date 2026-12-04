function PainelHollowKnight() {
    return (
        <div className="rg-tarja-card">
            <svg viewBox="0 0 140 120" className="rg-tarja-svg" fill="none">
                <circle cx="70" cy="60" r="46" stroke="#10b981" strokeWidth="1.4" strokeDasharray="3 5" />
                <circle cx="70" cy="60" r="35" stroke="#6ee7b7" strokeWidth="1" strokeDasharray="1.5 4" />
                {/* Ferrão / Nail */}
                <path d="M98 16L88 94L81 94L86 22Z" fill="#d1fae5" stroke="#ffffff" strokeWidth="1.2" />
                <path d="M77 88H94" stroke="#10b981" strokeWidth="2.4" strokeLinecap="round" />
                {/* Máscara do Vessel */}
                <path
                    d="M50 38C45 24 51 16 58 23C62 27 64 31 66 34H74C76 31 78 27 82 23C89 16 95 24 90 38C96 48 96 68 86 78C78 86 62 86 54 78C44 68 44 48 50 38Z"
                    fill="#ffffff"
                    stroke="#6ee7b7"
                    strokeWidth="1.8"
                />
                {/* Olhos */}
                <ellipse cx="60" cy="58" rx="6" ry="8" fill="#03110c" />
                <ellipse cx="80" cy="58" rx="6" ry="8" fill="#03110c" />
                <circle cx="58" cy="56" r="1.4" fill="#6ee7b7" />
                <circle cx="78" cy="56" r="1.4" fill="#6ee7b7" />
                {/* Manto */}
                <path d="M52 80L42 106H98L88 80Z" fill="#0a2a1e" stroke="#10b981" strokeWidth="1.6" />
            </svg>
            <div className="rg-tarja-legenda">Hollow Knight</div>
            <div className="rg-tarja-sub">Santuário de Hallownest</div>
        </div>
    );
}

function PainelGta() {
    return (
        <div className="rg-tarja-card">
            <svg viewBox="0 0 140 120" className="rg-tarja-svg" fill="none">
                <circle cx="70" cy="58" r="46" stroke="#6ee7b7" strokeWidth="1.2" strokeDasharray="2 5" />
                {/* Palmeiras estilizadas */}
                <path d="M26 88C28 65 30 48 34 36" stroke="#10b981" strokeWidth="2.5" strokeLinecap="round" />
                <path d="M34 36C24 31 17 34 14 40M34 36C31 25 38 20 45 23M34 36C44 33 50 38 52 45" stroke="#6ee7b7" strokeWidth="1.8" strokeLinecap="round" />
                <path d="M112 88C110 67 108 52 104 40" stroke="#10b981" strokeWidth="2.5" strokeLinecap="round" />
                <path d="M104 40C94 36 89 40 86 46M104 40C106 29 113 26 120 30M104 40C115 39 121 44 124 51" stroke="#6ee7b7" strokeWidth="1.8" strokeLinecap="round" />
                {/* Carro Lowrider retrô */}
                <path
                    d="M30 78L42 62H94L108 76L114 82V90H26V81Z"
                    fill="#0a2a1e"
                    stroke="#ffffff"
                    strokeWidth="1.8"
                />
                <path d="M46 65H88L96 74H40Z" fill="#03110c" stroke="#6ee7b7" strokeWidth="1.2" />
                <circle cx="44" cy="91" r="8" fill="#03110c" stroke="#ffffff" strokeWidth="2" />
                <circle cx="44" cy="91" r="3" fill="#6ee7b7" />
                <circle cx="96" cy="91" r="8" fill="#03110c" stroke="#ffffff" strokeWidth="2" />
                <circle cx="96" cy="91" r="3" fill="#6ee7b7" />
                {/* 5 estrelas de procurado */}
                <g fill="#ffffff">
                    <circle cx="50" cy="22" r="2.2" />
                    <circle cx="60" cy="22" r="2.2" />
                    <circle cx="70" cy="22" r="2.2" />
                    <circle cx="80" cy="22" r="2.2" />
                    <circle cx="90" cy="22" r="2.2" />
                </g>
            </svg>
            <div className="rg-tarja-legenda">GTA</div>
            <div className="rg-tarja-sub">Circuito Grove Street</div>
        </div>
    );
}

function PainelMonsterHunter() {
    return (
        <div className="rg-tarja-card">
            <svg viewBox="0 0 140 120" className="rg-tarja-svg" fill="none">
                <circle cx="70" cy="60" r="46" stroke="#10b981" strokeWidth="1.4" strokeDasharray="3 5" />
                {/* Asas de Wyvern */}
                <path
                    d="M70 48L24 26L34 52L20 66L54 68"
                    fill="#0a2a1e"
                    stroke="#6ee7b7"
                    strokeWidth="1.6"
                    strokeLinejoin="round"
                />
                <path
                    d="M70 48L116 26L106 52L120 66L86 68"
                    fill="#0a2a1e"
                    stroke="#6ee7b7"
                    strokeWidth="1.6"
                    strokeLinejoin="round"
                />
                {/* Escudo da Guilda + Espada Grande */}
                <path
                    d="M70 18L78 30V88L70 104L62 88V30Z"
                    fill="#ffffff"
                    stroke="#10b981"
                    strokeWidth="1.8"
                />
                <path d="M54 84H86" stroke="#6ee7b7" strokeWidth="2.6" strokeLinecap="round" />
                <rect x="67" y="84" width="6" height="16" rx="2" fill="#0a2a1e" stroke="#ffffff" strokeWidth="1.2" />
                {/* Scoutflies pontilhados */}
                <circle cx="42" cy="36" r="2" fill="#ffffff" />
                <circle cx="98" cy="36" r="2" fill="#ffffff" />
                <circle cx="48" cy="84" r="1.8" fill="#6ee7b7" />
                <circle cx="92" cy="84" r="1.8" fill="#6ee7b7" />
            </svg>
            <div className="rg-tarja-legenda">Monster Hunter</div>
            <div className="rg-tarja-sub">Comissão do Novo Mundo</div>
        </div>
    );
}

function PainelCuphead() {
    return (
        <div className="rg-tarja-card">
            <svg viewBox="0 0 140 120" className="rg-tarja-svg" fill="none">
                <circle cx="70" cy="60" r="46" stroke="#6ee7b7" strokeWidth="1.3" strokeDasharray="2 4" />
                {/* Canudo dobrado */}
                <path
                    d="M80 34L92 14L106 20"
                    stroke="#ffffff"
                    strokeWidth="5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                />
                <path
                    d="M80 34L92 14L106 20"
                    stroke="#10b981"
                    strokeWidth="2"
                    strokeDasharray="4 4"
                    strokeLinecap="round"
                />
                {/* Cabeça de xícara */}
                <path
                    d="M42 42H98L92 78C90 88 50 88 48 78Z"
                    fill="#ffffff"
                    stroke="#10b981"
                    strokeWidth="2"
                />
                {/* Asa da xícara */}
                <path
                    d="M43 48C30 48 28 68 44 68"
                    stroke="#ffffff"
                    strokeWidth="3.5"
                    strokeLinecap="round"
                />
                {/* Olhos retrô com recorte clássico */}
                <ellipse cx="62" cy="60" rx="7" ry="10" fill="#03110c" />
                <ellipse cx="79" cy="60" rx="7" ry="10" fill="#03110c" />
                <circle cx="64" cy="58" r="2.2" fill="#ffffff" />
                <circle cx="81" cy="58" r="2.2" fill="#ffffff" />
                {/* Faísca de disparo */}
                <path d="M104 72L116 68L110 78L120 84L106 84" stroke="#6ee7b7" strokeWidth="1.8" strokeLinecap="round" />
            </svg>
            <div className="rg-tarja-legenda">Cuphead</div>
            <div className="rg-tarja-sub">Inkwell Isle Edition</div>
        </div>
    );
}

export default function TarjasLaterais({ lado }) {
    const ehEsquerda = lado === "esquerda";

    return (
        <aside
            className={`rg-tarja-lateral ${
                ehEsquerda ? "rg-tarja-esquerda" : "rg-tarja-direita"
            }`}
            aria-hidden="true"
        >
            <div className="rg-tarja-trilha">
                {ehEsquerda ? (
                    <>
                        <PainelHollowKnight />
                        <PainelGta />
                    </>
                ) : (
                    <>
                        <PainelMonsterHunter />
                        <PainelCuphead />
                    </>
                )}
            </div>
        </aside>
    );
}
