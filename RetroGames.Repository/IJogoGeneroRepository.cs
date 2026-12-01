using System.Collections.Generic;
using System.Threading.Tasks;
using RetroGames.Model.Model;

namespace RetroGames.Repository;

public interface IJogoGeneroRepository
{
    Task<List<JogoGenero>> ListarTodosAsync();
    Task<List<JogoGenero>> ListarPorJogoAsync(int idJogo);
    Task InserirAsync(int idJogo, int idGenero);
    Task RemoverPorJogoAsync(int idJogo);
}