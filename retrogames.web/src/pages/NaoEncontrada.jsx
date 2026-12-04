import { Link } from "react-router-dom";

export default function NaoEncontrada() {
    return (
        <div className="my-4">
            <h1 className="h3">Página não encontrada</h1>
            <p className="text-muted">O endereço acessado não existe.</p>
            <Link className="btn btn-primary" to="/">
                Voltar ao catálogo
            </Link>
        </div>
    );
}