using System;
using System.Collections.Generic;

namespace RetroGames.WebApi.ApiModels;

public class JogoResponse
{
    public int Id { get; set; }
    public string Nome { get; set; } = string.Empty;
    public string? Descricao { get; set; }
    public int AnoLancamento { get; set; }
    public decimal Preco { get; set; }
    public int Estoque { get; set; }
    public bool Ativo { get; set; }
    public DateTime DataCadastro { get; set; }
    public PlataformaResponse Plataforma { get; set; } = new();
    public CondicaoJogoResponse CondicaoJogo { get; set; } = new();
    public List<GeneroResponse> Generos { get; set; } = new();
}