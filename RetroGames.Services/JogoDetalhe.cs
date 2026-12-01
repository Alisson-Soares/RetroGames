using System.Collections.Generic;
using RetroGames.Model.Model;

namespace RetroGames.Services;

public class JogoDetalhe
{
    public Jogo Jogo { get; set; } = new();
    public Plataforma Plataforma { get; set; } = new();
    public CondicaoJogo CondicaoJogo { get; set; } = new();
    public List<Genero> Generos { get; set; } = new();
}