using System;
using System.Collections.Generic;
using System.Data.Common;
using System.Text;
using System.Threading.Tasks;
using RetroGames.Model.Model;

namespace RetroGames.Repository;

public class JogoRepository : RepositoryBase, IJogoRepository
{
    public JogoRepository(RepositoryConfig config) : base(config) { }

    public async Task<(List<Jogo> Jogos, int Total)> ListarAsync(
        string? busca,
        int? idPlataforma,
        List<int>? idsGeneros,
        int pagina,
        int tamanhoPagina,
        bool incluirInativos)
    {
        await using var conexao = await ObterConexaoAsync();

        var sqlWhere = new StringBuilder(" WHERE 1=1");
        var comando = CriarComando("", conexao);

        if (!incluirInativos)
        {
            sqlWhere.Append(" AND st_ativo = TRUE");
        }

        if (!string.IsNullOrWhiteSpace(busca))
        {
            sqlWhere.Append(" AND no_jogo LIKE @busca");
            AdicionarParametro(comando, "@busca", $"%{busca.Trim()}%");
        }

        if (idPlataforma.HasValue)
        {
            sqlWhere.Append(" AND co_plataforma = @idPlataforma");
            AdicionarParametro(comando, "@idPlataforma", idPlataforma.Value);
        }

        if (idsGeneros != null)
        {
            if (idsGeneros.Count == 0)
            {
                sqlWhere.Append(" AND 1 = 0");
            }
            else
            {
                var parametros = new List<string>();
                for (var i = 0; i < idsGeneros.Count; i++)
                {
                    var nomeParam = $"@jogoId{i}";
                    parametros.Add(nomeParam);
                    AdicionarParametro(comando, nomeParam, idsGeneros[i]);
                }

                sqlWhere.Append($" AND co_seq_jogo IN ({string.Join(", ", parametros)})");
            }
        }

        comando.CommandText = "SELECT COUNT(*) FROM tb_jogo" + sqlWhere;
        var totalObj = await comando.ExecuteScalarAsync();
        var total = totalObj != null ? Convert.ToInt32(totalObj) : 0;

        var offset = (pagina - 1) * tamanhoPagina;
        comando.CommandText =
            "SELECT co_seq_jogo, no_jogo, ds_jogo, nu_ano_lancamento, vl_preco, qt_estoque, st_ativo, dt_cadastro, co_plataforma, co_condicao_jogo " +
            "FROM tb_jogo" + sqlWhere +
            " ORDER BY no_jogo LIMIT @tamanho OFFSET @offset";

        AdicionarParametro(comando, "@tamanho", tamanhoPagina);
        AdicionarParametro(comando, "@offset", offset);

        await using var leitor = await comando.ExecuteReaderAsync();
        var lista = new List<Jogo>();
        while (await leitor.ReadAsync())
        {
            lista.Add(Mapear(leitor));
        }

        return (lista, total);
    }

    public async Task<Jogo?> BuscarPorIdAsync(int id)
    {
        await using var conexao = await ObterConexaoAsync();
        const string sql =
            "SELECT co_seq_jogo, no_jogo, ds_jogo, nu_ano_lancamento, vl_preco, qt_estoque, st_ativo, dt_cadastro, co_plataforma, co_condicao_jogo " +
            "FROM tb_jogo WHERE co_seq_jogo = @id";

        await using var comando = CriarComando(sql, conexao);
        AdicionarParametro(comando, "@id", id);

        await using var leitor = await comando.ExecuteReaderAsync();
        if (await leitor.ReadAsync())
        {
            return Mapear(leitor);
        }

        return null;
    }

    public async Task<int> InserirAsync(Jogo jogo)
    {
        await using var conexao = await ObterConexaoAsync();
        const string sql = @"
            INSERT INTO tb_jogo (no_jogo, ds_jogo, nu_ano_lancamento, vl_preco, qt_estoque, st_ativo, dt_cadastro, co_plataforma, co_condicao_jogo)
            VALUES (@nome, @descricao, @ano, @preco, @estoque, @ativo, @dataCadastro, @idPlataforma, @idCondicao);
            SELECT LAST_INSERT_ID();";

        await using var comando = CriarComando(sql, conexao);
        PreencherParametros(comando, jogo);

        var resultado = await comando.ExecuteScalarAsync();
        return Convert.ToInt32(resultado);
    }

    public async Task AlterarAsync(Jogo jogo)
    {
        await using var conexao = await ObterConexaoAsync();
        const string sql = @"
            UPDATE tb_jogo
            SET no_jogo = @nome,
                ds_jogo = @descricao,
                nu_ano_lancamento = @ano,
                vl_preco = @preco,
                qt_estoque = @estoque,
                co_plataforma = @idPlataforma,
                co_condicao_jogo = @idCondicao
            WHERE co_seq_jogo = @id";

        await using var comando = CriarComando(sql, conexao);
        AdicionarParametro(comando, "@id", jogo.Id);
        PreencherParametros(comando, jogo);

        await ExecutarGravacaoAsync(comando);
    }

    public async Task DesativarAsync(int id)
    {
        await using var conexao = await ObterConexaoAsync();
        const string sql = "UPDATE tb_jogo SET st_ativo = FALSE WHERE co_seq_jogo = @id";
        await using var comando = CriarComando(sql, conexao);
        AdicionarParametro(comando, "@id", id);

        await ExecutarGravacaoAsync(comando);
    }

    private void PreencherParametros(DbCommand comando, Jogo jogo)
    {
        AdicionarParametro(comando, "@nome", jogo.Nome);
        AdicionarParametro(comando, "@descricao", jogo.Descricao);
        AdicionarParametro(comando, "@ano", jogo.AnoLancamento);
        AdicionarParametro(comando, "@preco", jogo.Preco);
        AdicionarParametro(comando, "@estoque", jogo.Estoque);
        AdicionarParametro(comando, "@ativo", jogo.Ativo);
        AdicionarParametro(comando, "@dataCadastro", jogo.DataCadastro);
        AdicionarParametro(comando, "@idPlataforma", jogo.IdPlataforma);
        AdicionarParametro(comando, "@idCondicao", jogo.IdCondicaoJogo);
    }

    private static Jogo Mapear(DbDataReader leitor)
    {
        return new Jogo
        {
            Id = leitor.GetInt32(leitor.GetOrdinal("co_seq_jogo")),
            Nome = leitor.GetString(leitor.GetOrdinal("no_jogo")),
            Descricao = leitor.IsDBNull(leitor.GetOrdinal("ds_jogo")) ? null : leitor.GetString(leitor.GetOrdinal("ds_jogo")),
            AnoLancamento = leitor.GetInt32(leitor.GetOrdinal("nu_ano_lancamento")),
            Preco = leitor.GetDecimal(leitor.GetOrdinal("vl_preco")),
            Estoque = leitor.GetInt32(leitor.GetOrdinal("qt_estoque")),
            Ativo = leitor.GetBoolean(leitor.GetOrdinal("st_ativo")),
            DataCadastro = leitor.GetDateTime(leitor.GetOrdinal("dt_cadastro")),
            IdPlataforma = leitor.GetInt32(leitor.GetOrdinal("co_plataforma")),
            IdCondicaoJogo = leitor.GetInt32(leitor.GetOrdinal("co_condicao_jogo"))
        };
    }
}