using System.Linq;
using System.Threading.Tasks;
using Microsoft.AspNetCore.Mvc;
using RetroGames.Repository;
using RetroGames.WebApi.ApiModels;

namespace RetroGames.WebApi.Controllers;

[ApiController]
[Route("api")]
public class DominiosController : ControllerBase
{
    private readonly IRepositorySet _repositorio;

    public DominiosController(IRepositorySet repositorio)
    {
        _repositorio = repositorio;
    }

    [HttpGet("plataformas")]
    public async Task<IActionResult> ListarPlataformas()
    {
        var plataformas = await _repositorio.Plataforma.ListarAsync();
        var resposta = plataformas.Select(p => new PlataformaResponse
        {
            Id = p.Id,
            Nome = p.Nome,
            Fabricante = p.Fabricante,
            AnoLancamento = p.AnoLancamento
        }).ToList();

        return Ok(resposta);
    }

    [HttpGet("generos")]
    public async Task<IActionResult> ListarGeneros()
    {
        var generos = await _repositorio.Genero.ListarAsync();
        var resposta = generos.Select(g => new GeneroResponse
        {
            Id = g.Id,
            Nome = g.Nome
        }).ToList();

        return Ok(resposta);
    }

    [HttpGet("condicoes-jogo")]
    public async Task<IActionResult> ListarCondicoesJogo()
    {
        var condicoes = await _repositorio.CondicaoJogo.ListarAsync();
        var resposta = condicoes.Select(c => new CondicaoJogoResponse
        {
            Id = c.Id,
            Descricao = c.Descricao
        }).ToList();

        return Ok(resposta);
    }
}