import { Link } from "react-router-dom";
import { formatarPreco } from "../lib/formato";

export default function CardJogo({ jogo }) {
    const generos = jogo.nomesGeneros ?? jogo.generos?.map((g) => g.nome) ?? [];
    const esgotado = Number(jogo.estoque ?? 0) <= 0;

    return (
        <div className="col">
            <article className="card h-100">
                <div className="card-body d-flex flex-column">
                    <div className="text-muted small mb-1">
                        {jogo.nomePlataforma || "Plataforma não informada"}
                        {jogo.anoLancamento ? ` (${jogo.anoLancamento})` : ""}
                    </div>

                    <h2 className="h5 card-title">{jogo.nome}</h2>

                    <p className="card-text small mb-1">
                        <strong>Condição:</strong> {jogo.descricaoCondicao || "—"}
                    </p>

                    <p className="card-text small mb-3">
                        <strong>Gêneros:</strong> {generos.join(", ") || "—"}
                    </p>

                    <div className="mt-auto">
                        <div className="d-flex align-items-center justify-content-between gap-2 mb-2">
                            <strong className="fs-6">{formatarPreco(jogo.preco)}</strong>
                            {esgotado && (
                                <span className="badge text-bg-secondary">Esgotado</span>
                            )}
                        </div>

                        <Link
                            to={`/jogos/${jogo.id}`}
                            className="btn btn-outline-primary btn-sm w-100"
                        >
                            Ver detalhes
                        </Link>
                    </div>
                </div>
            </article>
        </div>
    );
}