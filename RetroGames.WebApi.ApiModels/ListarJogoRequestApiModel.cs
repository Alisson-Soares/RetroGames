using System.Collections.Generic;

namespace RetroGames.WebApi.ApiModels;

public class ListarJogoRequestApiModel
{
    public string? Busca { get; set; }
    public int? IdPlataforma { get; set; }
    public List<int>? IdsGeneros { get; set; }
    public int Pagina { get; set; } = 1;
    public int TamanhoPagina { get; set; } = 12;
    public bool IncluirInativos { get; set; }
}