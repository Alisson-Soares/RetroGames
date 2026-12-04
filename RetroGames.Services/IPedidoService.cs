using System.Collections.Generic;
using System.Threading.Tasks;
using RetroGames.Model.Model;

namespace RetroGames.Services;

public record ItemPedidoEntrada(int IdJogo, int Quantidade);

public interface IPedidoService
{
    Task<Pedido> CriarPedidoAsync(int idUsuario, IEnumerable<ItemPedidoEntrada> itens);
    Task<List<Pedido>> ListarMeusPedidosAsync(int idUsuario);
}