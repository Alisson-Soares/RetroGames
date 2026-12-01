using System.Collections.Generic;
using System.Threading.Tasks;
using RetroGames.Model.Model;
using RetroGames.Repository;
using RetroGames.Services;
using Xunit;

namespace RetroGames.WebApi.UnitTests;

public class JogoServiceTests
{
    private sealed class FakeJogoRepository : IJogoRepository
    {
        public Jogo? JogoRetorno { get; set; }
        public int UltimoIdInserido { get; private set; } = 1;
        public bool DesativadoChamado { get; private set; }

        public Task<(List<Jogo> Jogos, int Total)> ListarAsync(
            string? busca,
            int? idPlataforma,
            List<int>? idsGeneros,
            int pagina,
            int tamanhoPagina,
            bool incluirInativos)
            => Task.FromResult((new List<Jogo>(), 0));

        public Task<Jogo?> BuscarPorIdAsync(int id)
            => Task.FromResult(JogoRetorno);

        public Task<int> InserirAsync(Jogo jogo)
        {
            UltimoIdInserido = 42;
            return Task.FromResult(UltimoIdInserido);
        }

        public Task AlterarAsync(Jogo jogo) => Task.CompletedTask;

        public Task DesativarAsync(int id)
        {
            DesativadoChamado = true;
            return Task.CompletedTask;
        }
    }

    private sealed class FakeJogoGeneroRepository : IJogoGeneroRepository
    {
        public List<(int IdJogo, int IdGenero)> VinculosInseridos { get; } = new();

        public Task<List<JogoGenero>> ListarTodosAsync()
            => Task.FromResult(new List<JogoGenero>());

        public Task<List<JogoGenero>> ListarPorJogoAsync(int idJogo)
            => Task.FromResult(new List<JogoGenero>());

        public Task InserirAsync(int idJogo, int idGenero)
        {
            VinculosInseridos.Add((idJogo, idGenero));
            return Task.CompletedTask;
        }

        public Task RemoverPorJogoAsync(int idJogo) => Task.CompletedTask;
    }

    private sealed class FakePlataformaRepository : IPlataformaRepository
    {
        public Task<List<Plataforma>> ListarAsync()
            => Task.FromResult(new List<Plataforma> { new() { Id = 1, Nome = "SNES", Fabricante = "Nintendo", AnoLancamento = 1990 } });

        public Task<Plataforma?> BuscarPorIdAsync(int id)
            => Task.FromResult<Plataforma?>(id == 1 ? new Plataforma { Id = 1, Nome = "SNES", Fabricante = "Nintendo", AnoLancamento = 1990 } : null);

        public Task<bool> ExisteComNomeAsync(string nome, int? idIgnorado = null)
            => Task.FromResult(false);

        public Task<bool> PossuiJogosAsync(int id)
            => Task.FromResult(false);

        public Task<int> InserirAsync(Plataforma plataforma) => Task.FromResult(1);
        public Task AlterarAsync(Plataforma plataforma) => Task.CompletedTask;
        public Task ExcluirAsync(int id) => Task.CompletedTask;
    }

    private sealed class FakeGeneroRepository : IGeneroRepository
    {
        public Task<List<Genero>> ListarAsync()
            => Task.FromResult(new List<Genero> { new() { Id = 1, Nome = "Ação" }, new() { Id = 4, Nome = "Plataforma" } });
    }

    private sealed class FakeCondicaoJogoRepository : ICondicaoJogoRepository
    {
        public Task<List<CondicaoJogo>> ListarAsync()
            => Task.FromResult(new List<CondicaoJogo> { new() { Id = 2, Descricao = "Usado" } });
    }

    private sealed class FakeRepositorySet : IRepositorySet
    {
        public FakeRepositorySet(FakeJogoRepository jogoRepo, FakeJogoGeneroRepository jogoGeneroRepo)
        {
            Jogo = jogoRepo;
            JogoGenero = jogoGeneroRepo;
            Plataforma = new FakePlataformaRepository();
            Genero = new FakeGeneroRepository();
            CondicaoJogo = new FakeCondicaoJogoRepository();
        }

        public IPlataformaRepository Plataforma { get; }
        public IJogoRepository Jogo { get; }
        public IJogoGeneroRepository JogoGenero { get; }
        public IGeneroRepository Genero { get; }
        public ICondicaoJogoRepository CondicaoJogo { get; }
    }

    private static Jogo JogoValido() => new()
    {
        Nome = "Super Mario World",
        Descricao = "Clássico de plataforma",
        AnoLancamento = 1990,
        Preco = 150.00m,
        Estoque = 3,
        IdPlataforma = 1,
        IdCondicaoJogo = 2
    };

    [Fact]
    public async Task InserirAsync_DeveFalhar_QuandoPrecoMenorOuIgualAZero()
    {
        var jogoRepo = new FakeJogoRepository();
        var genRepo = new FakeJogoGeneroRepository();
        var service = new JogoService(new FakeRepositorySet(jogoRepo, genRepo));

        var jogo = JogoValido();
        jogo.Preco = 0;

        var ex = await Assert.ThrowsAsync<BusinessRuleException>(() =>
            service.InserirAsync(jogo, new List<int> { 4 }));

        Assert.Equal(BusinessErrors.JogoPrecoInvalido, ex.CodigoErro);
    }

    [Fact]
    public async Task InserirAsync_DeveFalhar_QuandoSemGeneros()
    {
        var jogoRepo = new FakeJogoRepository();
        var genRepo = new FakeJogoGeneroRepository();
        var service = new JogoService(new FakeRepositorySet(jogoRepo, genRepo));

        var ex = await Assert.ThrowsAsync<BusinessRuleException>(() =>
            service.InserirAsync(JogoValido(), new List<int>()));

        Assert.Equal(BusinessErrors.JogoSemGeneros, ex.CodigoErro);
    }

    [Fact]
    public async Task DesativarAsync_DeveFalhar_QuandoJogoJaInativo()
    {
        var jogoRepo = new FakeJogoRepository
        {
            JogoRetorno = new Jogo { Id = 5, Nome = "Pac-Man", Ativo = false }
        };
        var genRepo = new FakeJogoGeneroRepository();
        var service = new JogoService(new FakeRepositorySet(jogoRepo, genRepo));

        var ex = await Assert.ThrowsAsync<BusinessRuleException>(() => service.DesativarAsync(5));

        Assert.Equal(BusinessErrors.JogoJaInativo, ex.CodigoErro);
        Assert.False(jogoRepo.DesativadoChamado);
    }
}