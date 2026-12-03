using System.Linq;
using RetroGames.Model.Model;
using RetroGames.Services;
using RetroGames.WebApi.ApiModels;

namespace RetroGames.WebApi;

public static class JogoMapper
{
    public static ListarJogoResponseApiModel ParaListarResponse(this JogoCatalogoItem item)
    {
        return new ListarJogoResponseApiModel
        {
            Id = item.Jogo.Id,
            Nome = item.Jogo.Nome ?? string.Empty,
            AnoLancamento = item.Jogo.AnoLancamento,
            Preco = item.Jogo.Preco,
            Estoque = item.Jogo.Estoque,
            Ativo = item.Jogo.Ativo,
            NomePlataforma = item.Plataforma.Nome ?? string.Empty,
            DescricaoCondicao = item.Condicao.Descricao ?? string.Empty,
            NomesGeneros = item.Generos.Select(g => g.Nome ?? string.Empty).ToList()
        };
    }

    public static ListarPorIdJogoResponseApiModel ParaDetalheResponse(this JogoDetalheServiceModel detalhe)
    {
        return new ListarPorIdJogoResponseApiModel
        {
            Id = detalhe.Jogo.Id,
            Nome = detalhe.Jogo.Nome ?? string.Empty,
            Descricao = detalhe.Jogo.Descricao ?? string.Empty,
            AnoLancamento = detalhe.Jogo.AnoLancamento,
            Preco = detalhe.Jogo.Preco,
            Estoque = detalhe.Jogo.Estoque,
            Ativo = detalhe.Jogo.Ativo,
            IdPlataforma = detalhe.Jogo.IdPlataforma,
            NomePlataforma = detalhe.NomePlataforma ?? string.Empty,
            IdCondicaoJogo = detalhe.Jogo.IdCondicaoJogo,
            DescricaoCondicao = detalhe.DescricaoCondicao ?? string.Empty,
            Generos = detalhe.Generos
                .Select(g => new GeneroResumoResponseApiModel
                {
                    Id = g.Id,
                    Nome = g.Nome ?? string.Empty
                })
                .ToList()
        };
    }

    public static Jogo ParaModel(this InserirJogoRequestApiModel request)
    {
        return new Jogo
        {
            Nome = request.Nome,
            Descricao = request.Descricao,
            AnoLancamento = request.AnoLancamento,
            Preco = request.Preco,
            Estoque = request.Estoque,
            IdPlataforma = request.IdPlataforma,
            IdCondicaoJogo = request.IdCondicaoJogo
        };
    }

    public static Jogo ParaModel(this AlterarJogoRequestApiModel request, int id)
    {
        return new Jogo
        {
            Id = id,
            Nome = request.Nome,
            Descricao = request.Descricao,
            AnoLancamento = request.AnoLancamento,
            Preco = request.Preco,
            Estoque = request.Estoque,
            IdPlataforma = request.IdPlataforma,
            IdCondicaoJogo = request.IdCondicaoJogo
        };
    }
}