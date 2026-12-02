using System.Collections.Generic;
using System.Threading.Tasks;
using RetroGames.Model.Model;
using RetroGames.Repository;
using RetroGames.Services;
using Xunit;

namespace RetroGames.WebApi.UnitTests;

public class PlataformaServiceTests
{
    private sealed class FakePlataformaRepository : IPlataformaRepository
    {
        public bool ExisteNomeRetorno { get; set; }
        public bool PossuiJogosRetorno { get; set; }
        public Plataforma? PlataformaRetorno { get; set; }

        public Task<List<Plataforma>> ListarAsync() => Task.FromResult(new List<Plataforma>());
        public Task<Plataforma?> BuscarPorIdAsync(int id) => Task.FromResult(PlataformaRetorno);
        public Task<bool> ExisteComNomeAsync(string nome, int? ignorarId = null) => Task.FromResult(ExisteNomeRetorno);
        public Task<bool> PossuiJogosAsync(int id) => Task.FromResult(PossuiJogosRetorno);
        public Task<int> InserirAsync(Plataforma plataforma) => Task.FromResult(1);
        public Task AlterarAsync(Plataforma plataforma) => Task.CompletedTask;
        public Task ExcluirAsync(int id) => Task.CompletedTask;
    }

    private sealed class FakeRepositorySet(IPlataformaRepository plataforma) : IRepositorySet
    {
        public IPlataformaRepository Plataforma { get; } = plataforma;
        public IJogoRepository Jogo => null!;
        public IJogoGeneroRepository JogoGenero => null!;
        public IGeneroRepository Genero => null!;
        public ICondicaoJogoRepository CondicaoJogo => null!;
    }

    [Fact]
    public async Task InserirAsync_QuandoNomeJaExiste_DeveLancarBusinessRuleException()
    {
        var repo = new FakePlataformaRepository { ExisteNomeRetorno = true };
        var service = new PlataformaService(new FakeRepositorySet(repo));

        var ex = await Assert.ThrowsAsync<BusinessRuleException>(() =>
            service.InserirAsync(new Plataforma { Nome = "Super Nintendo", Fabricante = "Nintendo", AnoLancamento = 1990 }));

        Assert.Equal(BusinessErrors.PlataformaNomeDuplicado.Code, ex.ErrorCode);
    }

    [Fact]
    public async Task ExcluirAsync_QuandoPlataformaPossuiJogos_DeveLancarBusinessRuleException()
    {
        var repo = new FakePlataformaRepository
        {
            PlataformaRetorno = new Plataforma { Id = 1, Nome = "Super Nintendo" },
            PossuiJogosRetorno = true
        };
        var service = new PlataformaService(new FakeRepositorySet(repo));

        var ex = await Assert.ThrowsAsync<BusinessRuleException>(() => service.ExcluirAsync(1));

        Assert.Equal(BusinessErrors.PlataformaPossuiJogos.Code, ex.ErrorCode);
    }
}