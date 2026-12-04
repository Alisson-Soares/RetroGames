const formatadorMoeda = new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
});

export function formatarPreco(valor) {
    const numero = Number(valor ?? 0);
    return formatadorMoeda.format(Number.isNaN(numero) ? 0 : numero);
}