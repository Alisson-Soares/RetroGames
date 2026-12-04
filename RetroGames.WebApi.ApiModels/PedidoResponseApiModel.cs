using System;
using System.Collections.Generic;

namespace RetroGames.WebApi.ApiModels;

public class ItemPedidoResponseApiModel
{
    public int Id { get; set; }
    public int IdJogo { get; set; }
    public string NomeJogo { get; set; } = string.Empty;
    public int Quantidade { get; set; }
    public decimal ValorUnitario { get; set; }
    public decimal Subtotal { get; set; }
}

public class PedidoResponseApiModel
{
    public int Id { get; set; }
    public int IdUsuario { get; set; }
    public string? NomeUsuario { get; set; }
    public string? EmailUsuario { get; set; }
    public int IdSituacaoPedido { get; set; }
    public string Situacao { get; set; } = string.Empty;
    public DateTime DataPedido { get; set; }
    public decimal ValorTotal { get; set; }
    public List<ItemPedidoResponseApiModel> Itens { get; set; } = new();
}