import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useCarrinho } from "../../contexts/CarrinhoContext";
import { criarPedido } from "../../services/api";
import { formatarPreco } from "../../lib/formato";
import IlustracaoBancoHollowKnight from "../../components/IlustracaoBancoHollowKnight";
import IlustracaoGuardioesCarrinho from "../../components/IlustracaoGuardioesCarrinho";

export default function Carrinho() {
    const navigate = useNavigate();
    const { itens, totalItens, valorEstimado, alterarQuantidade, removerItem, limparCarrinho } =
        useCarrinho();
    const [erro, setErro] = useState("");
    const [finalizando, setFinalizando] = useState(false);

    async function handleFinalizarCompra() {
        setErro("");
        setFinalizando(true);
        try {
            const payloadItens = itens.map((i) => ({
                idJogo: i.idJogo,
                quantidade: i.quantidade,
            }));
            await criarPedido(payloadItens);
            limparCarrinho();
            navigate("/meus-pedidos");
        } catch (err) {
            setErro(err.message || "Falha ao finalizar a compra.");
        } finally {
            setFinalizando(false);
        }
    }

    return (
        <section>
            <header className="rg-cabecalho-pagina">
                <div>
                    <h1 className="h3 rg-titulo-pagina">Carrinho de Compras</h1>
                    <p className="rg-subtitulo-pagina">
                        Revise seus títulos selecionados antes de concluir o pedido.
                    </p>
                </div>
                <span className="rg-badge rg-badge-ativo">
                    {totalItens} {totalItens === 1 ? "item" : "itens"}
                </span>
            </header>

            {erro && (
                <div className="rg-alerta rg-alerta-erro mb-4" role="alert">
                    {erro}
                </div>
            )}

            {itens.length === 0 ? (
                <IlustracaoBancoHollowKnight />
            ) : (
                <>
                    <IlustracaoGuardioesCarrinho totalItens={totalItens} />

                    <div className="rg-painel">
                        <div className="table-responsive mb-3">
                            <table className="table rg-tabela align-middle">
                                <thead>
                                    <tr>
                                        <th>Jogo</th>
                                        <th>Plataforma</th>
                                        <th>Preço unit.</th>
                                        <th style={{ width: 130 }}>Qtd (1–10)</th>
                                        <th>Subtotal</th>
                                        <th className="text-end">Ação</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {itens.map((item) => (
                                        <tr key={item.idJogo}>
                                            <td className="fw-semibold text-white">{item.nome}</td>
                                            <td>{item.nomePlataforma || "—"}</td>
                                            <td>{formatarPreco(item.preco)}</td>
                                            <td>
                                                <input
                                                    type="number"
                                                    min={1}
                                                    max={10}
                                                    aria-label={`Quantidade de ${item.nome}`}
                                                    className="form-control form-control-sm rg-input"
                                                    value={item.quantidade}
                                                    onChange={(e) =>
                                                        alterarQuantidade(item.idJogo, e.target.value)
                                                    }
                                                />
                                            </td>
                                            <td className="fw-semibold text-white">
                                                {formatarPreco(Number(item.preco) * item.quantidade)}
                                            </td>
                                            <td className="text-end">
                                                <button
                                                    type="button"
                                                    className="btn btn-sm rg-btn-alerta"
                                                    onClick={() => removerItem(item.idJogo)}
                                                >
                                                    Remover
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>

                        <div
                            className="d-flex flex-column flex-sm-row justify-content-between align-items-sm-center gap-3 pt-3"
                            style={{ borderTop: "1px solid var(--rg-borda)" }}
                        >
                            <div>
                                <span className="small d-block" style={{ color: "var(--rg-menta)" }}>
                                    Total estimado do pedido
                                </span>
                                <strong className="rg-card-preco fs-4">
                                    {formatarPreco(valorEstimado)}
                                </strong>
                            </div>
                            <div className="d-flex flex-wrap gap-2">
                                <button
                                    type="button"
                                    className="btn rg-btn-contorno"
                                    onClick={limparCarrinho}
                                    disabled={finalizando}
                                >
                                    Limpar carrinho
                                </button>
                                <button
                                    type="button"
                                    className="btn rg-btn-primario px-4"
                                    onClick={handleFinalizarCompra}
                                    disabled={finalizando}
                                >
                                    {finalizando ? "Finalizando..." : "Finalizar compra"}
                                </button>
                            </div>
                        </div>
                    </div>
                </>
            )}
        </section>
    );
}
