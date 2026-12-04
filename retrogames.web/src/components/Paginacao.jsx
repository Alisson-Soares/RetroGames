export default function Paginacao({ pagina, totalPaginas, aoMudarPagina }) {
    if (!totalPaginas || totalPaginas <= 1) {
        return null;
    }

    const paginas = Array.from({ length: totalPaginas }, (_, idx) => idx + 1);

    return (
        <nav aria-label="Paginação do catálogo" className="mt-4">
            <ul className="pagination rg-paginacao justify-content-center flex-wrap mb-0 gap-1">
                <li className={`page-item ${pagina <= 1 ? "disabled" : ""}`}>
                    <button
                        type="button"
                        className="page-link"
                        disabled={pagina <= 1}
                        onClick={() => aoMudarPagina(pagina - 1)}
                    >
                        Anterior
                    </button>
                </li>

                {paginas.map((num) => (
                    <li
                        key={num}
                        className={`page-item ${num === pagina ? "active" : ""}`}
                        aria-current={num === pagina ? "page" : undefined}
                    >
                        <button
                            type="button"
                            className="page-link"
                            onClick={() => aoMudarPagina(num)}
                        >
                            {num}
                        </button>
                    </li>
                ))}

                <li className={`page-item ${pagina >= totalPaginas ? "disabled" : ""}`}>
                    <button
                        type="button"
                        className="page-link"
                        disabled={pagina >= totalPaginas}
                        onClick={() => aoMudarPagina(pagina + 1)}
                    >
                        Próxima
                    </button>
                </li>
            </ul>
        </nav>
    );
}
