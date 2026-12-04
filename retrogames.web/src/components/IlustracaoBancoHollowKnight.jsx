import { Link } from "react-router-dom";

export default function IlustracaoBancoHollowKnight() {
    return (
        <div className="rg-carrinho-vazio-cena">
            <svg
                viewBox="0 0 420 210"
                className="mx-auto d-block mb-3"
                style={{ maxWidth: 420, width: "100%" }}
                fill="none"
                aria-hidden="true"
            >
                <defs>
                    <radialGradient id="haloLanterna" cx="50%" cy="50%" r="50%">
                        <stop offset="0%" stopColor="#ffffff" stopOpacity="0.9" />
                        <stop offset="35%" stopColor="#6ee7b7" stopOpacity="0.45" />
                        <stop offset="100%" stopColor="#10b981" stopOpacity="0" />
                    </radialGradient>
                </defs>

                {/* Círculo pontilhado de ponto de save */}
                <circle
                    cx="210"
                    cy="115"
                    r="86"
                    stroke="#10b981"
                    strokeWidth="1.2"
                    strokeDasharray="3 6"
                    opacity="0.55"
                />
                <circle
                    cx="210"
                    cy="115"
                    r="66"
                    stroke="#6ee7b7"
                    strokeWidth="1"
                    strokeDasharray="1.5 5"
                    opacity="0.4"
                />

                {/* Chão de pedra */}
                <path d="M40 174H380" stroke="#6ee7b7" strokeWidth="2" strokeLinecap="round" />
                <path d="M75 182H345" stroke="#10b981" strokeWidth="1" strokeDasharray="6 6" opacity="0.6" />

                {/* Poste da lanterna */}
                <path
                    d="M114 174V56C114 40 128 34 142 40L152 46"
                    stroke="#d1fae5"
                    strokeWidth="3.5"
                    strokeLinecap="round"
                />
                <circle className="rg-banco-lanterna-brilho" cx="152" cy="70" r="36" fill="url(#haloLanterna)" />
                <line x1="152" y1="46" x2="152" y2="56" stroke="#d1fae5" strokeWidth="2" />
                <polygon points="145,56 159,56 162,72 142,72" fill="#ffffff" stroke="#10b981" strokeWidth="1.6" />

                {/* Banco de ferro forjado estilo Hallownest */}
                <g stroke="#ffffff" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
                    {/* Pernas */}
                    <path d="M164 148L158 174M290 148L296 174" />
                    {/* Apoios de braço espirais */}
                    <path d="M164 148C152 146 150 132 162 132C169 132 170 140 164 142" />
                    <path d="M290 148C302 146 304 132 292 132C285 132 284 140 290 142" />
                    {/* Assento */}
                    <rect x="160" y="140" width="134" height="9" rx="3" fill="#0a2a1e" />
                    {/* Encosto ornamentado */}
                    <path d="M168 140V104C168 94 178 90 186 98" />
                    <path d="M286 140V104C286 94 276 90 268 98" />
                    <path d="M174 106C202 92 252 92 280 106" />
                    <path d="M188 103V140M208 98V140M227 96V140M246 98V140M266 103V140" stroke="#6ee7b7" strokeWidth="1.8" />
                </g>

                {/* Vagalumes */}
                <circle className="rg-vagalume" cx="258" cy="64" r="3" fill="#ffffff" />
                <circle className="rg-vagalume rg-vagalume-atrasado" cx="294" cy="84" r="2.4" fill="#6ee7b7" />
                <circle className="rg-vagalume" cx="198" cy="54" r="2.2" fill="#6ee7b7" />
                <circle className="rg-vagalume rg-vagalume-atrasado" cx="322" cy="118" r="2.6" fill="#ffffff" />
            </svg>

            <h2
                className="h4 mb-2"
                style={{ fontFamily: "var(--rg-fonte-serifa)", color: "#ffffff" }}
            >
                Seu carrinho repousa no banco de save
            </h2>
            <p className="mb-4" style={{ color: "var(--rg-menta-clara)", maxWidth: 480, margin: "0 auto" }}>
                Nenhum jogo foi adicionado ainda. Descanse um instante sob a lanterna e escolha seu próximo clássico no catálogo.
            </p>
            <Link to="/" className="btn rg-btn-primario px-4">
                Voltar ao catálogo
            </Link>
        </div>
    );
}
