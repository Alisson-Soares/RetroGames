using System.Threading.Tasks;
using MySqlConnector;
using RetroGames.Model.Model;

namespace RetroGames.Repository;

public class UsuarioRepository : IUsuarioRepository
{
    private readonly string _connectionString;

    public UsuarioRepository(RepositoryConfig config)
    {
        _connectionString = config.ConnectionString;
    }

    public async Task<Usuario?> BuscarPorEmailAsync(string email)
    {
        const string sql = @"
            SELECT co_seq_usuario, no_usuario, ds_email, ds_senha_hash, st_ativo, co_perfil
            FROM tb_usuario
            WHERE LOWER(ds_email) = LOWER(@email)
            LIMIT 1;";

        await using var conn = new MySqlConnection(_connectionString);
        await conn.OpenAsync();
        await using var cmd = new MySqlCommand(sql, conn);
        cmd.Parameters.AddWithValue("@email", email.Trim());

        await using var reader = await cmd.ExecuteReaderAsync();
        if (!await reader.ReadAsync())
            return null;

        return MapearUsuario(reader);
    }

    public async Task<Usuario?> BuscarPorIdAsync(int id)
    {
        const string sql = @"
            SELECT co_seq_usuario, no_usuario, ds_email, ds_senha_hash, st_ativo, co_perfil
            FROM tb_usuario
            WHERE co_seq_usuario = @id
            LIMIT 1;";

        await using var conn = new MySqlConnection(_connectionString);
        await conn.OpenAsync();
        await using var cmd = new MySqlCommand(sql, conn);
        cmd.Parameters.AddWithValue("@id", id);

        await using var reader = await cmd.ExecuteReaderAsync();
        if (!await reader.ReadAsync())
            return null;

        return MapearUsuario(reader);
    }

    public async Task<bool> ExisteAdministradorAsync()
    {
        const string sql = @"
            SELECT EXISTS(
                SELECT 1
                FROM tb_usuario u
                JOIN tb_perfil p ON u.co_perfil = p.co_perfil
                WHERE p.ds_perfil = 'Administrador'
            );";

        await using var conn = new MySqlConnection(_connectionString);
        await conn.OpenAsync();
        await using var cmd = new MySqlCommand(sql, conn);

        var resultado = await cmd.ExecuteScalarAsync();
        return System.Convert.ToBoolean(resultado);
    }

    public async Task<int> InserirAsync(Usuario usuario)
    {
        const string sql = @"
            INSERT INTO tb_usuario (no_usuario, ds_email, ds_senha_hash, st_ativo, co_perfil)
            VALUES (@nome, @email, @senhaHash, @ativo, @coPerfil);
            SELECT LAST_INSERT_ID();";

        await using var conn = new MySqlConnection(_connectionString);
        await conn.OpenAsync();
        await using var cmd = new MySqlCommand(sql, conn);
        cmd.Parameters.AddWithValue("@nome", usuario.Nome);
        cmd.Parameters.AddWithValue("@email", usuario.Email);
        cmd.Parameters.AddWithValue("@senhaHash", usuario.SenhaHash);
        cmd.Parameters.AddWithValue("@ativo", usuario.Ativo);
        cmd.Parameters.AddWithValue("@coPerfil", usuario.IdPerfil);

        var id = await cmd.ExecuteScalarAsync();
        return System.Convert.ToInt32(id);
    }

    private static Usuario MapearUsuario(MySqlDataReader reader)
    {
        return new Usuario
        {
            Id = reader.GetInt32("co_seq_usuario"),
            Nome = reader.GetString("no_usuario"),
            Email = reader.GetString("ds_email"),
            SenhaHash = reader.GetString("ds_senha_hash"),
            Ativo = reader.GetBoolean("st_ativo"),
            IdPerfil = reader.GetInt32("co_perfil")
        };
    }
}