export function Carregando({ mensagem = "Carregando..." }) {
    return (
        <div
            className="rg-alerta d-flex align-items-center gap-3 my-4"
            role="status"
        >
            <div
                className="spinner-border spinner-border-sm"
                style={{ color: "var(--rg-menta)" }}
                aria-hidden="true"
            />
            <span>{mensagem}</span>
        </div>
    );
}

export function MensagemErro({ mensagem, aoTentarNovamente }) {
    return (
        <div className="rg-alerta rg-alerta-erro my-4" role="alert">
            <div className="d-flex align-items-start gap-2">
                <span className="rg-badge" aria-hidden="true">!</span>
                <div>{mensagem}</div>
            </div>
            {aoTentarNovamente && (
                <button
                    type="button"
                    className="btn rg-btn-alerta btn-sm mt-3"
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
        <div className="rg-alerta rg-alerta-neutro my-4" role="status">
            {mensagem}
        </div>
    );
}
