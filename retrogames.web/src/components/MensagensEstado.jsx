export function Carregando({ mensagem = "Carregando..." }) {
    return (
        <div className="d-flex align-items-center gap-2 my-4" role="status">
            <div className="spinner-border spinner-border-sm" aria-hidden="true" />
            <span>{mensagem}</span>
        </div>
    );
}

export function MensagemErro({ mensagem, aoTentarNovamente }) {
    return (
        <div className="alert alert-danger my-4" role="alert">
            <div>{mensagem}</div>
            {aoTentarNovamente && (
                <button
                    type="button"
                    className="btn btn-outline-danger btn-sm mt-2"
                    onClick={aoTentarNovamente}
                >
                    Tentar novamente
                </button>
            )}
        </div>
    );
}

export function EstadoVazio({ mensagem = "Nenhum registro encontrado." }) {
    return (
        <div className="alert alert-secondary my-4" role="status">
            {mensagem}
        </div>
    );
}