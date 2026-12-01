using System.Collections.Generic;
using System.Threading.Tasks;
using RetroGames.Model.Model;

namespace RetroGames.Repository;

public class JogoGeneroRepository : RepositoryBase, IJogoGeneroRepository
{
    public JogoGeneroRepository(RepositoryConfig config) : base(config) { }

    public async Task<List<JogoGenero>> ListarTodosAsync()
    {
        await using var conexao = await ObterConexaoAsync();
        const string sql = "SELECT co_jogo, co_genero FROM tb_jogo_genero";
        await using var comando = CriarComando(sql, conexao);
        await using var leitor = await comando.ExecuteReaderAsync();

        var lista = new List<JogoGenero>();
        while (await leitor.ReadAsync())
        {
            lista.Add(new JogoGenero
            {
                IdJogo = leitor.GetInt32(leitor.GetOrdinal("co_jogo")),
                IdGenero = leitor.GetInt32(leitor.GetOrdinal("co_genero"))
            });
        }

        return lista;
    }

    public async Task<List<JogoGenero>> ListarPorJogoAsync(int idJogo)
    {
        await using var conexao = await ObterConexaoAsync();
        const string sql = "SELECT co_jogo, co_genero FROM tb_jogo_genero WHERE co_jogo = @idJogo";
        await using var comando = CriarComando(sql, conexao);
        AdicionarParametro(comando, "@idJogo", idJogo);

        await using var leitor = await comando.ExecuteReaderAsync();
        var lista = new List<JogoGenero>();
        while (await leitor.ReadAsync())
        {
            lista.Add(new JogoGenero
            {
                IdJogo = leitor.GetInt32(leitor.GetOrdinal("co_jogo")),
                IdGenero = leitor.GetInt32(leitor.GetOrdinal("co_genero"))
            });
        }

        return lista;
    }

    public async Task InserirAsync(int idJogo, int idGenero)
    {
        await using var conexao = await ObterConexaoAsync();
        const string sql = "INSERT INTO tb_jogo_genero (co_jogo, co_genero) VALUES (@idJogo, @idGenero)";
        await using var comando = CriarComando(sql, conexao);
        AdicionarParametro(comando, "@idJogo", idJogo);
        AdicionarParametro(comando, "@idGenero", idGenero);

        await ExecutarGravacaoAsync(comando);
    }

    public async Task RemoverPorJogoAsync(int idJogo)
    {
        await using var conexao = await ObterConexaoAsync();
        const string sql = "DELETE FROM tb_jogo_genero WHERE co_jogo = @idJogo";
        await using var comando = CriarComando(sql, conexao);
        AdicionarParametro(comando, "@idJogo", idJogo);

        await ExecutarGravacaoAsync(comando);
    }
}