using System;
using System.Collections.Generic;
using System.Data.Common;
using System.Threading.Tasks;
using RetroGames.Model.Model;

namespace RetroGames.Repository;

public class PedidoRepository : RepositoryBase, IPedidoRepository
{
    public PedidoRepository(RepositoryConfig config) : base(config) { }

    public async Task<int> InserirPedidoAsync(
        Pedido pedido,
        DbConnection? conexaoExistente = null,
        DbTransaction? transacao = null)
    {
        var conexao = conexaoExistente ?? await ObterConexaoAsync();
        try
        {
            const string sql = @"
                INSERT INTO tb_pedido (co_usuario, co_situacao_pedido, dt_pedido, vl_total)
                VALUES (@idUsuario, @idSituacao, @dataPedido, @valorTotal);
                SELECT LAST_INSERT_ID();";

            await using var comando = CriarComando(sql, conexao);
            if (transacao != null)
                comando.Transaction = transacao;

            AdicionarParametro(comando, "@idUsuario", pedido.IdUsuario);
            AdicionarParametro(comando, "@idSituacao", pedido.IdSituacaoPedido);
            AdicionarParametro(comando, "@dataPedido", pedido.DataPedido);
            AdicionarParametro(comando, "@valorTotal", pedido.ValorTotal);

            var id = await comando.ExecuteScalarAsync();
            var novoId = Convert.ToInt32(id);
            pedido.Id = novoId;
            return novoId;
        }
        finally
        {
            if (conexaoExistente == null)
                await conexao.DisposeAsync();
        }
    }

    public async Task<int> InserirItemPedidoAsync(
        ItemPedido item,
        DbConnection? conexaoExistente = null,
        DbTransaction? transacao = null)
    {
        var conexao = conexaoExistente ?? await ObterConexaoAsync();
        try
        {
            const string sql = @"
                INSERT INTO tb_item_pedido (co_pedido, co_jogo, qt_quantidade, vl_unitario)
                VALUES (@idPedido, @idJogo, @quantidade, @valorUnitario);
                SELECT LAST_INSERT_ID();";

            await using var comando = CriarComando(sql, conexao);
            if (transacao != null)
                comando.Transaction = transacao;

            AdicionarParametro(comando, "@idPedido", item.IdPedido);
            AdicionarParametro(comando, "@idJogo", item.IdJogo);
            AdicionarParametro(comando, "@quantidade", item.Quantidade);
            AdicionarParametro(comando, "@valorUnitario", item.ValorUnitario);

            var id = await comando.ExecuteScalarAsync();
            var novoId = Convert.ToInt32(id);
            item.Id = novoId;
            return novoId;
        }
        finally
        {
            if (conexaoExistente == null)
                await conexao.DisposeAsync();
        }
    }

    public async Task<List<Pedido>> ListarPorUsuarioAsync(int idUsuario)
    {
        await using var conexao = await ObterConexaoAsync();
        const string sql = @"
            SELECT p.co_seq_pedido, p.co_usuario, p.co_situacao_pedido, s.ds_situacao_pedido,
                   p.dt_pedido, p.vl_total
            FROM tb_pedido p
            JOIN tb_situacao_pedido s ON p.co_situacao_pedido = s.co_situacao_pedido
            WHERE p.co_usuario = @idUsuario
            ORDER BY p.dt_pedido DESC, p.co_seq_pedido DESC;";

        await using var comando = CriarComando(sql, conexao);
        AdicionarParametro(comando, "@idUsuario", idUsuario);

        var lista = new List<Pedido>();
        await using var leitor = await comando.ExecuteReaderAsync();
        while (await leitor.ReadAsync())
        {
            lista.Add(MapearCabecalho(leitor));
        }

        return lista;
    }

    public async Task<List<Pedido>> ListarTodosAsync()
    {
        await using var conexao = await ObterConexaoAsync();
        const string sql = @"
            SELECT p.co_seq_pedido, p.co_usuario, p.co_situacao_pedido, s.ds_situacao_pedido,
                   p.dt_pedido, p.vl_total, u.no_usuario, u.ds_email
            FROM tb_pedido p
            JOIN tb_situacao_pedido s ON p.co_situacao_pedido = s.co_situacao_pedido
            JOIN tb_usuario u ON p.co_usuario = u.co_seq_usuario
            ORDER BY p.dt_pedido DESC, p.co_seq_pedido DESC;";

        await using var comando = CriarComando(sql, conexao);
        var lista = new List<Pedido>();
        await using var leitor = await comando.ExecuteReaderAsync();
        while (await leitor.ReadAsync())
        {
            var pedido = MapearCabecalho(leitor);
            pedido.NomeUsuario = leitor.GetString(leitor.GetOrdinal("no_usuario"));
            pedido.EmailUsuario = leitor.GetString(leitor.GetOrdinal("ds_email"));
            lista.Add(pedido);
        }

        return lista;
    }

    public async Task<Pedido?> BuscarPorIdComItensAsync(int idPedido)
    {
        await using var conexao = await ObterConexaoAsync();
        const string sqlPedido = @"
            SELECT p.co_seq_pedido, p.co_usuario, p.co_situacao_pedido, s.ds_situacao_pedido,
                   p.dt_pedido, p.vl_total, u.no_usuario, u.ds_email
            FROM tb_pedido p
            JOIN tb_situacao_pedido s ON p.co_situacao_pedido = s.co_situacao_pedido
            JOIN tb_usuario u ON p.co_usuario = u.co_seq_usuario
            WHERE p.co_seq_pedido = @idPedido
            LIMIT 1;";

        await using var cmdPedido = CriarComando(sqlPedido, conexao);
        AdicionarParametro(cmdPedido, "@idPedido", idPedido);

        Pedido? pedido = null;
        await using (var leitor = await cmdPedido.ExecuteReaderAsync())
        {
            if (await leitor.ReadAsync())
            {
                pedido = MapearCabecalho(leitor);
                pedido.NomeUsuario = leitor.GetString(leitor.GetOrdinal("no_usuario"));
                pedido.EmailUsuario = leitor.GetString(leitor.GetOrdinal("ds_email"));
            }
        }

        if (pedido == null)
            return null;

        const string sqlItens = @"
            SELECT i.co_seq_item_pedido, i.co_pedido, i.co_jogo, i.qt_quantidade,
                   i.vl_unitario, j.no_jogo
            FROM tb_item_pedido i
            JOIN tb_jogo j ON i.co_jogo = j.co_seq_jogo
            WHERE i.co_pedido = @idPedido
            ORDER BY i.co_seq_item_pedido;";

        await using var cmdItens = CriarComando(sqlItens, conexao);
        AdicionarParametro(cmdItens, "@idPedido", idPedido);

        await using var leitorItens = await cmdItens.ExecuteReaderAsync();
        while (await leitorItens.ReadAsync())
        {
            pedido.Itens.Add(new ItemPedido
            {
                Id = leitorItens.GetInt32(leitorItens.GetOrdinal("co_seq_item_pedido")),
                IdPedido = leitorItens.GetInt32(leitorItens.GetOrdinal("co_pedido")),
                IdJogo = leitorItens.GetInt32(leitorItens.GetOrdinal("co_jogo")),
                Quantidade = leitorItens.GetInt32(leitorItens.GetOrdinal("qt_quantidade")),
                ValorUnitario = leitorItens.GetDecimal(leitorItens.GetOrdinal("vl_unitario")),
                NomeJogo = leitorItens.GetString(leitorItens.GetOrdinal("no_jogo"))
            });
        }

        return pedido;
    }

    public async Task AtualizarSituacaoAsync(int idPedido, int idSituacaoPedido)
    {
        await using var conexao = await ObterConexaoAsync();
        const string sql = @"
            UPDATE tb_pedido
            SET co_situacao_pedido = @idSituacao
            WHERE co_seq_pedido = @idPedido;";

        await using var comando = CriarComando(sql, conexao);
        AdicionarParametro(comando, "@idSituacao", idSituacaoPedido);
        AdicionarParametro(comando, "@idPedido", idPedido);

        await ExecutarGravacaoAsync(comando);
    }

    public async Task<List<SituacaoPedido>> ListarSituacoesAsync()
    {
        await using var conexao = await ObterConexaoAsync();
        const string sql = @"
            SELECT co_situacao_pedido, ds_situacao_pedido
            FROM tb_situacao_pedido
            ORDER BY co_situacao_pedido;";

        await using var comando = CriarComando(sql, conexao);
        var lista = new List<SituacaoPedido>();
        await using var leitor = await comando.ExecuteReaderAsync();
        while (await leitor.ReadAsync())
        {
            lista.Add(new SituacaoPedido
            {
                Id = leitor.GetInt32(leitor.GetOrdinal("co_situacao_pedido")),
                Descricao = leitor.GetString(leitor.GetOrdinal("ds_situacao_pedido"))
            });
        }

        return lista;
    }

    private static Pedido MapearCabecalho(DbDataReader leitor)
    {
        return new Pedido
        {
            Id = leitor.GetInt32(leitor.GetOrdinal("co_seq_pedido")),
            IdUsuario = leitor.GetInt32(leitor.GetOrdinal("co_usuario")),
            IdSituacaoPedido = leitor.GetInt32(leitor.GetOrdinal("co_situacao_pedido")),
            DescricaoSituacao = leitor.GetString(leitor.GetOrdinal("ds_situacao_pedido")),
            DataPedido = leitor.GetDateTime(leitor.GetOrdinal("dt_pedido")),
            ValorTotal = leitor.GetDecimal(leitor.GetOrdinal("vl_total"))
        };
    }
}