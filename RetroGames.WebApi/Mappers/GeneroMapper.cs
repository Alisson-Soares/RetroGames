using System.Collections.Generic;
using System.Linq;
using RetroGames.Model.Model;
using RetroGames.WebApi.ApiModels;

namespace RetroGames.WebApi;

public static class GeneroMapper
{
    public static ListarGeneroResponseApiModel ParaResponse(this Genero genero)
    {
        return new ListarGeneroResponseApiModel
        {
            Id = genero.Id,
            Nome = genero.Nome
        };
    }

    public static List<ListarGeneroResponseApiModel> ParaResponse(this IEnumerable<Genero> generos)
    {
        return generos.Select(g => g.ParaResponse()).ToList();
    }
}