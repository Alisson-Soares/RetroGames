using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using System.Transactions;
using RetroGames.Model.Model;
using RetroGames.Repository;

namespace RetroGames.Services;

public class JogoService : IJogoService
{
    private readonly IRepositorySet _repositorio;

    public JogoService(IRepositorySet repositorio)
    {
        _repositorio = repositorio;
    }

    public async Task<(List<JogoDetalhe> Jogos, int Total)> ListarAsync(
        string? busca,
        int? idPlataforma,
        List<int>? idsGeneros,
        int pagina,
        int tamanhoPagina,
        bool incluirInativos)
    {
        var paginaValida = pagina < 1 ? 1 : pagina;
        var tamanhoValido = tamanhoPagina < 1 ? 10 : tamanhoPagina;

        var (jogos, total) = await _repositorio.Jogo.ListarAsync(
            busca,
            idPlataforma,
            idsGeneros,
            paginaValida,
            tamanhoValido,
            incluirInativos);

        var plataformas = (await _repositorio.Plataforma.ListarAsync()).ToDictionary(p => p.Id);
        var condicoes = (await _repositorio.CondicaoJogo.ListarAsync()).ToDictionary(c => c.Id);
        var generos = (await _repositorio.Genero.ListarAsync()).ToDictionary(g => g.Id);
        var vinculos = await _repositorio.JogoGenero.ListarTodosAsync();

        var detalhes = new List<JogoDetalhe>();

        foreach (var jogo in jogos)
        {
            var idsDoJogo = vinculos
                .Where(v => v.IdJogo == jogo.Id)
                .Select(v => v.IdGenero)
                .Distinct()
                .ToList();

            var listaGeneros = idsDoJogo
                .Where(id => generos.ContainsKey(id))
                .Select(id => generos[id])
                .OrderBy(g => g.Nome)
                .ToList();

            detalhes.Add(new JogoDetalhe
            {
                Jogo = jogo,
                Plataforma = plataformas.GetValueOrDefault(jogo.IdPlataforma) ?? new Plataforma { Id = jogo.IdPlataforma },
                CondicaoJogo = condicoes.GetValueOrDefault(jogo.IdCondicaoJogo) ?? new CondicaoJogo { Id = jogo.IdCondicaoJogo },
                Generos = listaGeneros
            });
        }

        return (detalhes, total);
    }

    public async Task<JogoDetalhe> BuscarPorIdAsync(int id)
    {
        var jogo = await _repositorio.Jogo.BuscarPorIdAsync(id);
        if (jogo == null)
            throw new BusinessRuleException(BusinessErrors.JogoInexistente);

        var plataforma = await _repositorio.Plataforma.BuscarPorIdAsync(jogo.IdPlataforma);
        if (plataforma == null)
            throw new BusinessRuleException(BusinessErrors.PlataformaInexistente);

        var condicoes = await _repositorio.CondicaoJogo.ListarAsync();
        var condicao = condicoes.FirstOrDefault(c => c.Id == jogo.IdCondicaoJogo);
        if (condicao == null)
            throw new BusinessRuleException(BusinessErrors.CondicaoJogoInexistente);

        var todosGeneros = (await _repositorio.Genero.ListarAsync()).ToDictionary(g => g.Id);
        var vinculos = await _repositorio.JogoGenero.ListarPorJogoAsync(jogo.Id);

        var listaGeneros = vinculos
            .Select(v => v.IdGenero)
            .Distinct()
            .Where(idGenero => todosGeneros.ContainsKey(idGenero))
            .Select(idGenero => todosGeneros[idGenero])
            .OrderBy(g => g.Nome)
            .ToList();

        return new JogoDetalhe
        {
            Jogo = jogo,
            Plataforma = plataforma,
            CondicaoJogo = condicao,
            Generos = listaGeneros
        };
    }

    public async Task<int> InserirAsync(Jogo jogo, List<int> idsGeneros)
    {
        await ValidarDadosJogoAsync(jogo, idsGeneros);

        jogo.Ativo = true;
        jogo.DataCadastro = DateTime.Now;

        using var scope = new TransactionScope(TransactionScopeAsyncFlowOption.Enabled);

        var idJogo = await _repositorio.Jogo.InserirAsync(jogo);

        foreach (var idGenero in idsGeneros.Distinct())
        {
            await _repositorio.JogoGenero.InserirAsync(idJogo, idGenero);
        }

        scope.Complete();
        return idJogo;
    }

    public async Task AlterarAsync(Jogo jogo, List<int> idsGeneros)
    {
        var existente = await _repositorio.Jogo.BuscarPorIdAsync(jogo.Id);
        if (existente == null)
            throw new BusinessRuleException(BusinessErrors.JogoInexistente);

        await ValidarDadosJogoAsync(jogo, idsGeneros);

        using var scope = new TransactionScope(TransactionScopeAsyncFlowOption.Enabled);

        await _repositorio.Jogo.AlterarAsync(jogo);
        await _repositorio.JogoGenero.RemoverPorJogoAsync(jogo.Id);

        foreach (var idGenero in idsGeneros.Distinct())
        {
            await _repositorio.JogoGenero.InserirAsync(jogo.Id, idGenero);
        }

        scope.Complete();
    }

    public async Task DesativarAsync(int id)
    {
        var jogo = await _repositorio.Jogo.BuscarPorIdAsync(id);
        if (jogo == null)
            throw new BusinessRuleException(BusinessErrors.JogoInexistente);

        if (!jogo.Ativo)
            throw new BusinessRuleException(BusinessErrors.JogoJaInativo);

        await _repositorio.Jogo.DesativarAsync(id);
    }

    private async Task ValidarDadosJogoAsync(Jogo jogo, List<int> idsGeneros)
    {
        if (jogo.Preco <= 0)
            throw new BusinessRuleException(BusinessErrors.JogoPrecoInvalido);

        if (jogo.Estoque < 0)
            throw new BusinessRuleException(BusinessErrors.JogoEstoqueInvalido);

        if (idsGeneros == null || idsGeneros.Count == 0)
            throw new BusinessRuleException(BusinessErrors.JogoSemGeneros);

        var plataforma = await _repositorio.Plataforma.BuscarPorIdAsync(jogo.IdPlataforma);
        if (plataforma == null)
            throw new BusinessRuleException(BusinessErrors.PlataformaInexistente);

        var condicoes = await _repositorio.CondicaoJogo.ListarAsync();
        if (!condicoes.Any(c => c.Id == jogo.IdCondicaoJogo))
            throw new BusinessRuleException(BusinessErrors.CondicaoJogoInexistente);

        var generosCadastrados = (await _repositorio.Genero.ListarAsync())
            .Select(g => g.Id)
            .ToHashSet();

        if (idsGeneros.Any(id => !generosCadastrados.Contains(id)))
            throw new BusinessRuleException(BusinessErrors.GeneroInexistente);
    }
}