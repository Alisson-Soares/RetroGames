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

    public async Task<(List<JogoDetalhe> Itens, int Total)> ListarAsync(
        string? busca,
        int? idPlataforma,
        List<int>? idsGeneros,
        int pagina,
        int tamanhoPagina,
        bool incluirInativos = false)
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

        var plataformas = (await _repositorio.Plataforma.ListarAsync())
            .ToDictionary(p => p.Id);

        var condicoes = (await _repositorio.CondicaoJogo.ListarAsync())
            .ToDictionary(c => c.Id);

        var generos = (await _repositorio.Genero.ListarAsync())
            .ToDictionary(g => g.Id);

        var itens = new List<JogoDetalhe>(jogos.Count);
        foreach (var jogo in jogos)
        {
            var idsGeneroDoJogo = await _repositorio.JogoGenero.ListarIdsGenerosPorJogoAsync(jogo.Id);
            var listaGeneros = idsGeneroDoJogo
                .Where(generos.ContainsKey)
                .Select(idGenero => generos[idGenero])
                .ToList();

            plataformas.TryGetValue(jogo.IdPlataforma, out var plataforma);
            condicoes.TryGetValue(jogo.IdCondicaoJogo, out var condicao);

            itens.Add(new JogoDetalhe
            {
                Jogo = jogo,
                Plataforma = plataforma ?? new Plataforma { Id = jogo.IdPlataforma },
                CondicaoJogo = condicao ?? new CondicaoJogo { Id = jogo.IdCondicaoJogo },
                Generos = listaGeneros
            });
        }

        return (itens, total);
    }

    public async Task<JogoDetalhe> BuscarPorIdAsync(int id, bool incluirInativos = false)
    {
        var jogo = await _repositorio.Jogo.BuscarPorIdAsync(id);
        if (jogo == null || (!incluirInativos && !jogo.Ativo))
            throw new BusinessRuleException(BusinessErrors.JogoInexistente);

        var plataforma = await _repositorio.Plataforma.BuscarPorIdAsync(jogo.IdPlataforma)
            ?? throw new BusinessRuleException(BusinessErrors.PlataformaInexistente);

        var condicoes = await _repositorio.CondicaoJogo.ListarAsync();
        var condicao = condicoes.FirstOrDefault(c => c.Id == jogo.IdCondicaoJogo)
            ?? throw new BusinessRuleException(BusinessErrors.CondicaoJogoInexistente);

        var todosGeneros = (await _repositorio.Genero.ListarAsync())
            .ToDictionary(g => g.Id);

        var idsGeneroDoJogo = await _repositorio.JogoGenero.ListarIdsGenerosPorJogoAsync(jogo.Id);
        var listaGeneros = idsGeneroDoJogo
            .Where(todosGeneros.ContainsKey)
            .Select(idGenero => todosGeneros[idGenero])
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
        await ValidarJogoEGenerosAsync(jogo, idsGeneros);

        var opcoesTransacao = new TransactionOptions
        {
            IsolationLevel = IsolationLevel.ReadCommitted
        };

        using var scope = new TransactionScope(
            TransactionScopeOption.Required,
            opcoesTransacao,
            TransactionScopeAsyncFlowOption.Enabled);

        jogo.Ativo = true;
        jogo.DataCadastro = DateTime.UtcNow;

        var novoId = await _repositorio.Jogo.InserirAsync(jogo);
        await _repositorio.JogoGenero.SubstituirGenerosAsync(novoId, idsGeneros.Distinct().ToList());

        scope.Complete();
        return novoId;
    }

    public async Task AlterarAsync(Jogo jogo, List<int> idsGeneros)
    {
        var existente = await _repositorio.Jogo.BuscarPorIdAsync(jogo.Id);
        if (existente == null)
            throw new BusinessRuleException(BusinessErrors.JogoInexistente);

        await ValidarJogoEGenerosAsync(jogo, idsGeneros);

        var opcoesTransacao = new TransactionOptions
        {
            IsolationLevel = IsolationLevel.ReadCommitted
        };

        using var scope = new TransactionScope(
            TransactionScopeOption.Required,
            opcoesTransacao,
            TransactionScopeAsyncFlowOption.Enabled);

        jogo.Ativo = existente.Ativo;
        jogo.DataCadastro = existente.DataCadastro;

        await _repositorio.Jogo.AlterarAsync(jogo);
        await _repositorio.JogoGenero.SubstituirGenerosAsync(jogo.Id, idsGeneros.Distinct().ToList());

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

    private async Task ValidarJogoEGenerosAsync(Jogo jogo, List<int>? idsGeneros)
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
        if (condicoes.All(c => c.Id != jogo.IdCondicaoJogo))
            throw new BusinessRuleException(BusinessErrors.CondicaoJogoInexistente);

        var generosCadastrados = (await _repositorio.Genero.ListarAsync())
            .Select(g => g.Id)
            .ToHashSet();

        if (idsGeneros.Any(idGenero => !generosCadastrados.Contains(idGenero)))
            throw new BusinessRuleException(BusinessErrors.GeneroInexistente);
    }
}