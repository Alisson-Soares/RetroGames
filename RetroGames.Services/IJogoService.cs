using System.Collections.Generic;
using System.Threading.Tasks;
using RetroGames.Model.Model;

namespace RetroGames.Services;

public interface IJogoService
{
    Task<JogoCatalogoResultado> ListarAsync(
        string? busca,
        int? idPlataforma,
        int? idGenero,
        int pagina,
        int tamanhoPagina);

    Task<JogoDetalheServiceModel> BuscarPorIdAsync(int id);

    Task<int> InserirAsync(Jogo jogo, List<int> idsGeneros);

    Task AlterarAsync(Jogo jogo, List<int> idsGeneros);

    Task DesativarAsync(int id);
}