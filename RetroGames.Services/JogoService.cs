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

    public async Task<JogoCatalogoResultado> ListarAsync(
        string? busca,
        int? idPlataforma,
        int? idGenero,
        int pagina,
        int tamanhoPagina)
    {
        var paginaValida = pagina < 1 ? 1 : pagina;
        var tamanhoValido = tamanhoPagina < 1 ? 10 : tamanhoPagina;

        List<int>? idsJogosDoGenero = null;
        if (idGenero.HasValue)
        {
            var vinculos = await _repositorio.JogoGenero.ListarTodosAsync();
            idsJogosDoGenero = vinculos
                .Where(v => v.IdGenero == idGenero.Value)
                .Select(v => v.IdJogo)
                .Distinct()
                .ToList();

            if (idsJogosDoGenero.Count == 0)
            {
                return new JogoCatalogoResultado(
                    new List<JogoCatalogoItem>(),
                    0,
                    paginaValida,
                    tamanhoValido);
            }
        }

        var (jogos, total) = await _repositorio.Jogo.ListarAsync(
            busca,
            idPlataforma,
            idsJogosDoGenero,
            paginaValida,
            tamanhoValido,
            false);

        var detalhes = await MontarDetalhesAsync(jogos);
        var itens = detalhes
            .Select(d => new JogoCatalogoItem(
                d.Jogo,
                new Plataforma { Id = d.Jogo.IdPlataforma, Nome = d.NomePlataforma },
                new CondicaoJogo { Id = d.Jogo.IdCondicaoJogo, Descricao = d.DescricaoCondicao },
                d.Generos))
            .ToList();

        return new JogoCatalogoResultado(itens, total, paginaValida, tamanhoValido);
    }

    public async Task<JogoDetalheServiceModel> BuscarPorIdAsync(int id)
    {
        var jogo = await _repositorio.Jogo.BuscarPorIdAsync(id);
        if (jogo == null)
            throw new BusinessRuleException(BusinessErrors.JogoNaoEncontrado);

        var detalhes = await MontarDetalhesAsync(new List<Jogo> { jogo });
        return detalhes.First();
    }

    public async Task<int> InserirAsync(Jogo jogo, List<int> idsGeneros)
    {
        await ValidarReferenciasAsync(jogo, idsGeneros);

        jogo.Nome = jogo.Nome.Trim();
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
            throw new BusinessRuleException(BusinessErrors.JogoNaoEncontrado);

        await ValidarReferenciasAsync(jogo, idsGeneros);

        using var scope = new TransactionScope(TransactionScopeAsyncFlowOption.Enabled);

        jogo.Nome = jogo.Nome.Trim();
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
            throw new BusinessRuleException(BusinessErrors.JogoNaoEncontrado);

        await _repositorio.Jogo.DesativarAsync(id);
    }

    private async Task<List<JogoDetalheServiceModel>> MontarDetalhesAsync(List<Jogo> jogos)
    {
        if (jogos.Count == 0)
            return new List<JogoDetalheServiceModel>();

        var plataformas = (await _repositorio.Plataforma.ListarAsync())
            .ToDictionary(p => p.Id, p => p.Nome);

        var condicoes = (await _repositorio.CondicaoJogo.ListarAsync())
            .ToDictionary(c => c.Id, c => c.Descricao);

        var generos = (await _repositorio.Genero.ListarAsync())
            .ToDictionary(g => g.Id);

        var vinculos = await _repositorio.JogoGenero.ListarTodosAsync();

        var generosPorJogo = vinculos
            .GroupBy(v => v.IdJogo)
            .ToDictionary(
                g => g.Key,
                g => g.Select(v => v.IdGenero)
                    .Where(idGen => generos.ContainsKey(idGen))
                    .Select(idGen => generos[idGen])
                    .ToList());

        return jogos
            .Select(jogo => new JogoDetalheServiceModel(
                jogo,
                plataformas.GetValueOrDefault(jogo.IdPlataforma) ?? string.Empty,
                condicoes.GetValueOrDefault(jogo.IdCondicaoJogo) ?? string.Empty,
                generosPorJogo.GetValueOrDefault(jogo.Id) ?? new List<Genero>()))
            .ToList();
    }

    private async Task ValidarReferenciasAsync(Jogo jogo, List<int> idsGeneros)
    {
        if (string.IsNullOrWhiteSpace(jogo.Nome))
            throw new BusinessRuleException(BusinessErrors.JogoNaoEncontrado, "O nome do jogo é obrigatório.");

        var plataforma = await _repositorio.Plataforma.BuscarPorIdAsync(jogo.IdPlataforma);
        if (plataforma == null)
            throw new BusinessRuleException(BusinessErrors.PlataformaNaoEncontrada);

        var condicaoExiste = (await _repositorio.CondicaoJogo.ListarAsync())
            .Any(c => c.Id == jogo.IdCondicaoJogo);
        if (!condicaoExiste)
            throw new BusinessRuleException(BusinessErrors.CondicaoNaoEncontrada);

        var generosCadastrados = (await _repositorio.Genero.ListarAsync())
            .Select(g => g.Id)
            .ToHashSet();

        if (idsGeneros == null || idsGeneros.Any(idGen => !generosCadastrados.Contains(idGen)))
            throw new BusinessRuleException(BusinessErrors.GeneroNaoEncontrado);
    }
}