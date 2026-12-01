using System.Collections.Generic;
using System.Threading.Tasks;
using RetroGames.Model.Model;

namespace RetroGames.Services;

public interface IJogoService
{
    Task<(List<JogoDetalhe> Jogos, int Total)> ListarAsync(
        string? busca,
        int? idPlataforma,
        List<int>? idsGeneros,
        int pagina,
        int tamanhoPagina,
        bool incluirInativos);

    Task<JogoDetalhe> BuscarPorIdAsync(int id);
    Task<int> InserirAsync(Jogo jogo, List<int> idsGeneros);
    Task AlterarAsync(Jogo jogo, List<int> idsGeneros);
    Task DesativarAsync(int id);
}