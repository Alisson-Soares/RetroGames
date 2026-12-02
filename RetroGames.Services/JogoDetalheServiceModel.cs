using System.Collections.Generic;
using RetroGames.Model.Model;

namespace RetroGames.Services;

public sealed record JogoDetalheServiceModel(
    Jogo Jogo,
    string NomePlataforma,
    string DescricaoCondicao,
    List<Genero> Generos);

public sealed record JogoCatalogoItem(
    Jogo Jogo,
    Plataforma Plataforma,
    CondicaoJogo Condicao,
    List<Genero> Generos);

public sealed record JogoCatalogoResultado(
    List<JogoCatalogoItem> Itens,
    int Total,
    int Pagina,
    int TamanhoPagina);