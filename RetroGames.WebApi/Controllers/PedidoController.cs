using System.Collections.Generic;
using System.Linq;
using System.Security.Claims;
using System.Threading.Tasks;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using RetroGames.Model.Model;
using RetroGames.Services;
using RetroGames.WebApi.ApiModels;

namespace RetroGames.WebApi.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class PedidoController : ControllerBase
{
    private readonly IPedidoService _pedidoService;

    public PedidoController(IPedidoService pedidoService)
    {
        _pedidoService = pedidoService;
    }

    [HttpPost]
    public async Task<ActionResult<RetroGamesResponseApiModel<PedidoResponseApiModel>>> Criar(
        [FromBody] CriarPedidoRequestApiModel request)
    {
        var idUsuario = ObterIdUsuarioLogado();
        var entradas = (request.Itens ?? new List<ItemPedidoRequestApiModel>())
            .Select(i => new ItemPedidoEntrada(i.IdJogo, i.Quantidade));

        var pedido = await _pedidoService.CriarPedidoAsync(idUsuario, entradas);

        return Ok(new RetroGamesResponseApiModel<PedidoResponseApiModel>
        {
            ResponseCode = ResponseCodes.SUCESSO,
            Data = MapearParaResponse(pedido)
        });
    }

    [HttpGet("meus")]
    public async Task<ActionResult<RetroGamesResponseApiModel<List<PedidoResponseApiModel>>>> MeusPedidos()
    {
        var idUsuario = ObterIdUsuarioLogado();
        var pedidos = await _pedidoService.ListarMeusPedidosAsync(idUsuario);

        return Ok(new RetroGamesResponseApiModel<List<PedidoResponseApiModel>>
        {
            ResponseCode = ResponseCodes.SUCESSO,
            Data = pedidos.Select(MapearParaResponse).ToList()
        });
    }

    private int ObterIdUsuarioLogado()
    {
        var valor = User.FindFirstValue(ClaimTypes.NameIdentifier)
            ?? User.FindFirstValue("sub")
            ?? User.FindFirstValue("id");

        return int.TryParse(valor, out var id) ? id : 0;
    }

    private static PedidoResponseApiModel MapearParaResponse(Pedido pedido)
    {
        return new PedidoResponseApiModel
        {
            Id = pedido.Id,
            IdUsuario = pedido.IdUsuario,
            NomeUsuario = pedido.NomeUsuario,
            EmailUsuario = pedido.EmailUsuario,
            IdSituacaoPedido = pedido.IdSituacaoPedido,
            Situacao = pedido.DescricaoSituacao ?? string.Empty,
            DataPedido = pedido.DataPedido,
            ValorTotal = pedido.ValorTotal,
            Itens = pedido.Itens.Select(item => new ItemPedidoResponseApiModel
            {
                Id = item.Id,
                IdJogo = item.IdJogo,
                NomeJogo = item.NomeJogo ?? string.Empty,
                Quantidade = item.Quantidade,
                ValorUnitario = item.ValorUnitario,
                Subtotal = item.ValorUnitario * item.Quantidade
            }).ToList()
        };
    }
}