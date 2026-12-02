using System.Collections.Generic;
using RetroGames.Model.Model;

namespace RetroGames.Services;

public sealed record JogoDetalheServiceModel(
    Jogo Jogo,
    string NomePlataforma,
    string DescricaoCondicao,
    List<Genero> Generos);