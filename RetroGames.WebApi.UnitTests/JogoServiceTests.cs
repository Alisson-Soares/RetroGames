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
            => Task.FromResult(1);

        public Task AlterarAsync(Jogo jogo)
            => Task.CompletedTask;

        public Task DesativarAsync(int id)
            => Task.CompletedTask;
    }

    private sealed class FakeUsuarioRepository : IUsuarioRepository
    {
        public Task<Usuario?> BuscarPorEmailAsync(string email) => Task.FromResult<Usuario?>(null);
        public Task<Usuario?> BuscarPorIdAsync(int id) => Task.FromResult<Usuario?>(null);
        public Task<bool> ExisteAdministradorAsync() => Task.FromResult(false);
        public Task<int> InserirAsync(Usuario usuario) => Task.FromResult(1);
    }

    private sealed class FakeRepositorySet(IJogoRepository jogo) : IRepositorySet
    {
        public IJogoRepository Jogo { get; } = jogo;
        public IPlataformaRepository Plataforma => null!;
        public IJogoGeneroRepository JogoGenero => null!;
        public IGeneroRepository Genero => null!;
        public ICondicaoJogoRepository CondicaoJogo => null!;
        public IUsuarioRepository Usuario { get; } = new FakeUsuarioRepository();
        public IPedidoRepository Pedido => null!;
    }

    [Fact]
    public async Task BuscarPorIdAsync_QuandoJogoNaoExiste_DeveLancarBusinessRuleException()
    {
        var repo = new FakeJogoRepository { JogoRetorno = null };
        var service = new JogoService(new FakeRepositorySet(repo));

        var ex = await Assert.ThrowsAsync<BusinessRuleException>(() =>
            service.BuscarPorIdAsync(999));

        Assert.Equal(BusinessErrors.JogoNaoEncontrado.Code, ex.Erro.Code);
    }

    [Fact]
    public async Task InserirAsync_QuandoNomeVazio_DeveLancarBusinessRuleException()
    {
        var repo = new FakeJogoRepository();
        var service = new JogoService(new FakeRepositorySet(repo));
        var jogoInvalido = new Jogo
        {
            Nome = "",
            AnoLancamento = 1995,
            Preco = 100m,
            Estoque = 1,
            IdPlataforma = 1,
            IdCondicaoJogo = 1
        };

        var ex = await Assert.ThrowsAsync<BusinessRuleException>(() =>
            service.InserirAsync(jogoInvalido, new List<int> { 1 }));

        Assert.Equal(BusinessErrors.JogoNaoEncontrado.Code, ex.Erro.Code);
    }
}