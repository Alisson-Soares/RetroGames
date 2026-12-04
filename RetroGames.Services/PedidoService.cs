using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using System.Transactions;
using RetroGames.Model.Model;
using RetroGames.Repository;

namespace RetroGames.Services;

public class PedidoService : IPedidoService
{
    private const int SituacaoPendente = 1;
    private const int QuantidadeMinima = 1;
    private const int QuantidadeMaxima = 10;

    private readonly IRepositorySet _repositorio;

    public PedidoService(IRepositorySet repositorio)
    {
        _repositorio = repositorio;
    }

    public async Task<Pedido> CriarPedidoAsync(int idUsuario, IEnumerable<ItemPedidoEntrada> itens)
    {
        var listaItens = itens?.ToList() ?? new List<ItemPedidoEntrada>();
        if (listaItens.Count == 0)
            throw new BusinessRuleException(BusinessErrors.CarrinhoVazioOuQuantidadeInvalida);

        foreach (var item in listaItens)
        {
            if (item.IdJogo <= 0 || item.Quantidade < QuantidadeMinima || item.Quantidade > QuantidadeMaxima)
                throw new BusinessRuleException(BusinessErrors.CarrinhoVazioOuQuantidadeInvalida);
        }

        // Consolida quantidades caso o mesmo jogo apareça mais de uma vez
        var itensAgrupados = listaItens
            .GroupBy(i => i.IdJogo)
            .Select(g => new ItemPedidoEntrada(g.Key, g.Sum(x => x.Quantidade)))
            .ToList();

        if (itensAgrupados.Any(i => i.Quantidade < QuantidadeMinima || i.Quantidade > QuantidadeMaxima))
            throw new BusinessRuleException(BusinessErrors.CarrinhoVazioOuQuantidadeInvalida);

        using var scope = new TransactionScope(TransactionScopeAsyncFlowOption.Enabled);

        var itensParaGravar = new List<ItemPedido>();
        decimal valorTotal = 0m;

        foreach (var entrada in itensAgrupados)
        {
            var jogo = await _repositorio.Jogo.BuscarPorIdAsync(entrada.IdJogo);
            if (jogo == null || !jogo.Ativo || jogo.Estoque < entrada.Quantidade)
                throw new BusinessRuleException(BusinessErrors.JogoIndisponivelCompra);

            jogo.Estoque -= entrada.Quantidade;
            await _repositorio.Jogo.AlterarAsync(jogo);

            var subtotal = jogo.Preco * entrada.Quantidade;
            valorTotal += subtotal;

            itensParaGravar.Add(new ItemPedido
            {
                IdJogo = jogo.Id,
                Quantidade = entrada.Quantidade,
                ValorUnitario = jogo.Preco,
                NomeJogo = jogo.Nome
            });
        }

        var pedido = new Pedido
        {
            IdUsuario = idUsuario,
            IdSituacaoPedido = SituacaoPendente,
            DataPedido = DateTime.UtcNow,
            ValorTotal = valorTotal
        };

        var idPedido = await _repositorio.Pedido.InserirPedidoAsync(pedido);
        pedido.Id = idPedido;

        foreach (var item in itensParaGravar)
        {
            item.IdPedido = idPedido;
            await _repositorio.Pedido.InserirItemPedidoAsync(item);
            pedido.Itens.Add(item);
        }

        scope.Complete();

        pedido.DescricaoSituacao = "Pendente";
        return pedido;
    }

    public async Task<List<Pedido>> ListarMeusPedidosAsync(int idUsuario)
    {
        return await _repositorio.Pedido.ListarPorUsuarioAsync(idUsuario);
    }
}