import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { listarMeusPedidos } from "../../services/api";
import { formatarPreco } from "../../lib/formato";
import { Carregando, EstadoVazio, MensagemErro } from "../../components/MensagensEstado";

export default function MeusPedidos() {
    const [pedidos, setPedidos] = useState([]);
    const [carregando, setCarregando] = useState(true);
    const [erro, setErro] = useState("");

    useEffect(() => {
        let ativo = true;
        listarMeusPedidos()
            .then((lista) => {
                if (ativo) setPedidos(lista);
            })
            .catch((err) => {
                if (ativo) setErro(err.message || "Erro ao carregar pedidos.");
            })
            .finally(() => {
                if (ativo) setCarregando(false);
            });

        return () => {
            ativo = false;
        };
    }, []);

    return (
        <section>
            <header className="rg-cabecalho-pagina">
                <div>
                    <h1 className="h3 rg-titulo-pagina">Meus Pedidos</h1>
                    <p className="rg-subtitulo-pagina">
                        Histórico completo das suas aquisições na RetroGames.
                    </p>
                </div>
                <Link to="/" className="btn rg-btn-contorno btn-sm">
                    Continuar comprando
                </Link>
            </header>

            {carregando && <Carregando mensagem="Carregando pedidos..." />}

            {erro && <MensagemErro mensagem={erro} />}

            {!carregando && !erro && pedidos.length === 0 && (
                <EstadoVazio mensagem="Você ainda não realizou nenhum pedido." />
            )}

            {!carregando && pedidos.length > 0 && (
                <div className="rg-painel">
                    <div className="table-responsive">
                        <table className="table rg-tabela table-striped align-middle">
                            <thead>
                                <tr>
                                    <th>#</th>
                                    <th>Data</th>
                                    <th>Situação</th>
                                    <th>Total</th>
                                </tr>
                            </thead>
                            <tbody>
                                {pedidos.map((p) => (
                                    <tr key={p.id}>
                                        <td className="fw-semibold text-white">#{p.id}</td>
                                        <td>{new Date(p.dataPedido).toLocaleString("pt-BR")}</td>
                                        <td>
                                            <span className="rg-badge rg-badge-ativo">
                                                {p.situacao || p.descricaoSituacao || "Pendente"}
                                            </span>
                                        </td>
                                        <td className="fw-semibold text-white">
                                            {formatarPreco(p.valorTotal)}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}
        </section>
    );
}
