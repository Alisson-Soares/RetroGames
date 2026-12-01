using System.Collections.Generic;
using System.Threading.Tasks;
using RetroGames.Model.Model;

namespace RetroGames.Repository;

public class CondicaoJogoRepository : RepositoryBase, ICondicaoJogoRepository
{
    public CondicaoJogoRepository(RepositoryConfig config) : base(config) { }

    public async Task<List<CondicaoJogo>> ListarAsync()
    {
        await using var conexao = await ObterConexaoAsync();
        const string sql = "SELECT co_condicao_jogo, ds_condicao_jogo FROM tb_condicao_jogo ORDER BY co_condicao_jogo";
        await using var comando = CriarComando(sql, conexao);
        await using var leitor = await comando.ExecuteReaderAsync();

        var lista = new List<CondicaoJogo>();
        while (await leitor.ReadAsync())
        {
            lista.Add(new CondicaoJogo
            {
                Id = leitor.GetInt32(leitor.GetOrdinal("co_condicao_jogo")),
                Descricao = leitor.GetString(leitor.GetOrdinal("ds_condicao_jogo"))
            });
        }

        return lista;
    }
}