using System.Collections.Generic;
using System.Threading.Tasks;
using RetroGames.Model.Model;

namespace RetroGames.Repository;

public interface IPlataformaRepository
{
    Task<List<Plataforma>> ListarAsync();
    Task<Plataforma?> BuscarPorIdAsync(int id);
    Task<bool> ExisteComNomeAsync(string nome, int? idIgnorado = null);
    Task<bool> PossuiJogosAsync(int idPlataforma);
    Task<int> InserirAsync(Plataforma plataforma);
    Task<void> AlterarAsync(Plataforma plataforma);
    Task<void> ExcluirAsync(int id);
}