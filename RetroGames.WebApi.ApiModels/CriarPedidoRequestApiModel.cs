using System.Collections.Generic;

namespace RetroGames.WebApi.ApiModels;

public class CriarPedidoRequestApiModel
{
    public List<ItemPedidoRequestApiModel> Itens { get; set; } = new();
}