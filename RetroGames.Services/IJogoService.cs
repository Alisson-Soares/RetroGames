using System.Collections.Generic;
using System.Threading.Tasks;
using RetroGames.Model.Model;

namespace RetroGames.Services;

public record JogoDetalheResult(
    Jogo Jogo,
    Plataforma Plataforma,
    CondicaoJogo Condicao,
    List<Genero> Generos);

public record JogoCatalogoItem(
    Jogo Jogo,
    Plataforma Plataforma,
    CondicaoJogo Condicao,
    List<Genero> Generos);

public record JogoCatalogoResultado(
    List<JogoCatalogoItem> Itens,
    int Total,
    int Pagina,
    int TamanhoPagina);

public interface IJogoService
{
    Task<JogoCatalogoResultado> ListarCatalogoAsync(
        string? busca,
        int? idPlataforma,
        List<int>? idsGeneros,
        int pagina,
        int tamanhoPagina,
        bool incluirInativos = false);

    Task<JogoDetalheResult> BuscarDetalheAsync(int id);

    Task<int> InserirAsync(Jogo jogo, List<int> idsGeneros);

    Task AlterarAsync(Jogo jogo, List<int> idsGeneros);

    Task DesativarAsync(int id);
}