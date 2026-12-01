using System.Collections.Generic;

namespace RetroGames.WebApi.ApiModels;

public class CatalogoJogosResponse
{
    public List<JogoResponse> Itens { get; set; } = new();
    public int Total { get; set; }
    public int Pagina { get; set; }
    public int TamanhoPagina { get; set; }
}