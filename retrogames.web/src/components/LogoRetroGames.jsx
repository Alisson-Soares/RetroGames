export default function LogoRetroGames({ compacto = false }) {
    return (
        <span className="d-inline-flex align-items-center gap-2">
            <svg
                width={compacto ? 36 : 42}
                height={compacto ? 36 : 42}
                viewBox="0 0 64 64"
                fill="none"
                aria-hidden="true"
            >
                <rect width="64" height="64" rx="14" fill="#062117" stroke="#6ee7b7" strokeWidth="1.5" />
                <circle
                    cx="32"
                    cy="32"
                    r="25"
                    stroke="#10b981"
                    strokeWidth="2"
                    strokeDasharray="3 4"
                />
                <circle
                    cx="32"
                    cy="32"
                    r="19"
                    stroke="#6ee7b7"
                    strokeWidth="1.2"
                    strokeDasharray="1.5 3.5"
                />
                <path
                    d="M7 20H15L19 24M57 20H49L45 24M7 44H15L19 40M57 44H49L45 40"
                    stroke="#10b981"
                    strokeWidth="1.6"
                    strokeLinecap="round"
                />
                <circle cx="7" cy="20" r="2.2" fill="#6ee7b7" />
                <circle cx="57" cy="20" r="2.2" fill="#6ee7b7" />
                <circle cx="7" cy="44" r="2.2" fill="#ffffff" />
                <circle cx="57" cy="44" r="2.2" fill="#ffffff" />
                <rect
                    x="17"
                    y="24"
                    width="30"
                    height="16"
                    rx="7"
                    fill="#04150f"
                    stroke="#ffffff"
                    strokeWidth="2"
                />
                <path
                    d="M23 32H29M26 29V35"
                    stroke="#6ee7b7"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                />
                <circle cx="37" cy="30" r="1.8" fill="#ffffff" />
                <circle cx="41" cy="34" r="1.8" fill="#10b981" />
            </svg>
            <span
                style={{
                    fontFamily: "var(--rg-fonte-titulo)",
                    fontWeight: 800,
                    letterSpacing: "0.08em",
                    fontSize: compacto ? "1rem" : "1.18rem",
                    color: "#ffffff",
                }}
            >
                RETRO<span style={{ color: "#6ee7b7" }}>GAMES</span>
            </span>
        </span>
    );
}
