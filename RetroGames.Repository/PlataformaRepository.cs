using System;
using System.Collections.Generic;
using System.Data.Common;
using System.Threading.Tasks;
using MySqlConnector;
using RetroGames.Model.Model;

namespace RetroGames.Repository;

public class PlataformaRepository : RepositoryBase, IPlataformaRepository
{
    public PlataformaRepository(RepositoryConfig config) : base(config) { }

    public async Task<List<Plataforma>> ListarAsync()
    {
        await using var conexao = await ObterConexaoAsync();
        const string sql = "SELECT co_seq_plataforma, no_plataforma, no_fabricante, nu_ano_lancamento FROM tb_plataforma ORDER BY no_plataforma";
        await using var comando = CriarComando(sql, conexao);
        await using var leitor = await comando.ExecuteReaderAsync();

        var lista = new List<Plataforma>();
        while (await leitor.ReadAsync())
        {
            lista.Add(Mapear(leitor));
        }

        return lista;
    }

    public async Task<Plataforma?> BuscarPorIdAsync(int id)
    {
        await using var conexao = await ObterConexaoAsync();
        const string sql = "SELECT co_seq_plataforma, no_plataforma, no_fabricante, nu_ano_lancamento FROM tb_plataforma WHERE co_seq_plataforma = @id";
        await using var comando = CriarComando(sql, conexao);
        AdicionarParametro(comando, "@id", id);

        await using var leitor = await comando.ExecuteReaderAsync();
        if (await leitor.ReadAsync())
        {
            return Mapear(leitor);
        }

        return null;
    }

    public async Task<bool> ExisteComNomeAsync(string nome, int? idIgnorado = null)
    {
        await using var conexao = await ObterConexaoAsync();
        var sql = "SELECT 1 FROM tb_plataforma WHERE no_plataforma = @nome";
        if (idIgnorado.HasValue)
        {
            sql += " AND co_seq_plataforma <> @id";
        }

        await using var comando = CriarComando(sql, conexao);
        AdicionarParametro(comando, "@nome", nome);
        if (idIgnorado.HasValue)
        {
            AdicionarParametro(comando, "@id", idIgnorado.Value);
        }

        var resultado = await comando.ExecuteScalarAsync();
        return resultado != null;
    }

    public async Task<bool> PossuiJogosAsync(int idPlataforma)
    {
        await using var conexao = await ObterConexaoAsync();
        const string sql = "SELECT 1 FROM tb_jogo WHERE co_plataforma = @id LIMIT 1";
        await using var comando = CriarComando(sql, conexao);
        AdicionarParametro(comando, "@id", idPlataforma);

        var resultado = await comando.ExecuteScalarAsync();
        return resultado != null;
    }

    public async Task<int> InserirAsync(Plataforma plataforma)
    {
        await using var conexao = await ObterConexaoAsync();
        const string sql = @"
            INSERT INTO tb_plataforma (no_plataforma, no_fabricante, nu_ano_lancamento)
            VALUES (@nome, @fabricante, @ano);
            SELECT LAST_INSERT_ID();";

        await using var comando = CriarComando(sql, conexao);
        AdicionarParametro(comando, "@nome", plataforma.Nome);
        AdicionarParametro(comando, "@fabricante", plataforma.Fabricante);
        AdicionarParametro(comando, "@ano", plataforma.AnoLancamento);

        try
        {
            var resultado = await comando.ExecuteScalarAsync();
            return Convert.ToInt32(resultado);
        }
        catch (MySqlException ex) when (ex.Number == 1062)
        {
            throw new RegistroDuplicadoException();
        }
    }

    public async Task AlterarAsync(Plataforma plataforma)
    {
        await using var conexao = await ObterConexaoAsync();
        const string sql = @"
            UPDATE tb_plataforma
            SET no_plataforma = @nome, no_fabricante = @fabricante, nu_ano_lancamento = @ano
            WHERE co_seq_plataforma = @id";

        await using var comando = CriarComando(sql, conexao);
        AdicionarParametro(comando, "@id", plataforma.Id);
        AdicionarParametro(comando, "@nome", plataforma.Nome);
        AdicionarParametro(comando, "@fabricante", plataforma.Fabricante);
        AdicionarParametro(comando, "@ano", plataforma.AnoLancamento);

        await ExecutarGravacaoAsync(comando);
    }

    public async Task ExcluirAsync(int id)
    {
        await using var conexao = await ObterConexaoAsync();
        const string sql = "DELETE FROM tb_plataforma WHERE co_seq_plataforma = @id";
        await using var comando = CriarComando(sql, conexao);
        AdicionarParametro(comando, "@id", id);

        await ExecutarGravacaoAsync(comando);
    }

    private static Plataforma Mapear(DbDataReader leitor)
    {
        return new Plataforma
        {
            Id = leitor.GetInt32(leitor.GetOrdinal("co_seq_plataforma")),
            Nome = leitor.GetString(leitor.GetOrdinal("no_plataforma")),
            Fabricante = leitor.GetString(leitor.GetOrdinal("no_fabricante")),
            AnoLancamento = leitor.GetInt32(leitor.GetOrdinal("nu_ano_lancamento"))
        };
    }
}