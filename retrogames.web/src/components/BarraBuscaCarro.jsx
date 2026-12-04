import { useEffect, useRef, useState } from "react";

export default function BarraBuscaCarro({
    valor,
    aoAlterar,
    aoEnviar,
    placeholder = "Buscar jogo pelo nome...",
}) {
    const [acelerando, setAcelerando] = useState(false);
    const timerRef = useRef(null);

    useEffect(() => {
        return () => {
            if (timerRef.current) {
                clearTimeout(timerRef.current);
            }
        };
    }, []);

    // Avança o carro pela pista proporcionalmente ao número de caracteres digitados
    const caracteres = valor.length;
    const progressoNormalizado = Math.min(caracteres, 24) / 24;
    const posicaoPercentual = 4 + progressoNormalizado * 78;
    const rotacaoRodas = caracteres * 42;

    function handleSubmit(e) {
        e.preventDefault();
        if (timerRef.current) {
            clearTimeout(timerRef.current);
        }
        setAcelerando(false);
        requestAnimationFrame(() => {
            setAcelerando(true);
        });
        timerRef.current = setTimeout(() => {
            setAcelerando(false);
        }, 760);

        if (aoEnviar) {
            aoEnviar(e);
        }
    }

    return (
        <form
            className={`rg-busca-carro ${acelerando ? "rg-carro-acelerando" : ""}`}
            onSubmit={handleSubmit}
        >
            <div className="rg-pista-estrada" aria-hidden="true">
                <span className="rg-pista-meta-esq">Largada</span>
                <span className="rg-pista-meta-dir">Turbo Enter &raquo;</span>
                <div className="rg-pista-faixa" />
                <div className="rg-linhas-velocidade" />

                <div
                    className="rg-carro-pos"
                    style={{
                        "--carro-progresso": `${posicaoPercentual.toFixed(1)}%`,
                        "--carro-rodas": `${rotacaoRodas}deg`,
                    }}
                >
                    <svg viewBox="0 0 116 42" className="rg-carro-svg" fill="none">
                        {/* Chama do escapamento na aceleração */}
                        <path
                            className="rg-carro-chama"
                            d="M14 25L0 22L8 27L1 31L15 29Z"
                            fill="#6ee7b7"
                            stroke="#ffffff"
                            strokeWidth="1"
                        />
                        {/* Farol iluminado */}
                        <path
                            d="M104 24L116 20V31L104 28Z"
                            fill="#6ee7b7"
                            opacity="0.35"
                        />
                        {/* Carroceria retrô esportiva */}
                        <path
                            d="M16 29L20 20L37 18L49 9H76L88 18L104 22L107 29V33H14V29Z"
                            fill="#0a2a1e"
                            stroke="#ffffff"
                            strokeWidth="2"
                            strokeLinejoin="round"
                        />
                        {/* Faixa lateral esmeralda */}
                        <path d="M22 25H100" stroke="#10b981" strokeWidth="2.4" />
                        {/* Vidros */}
                        <path
                            d="M42 18L51 11H73L83 18H42Z"
                            fill="#03110c"
                            stroke="#6ee7b7"
                            strokeWidth="1.3"
                        />
                        <line x1="63" y1="11" x2="63" y2="18" stroke="#6ee7b7" strokeWidth="1.2" />
                        {/* Farol dianteiro */}
                        <circle cx="103" cy="25" r="2.4" fill="#ffffff" />
                        {/* Roda traseira */}
                        <g className="rg-carro-roda">
                            <circle cx="34" cy="33" r="7.2" fill="#03110c" stroke="#ffffff" strokeWidth="2" />
                            <circle cx="34" cy="33" r="2.6" fill="#6ee7b7" />
                            <line x1="34" y1="27" x2="34" y2="39" stroke="#10b981" strokeWidth="1.2" />
                            <line x1="28" y1="33" x2="40" y2="33" stroke="#10b981" strokeWidth="1.2" />
                        </g>
                        {/* Roda dianteira */}
                        <g className="rg-carro-roda">
                            <circle cx="87" cy="33" r="7.2" fill="#03110c" stroke="#ffffff" strokeWidth="2" />
                            <circle cx="87" cy="33" r="2.6" fill="#6ee7b7" />
                            <line x1="87" y1="27" x2="87" y2="39" stroke="#10b981" strokeWidth="1.2" />
                            <line x1="81" y1="33" x2="93" y2="33" stroke="#10b981" strokeWidth="1.2" />
                        </g>
                    </svg>
                </div>
            </div>

            <div className="rg-busca-controles">
                <div className="rg-busca-input-wrap">
                    <label htmlFor="campoBusca" className="visually-hidden">
                        Buscar jogo por nome
                    </label>
                    <input
                        id="campoBusca"
                        type="search"
                        className="rg-busca-input"
                        placeholder={placeholder}
                        value={valor}
                        onChange={(e) => aoAlterar(e.target.value)}
                    />
                </div>

                <button type="submit" className="btn rg-btn-primario px-4">
                    Buscar
                </button>
            </div>
        </form>
    );
}
