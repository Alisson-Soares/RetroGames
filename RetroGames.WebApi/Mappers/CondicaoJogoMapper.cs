using System.Collections.Generic;
using System.Linq;
using RetroGames.Model.Model;
using RetroGames.WebApi.ApiModels;

namespace RetroGames.WebApi;

public static class CondicaoJogoMapper
{
    public static ListarCondicaoJogoResponseApiModel ParaResponse(this CondicaoJogo condicao)
    {
        return new ListarCondicaoJogoResponseApiModel
        {
            Id = condicao.Id,
            Descricao = condicao.Descricao
        };
    }

    public static List<ListarCondicaoJogoResponseApiModel> ParaResponse(this IEnumerable<CondicaoJogo> condicoes)
    {
        return condicoes.Select(c => c.ParaResponse()).ToList();
    }
}