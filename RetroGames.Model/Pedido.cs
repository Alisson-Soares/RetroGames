using System;
using System.Collections.Generic;

namespace RetroGames.Model.Model;

public class Pedido
{
    public int Id { get; set; }
    public int IdUsuario { get; set; }
    public int IdSituacaoPedido { get; set; }
    public DateTime DataPedido { get; set; }
    public decimal ValorTotal { get; set; }

    public string? DescricaoSituacao { get; set; }
    public string? NomeUsuario { get; set; }
    public string? EmailUsuario { get; set; }
    public List<ItemPedido> Itens { get; set; } = new();
}