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

    public async Task<JogoCatalogoResultado> ListarCatalogoAsync(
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

        var plataformas = (await _repositorio.Plataforma.ListarAsync()).ToDictionary(p => p.Id);
        var condicoes = (await _repositorio.CondicaoJogo.ListarAsync()).ToDictionary(c => c.Id);
        var generos = (await _repositorio.Genero.ListarAsync()).ToDictionary(g => g.Id);
        var vinculos = await _repositorio.JogoGenero.ListarTodosAsync();

        var vinculosPorJogo = vinculos
            .GroupBy(v => v.IdJogo)
            .ToDictionary(g => g.Key, g => g.Select(x => x.IdGenero).ToList());

        var itens = new List<JogoCatalogoItem>();
        foreach (var jogo in jogos)
        {
            plataformas.TryGetValue(jogo.IdPlataforma, out var plataforma);
            condicoes.TryGetValue(jogo.IdCondicaoJogo, out var condicao);

            var listaGeneros = new List<Genero>();
            if (vinculosPorJogo.TryGetValue(jogo.Id, out var idsGenJogo))
            {
                foreach (var idGen in idsGenJogo)
                {
                    if (generos.TryGetValue(idGen, out var gen))
                    {
                        listaGeneros.Add(gen);
                    }
                }
            }

            itens.Add(new JogoCatalogoItem(
                jogo,
                plataforma ?? new Plataforma { Id = jogo.IdPlataforma },
                condicao ?? new CondicaoJogo { Id = jogo.IdCondicaoJogo },
                listaGeneros));
        }

        return new JogoCatalogoResultado(itens, total, paginaValida, tamanhoValido);
    }

    public async Task<JogoDetalheResult> BuscarDetalheAsync(int id)
    {
        var jogo = await _repositorio.Jogo.BuscarPorIdAsync(id);
        if (jogo == null)
            throw new BusinessRuleException(BusinessErrors.JogoInexistente);

        var plataforma = await _repositorio.Plataforma.BuscarPorIdAsync(jogo.IdPlataforma)
            ?? throw new BusinessRuleException(BusinessErrors.PlataformaInexistente);

        var condicao = (await _repositorio.CondicaoJogo.ListarAsync())
            .FirstOrDefault(c => c.Id == jogo.IdCondicaoJogo)
            ?? throw new BusinessRuleException(BusinessErrors.CondicaoJogoInexistente);

        var todosGeneros = (await _repositorio.Genero.ListarAsync()).ToDictionary(g => g.Id);
        var vinculos = await _repositorio.JogoGenero.ListarPorJogoAsync(jogo.Id);

        var generosDoJogo = vinculos
            .Where(v => todosGeneros.ContainsKey(v.IdGenero))
            .Select(v => todosGeneros[v.IdGenero])
            .ToList();

        return new JogoDetalheResult(jogo, plataforma, condicao, generosDoJogo);
    }

    public async Task<int> InserirAsync(Jogo jogo, List<int> idsGeneros)
    {
        await ValidarDadosJogoAsync(jogo, idsGeneros, idIgnorado: null);

        jogo.Ativo = true;
        jogo.DataCadastro = DateTime.UtcNow;

        using var scope = new TransactionScope(TransactionScopeAsyncFlowOption.Enabled);

        var idGerado = await _repositorio.Jogo.InserirAsync(jogo);
        foreach (var idGenero in idsGeneros.Distinct())
        {
            await _repositorio.JogoGenero.InserirAsync(idGerado, idGenero);
        }

        scope.Complete();
        return idGerado;
    }

    public async Task AlterarAsync(Jogo jogo, List<int> idsGeneros)
    {
        var existente = await _repositorio.Jogo.BuscarPorIdAsync(jogo.Id);
        if (existente == null)
            throw new BusinessRuleException(BusinessErrors.JogoInexistente);

        await ValidarDadosJogoAsync(jogo, idsGeneros, idIgnorado: jogo.Id);

        using var scope = new TransactionScope(TransactionScopeAsyncFlowOption.Enabled);

        jogo.Ativo = existente.Ativo;
        jogo.DataCadastro = existente.DataCadastro;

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

    private async Task ValidarDadosJogoAsync(Jogo jogo, List<int> idsGeneros, int? idIgnorado)
    {
        if (string.IsNullOrWhiteSpace(jogo.Nome))
            throw new BusinessRuleException(BusinessErrors.JogoNomeObrigatorio);

        if (jogo.Preco <= 0)
            throw new BusinessRuleException(BusinessErrors.JogoPrecoInvalido);

        if (jogo.Estoque < 0)
            throw new BusinessRuleException(BusinessErrors.JogoEstoqueInvalido);

        if (idsGeneros == null || idsGeneros.Count == 0)
            throw new BusinessRuleException(BusinessErrors.JogoSemGeneros);

        var plataforma = await _repositorio.Plataforma.BuscarPorIdAsync(jogo.IdPlataforma);
        if (plataforma == null)
            throw new BusinessRuleException(BusinessErrors.PlataformaInexistente);

        var condicaoExiste = (await _repositorio.CondicaoJogo.ListarAsync())
            .Any(c => c.Id == jogo.IdCondicaoJogo);
        if (!condicaoExiste)
            throw new BusinessRuleException(BusinessErrors.CondicaoJogoInexistente);

        var generosCadastrados = (await _repositorio.Genero.ListarAsync())
            .Select(g => g.Id)
            .ToHashSet();

        if (idsGeneros.Any(idGen => !generosCadastrados.Contains(idGen)))
            throw new BusinessRuleException(BusinessErrors.GeneroInexistente);

        _ = idIgnorado;
    }
}