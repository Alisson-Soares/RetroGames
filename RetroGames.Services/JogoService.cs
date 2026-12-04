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

        List<int>? idsJogosFiltrados = null;
        if (idsGeneros != null && idsGeneros.Count > 0)
        {
            var idsUnicos = idsGeneros.Distinct().ToList();
            var vinculos = await _repositorio.JogoGenero.ListarTodosAsync();

            idsJogosFiltrados = vinculos
                .Where(v => idsUnicos.Contains(v.IdGenero))
                .Select(v => v.IdJogo)
                .Distinct()
                .ToList();

            if (idsJogosFiltrados.Count == 0)
            {
                return (new List<JogoDetalhe>(), 0);
            }
        }

        var (jogos, total) = await _repositorio.Jogo.ListarAsync(
            busca,
            idPlataforma,
            idsJogosFiltrados,
            paginaValida,
            tamanhoValido,
            incluirInativos);

        var detalhes = await MontarDetalhesAsync(jogos);
        return (detalhes, total);
    }

    public async Task<JogoDetalhe> BuscarPorIdAsync(int id, bool incluirInativos = false)
    {
        var jogo = await _repositorio.Jogo.BuscarPorIdAsync(id);
        if (jogo == null || (!incluirInativos && !jogo.Ativo))
            throw new BusinessRuleException(BusinessErrors.JogoInexistente);

        var detalhes = await MontarDetalhesAsync(new List<Jogo> { jogo });
        return detalhes.First();
    }

    public async Task<int> InserirAsync(Jogo jogo, List<int> idsGeneros)
    {
        var generosUnicos = await ValidarJogoEGenerosAsync(jogo, idsGeneros);

        jogo.Nome = jogo.Nome.Trim();
        jogo.Descricao = string.IsNullOrWhiteSpace(jogo.Descricao) ? null : jogo.Descricao.Trim();
        jogo.Ativo = true;
        jogo.DataCadastro = DateTime.UtcNow;

        using var scope = new TransactionScope(TransactionScopeAsyncFlowOption.Enabled);

        var idGerado = await _repositorio.Jogo.InserirAsync(jogo);
        foreach (var idGenero in generosUnicos)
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

        var generosUnicos = await ValidarJogoEGenerosAsync(jogo, idsGeneros);

        using var scope = new TransactionScope(TransactionScopeAsyncFlowOption.Enabled);

        jogo.Nome = jogo.Nome.Trim();
        jogo.Descricao = string.IsNullOrWhiteSpace(jogo.Descricao) ? null : jogo.Descricao.Trim();
        jogo.Ativo = existente.Ativo;
        jogo.DataCadastro = existente.DataCadastro;

        await _repositorio.Jogo.AlterarAsync(jogo);
        await _repositorio.JogoGenero.RemoverPorJogoAsync(jogo.Id);

        foreach (var idGenero in generosUnicos)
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

    private async Task<List<JogoDetalhe>> MontarDetalhesAsync(List<Jogo> jogos)
    {
        if (jogos.Count == 0)
            return new List<JogoDetalhe>();

        var plataformas = (await _repositorio.Plataforma.ListarAsync())
            .ToDictionary(p => p.Id);

        var condicoes = (await _repositorio.CondicaoJogo.ListarAsync())
            .ToDictionary(c => c.Id);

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
                    .OrderBy(gen => gen.Nome)
                    .ToList());

        return jogos
            .Select(jogo => new JogoDetalhe
            {
                Jogo = jogo,
                Plataforma = plataformas.GetValueOrDefault(jogo.IdPlataforma) ?? new Plataforma { Id = jogo.IdPlataforma },
                CondicaoJogo = condicoes.GetValueOrDefault(jogo.IdCondicaoJogo) ?? new CondicaoJogo { Id = jogo.IdCondicaoJogo },
                Generos = generosPorJogo.GetValueOrDefault(jogo.Id) ?? new List<Genero>()
            })
            .ToList();
    }

    private async Task<List<int>> ValidarJogoEGenerosAsync(Jogo jogo, List<int>? idsGeneros)
    {
        if (string.IsNullOrWhiteSpace(jogo.Nome))
            throw new BusinessRuleException(BusinessErrors.JogoInexistente, "O nome do jogo é obrigatório.");

        if (jogo.Preco <= 0)
            throw new BusinessRuleException(BusinessErrors.JogoPrecoInvalido);

        if (jogo.Estoque < 0)
            throw new BusinessRuleException(BusinessErrors.JogoEstoqueInvalido);

        var plataforma = await _repositorio.Plataforma.BuscarPorIdAsync(jogo.IdPlataforma);
        if (plataforma == null)
            throw new BusinessRuleException(BusinessErrors.PlataformaInexistente);

        var condicaoExiste = (await _repositorio.CondicaoJogo.ListarAsync())
            .Any(c => c.Id == jogo.IdCondicaoJogo);
        if (!condicaoExiste)
            throw new BusinessRuleException(BusinessErrors.CondicaoJogoInexistente);

        var generosUnicos = idsGeneros?.Distinct().ToList() ?? new List<int>();
        if (generosUnicos.Count == 0)
            throw new BusinessRuleException(BusinessErrors.JogoSemGeneros);

        var generosCadastrados = (await _repositorio.Genero.ListarAsync())
            .Select(g => g.Id)
            .ToHashSet();

        if (generosUnicos.Any(idGen => !generosCadastrados.Contains(idGen)))
            throw new BusinessRuleException(BusinessErrors.GeneroInexistente);

        return generosUnicos;
    }
}