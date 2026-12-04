using System.Collections.Generic;
using System.Data.Common;
using System.Threading.Tasks;
using RetroGames.Model.Model;

namespace RetroGames.Repository;

public interface IPedidoRepository
{
    Task<int> InserirPedidoAsync(Pedido pedido, DbConnection? conexaoExistente = null, DbTransaction? transacao = null);
    Task<int> InserirItemPedidoAsync(ItemPedido item, DbConnection? conexaoExistente = null, DbTransaction? transacao = null);
    Task<List<Pedido>> ListarPorUsuarioAsync(int idUsuario);
    Task<List<Pedido>> ListarTodosAsync();
    Task<Pedido?> BuscarPorIdComItensAsync(int idPedido);
    Task AtualizarSituacaoAsync(int idPedido, int idSituacaoPedido);
    Task<List<SituacaoPedido>> ListarSituacoesAsync();
}