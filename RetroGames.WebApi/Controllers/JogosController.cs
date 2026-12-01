using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using RetroGames.Model.Model;
using RetroGames.Services;
using RetroGames.WebApi.ApiModels;

namespace RetroGames.WebApi.Controllers;

[ApiController]
[Route("api/jogos")]
public class JogosController : ControllerBase
{
    private readonly IJogoService _jogoService;

    public JogosController(IJogoService jogoService)
    {
        _jogoService = jogoService;
    }

    [HttpGet]
    public async Task<IActionResult> ListarCatalogo(
        [FromQuery] string? busca,
        [FromQuery] int? idPlataforma,
        [FromQuery] List<int>? idsGeneros,
        [FromQuery] int pagina = 1,
        [FromQuery] int tamanhoPagina = 10,
        [FromQuery] bool incluirInativos = false)
    {
        var resultado = await _jogoService.ListarCatalogoAsync(
            busca,
            idPlataforma,
            idsGeneros,
            pagina,
            tamanhoPagina,
            incluirInativos && User.IsInRole("Administrador"));

        var resposta = new CatalogoJogosResponse
        {
            Total = resultado.Total,
            Pagina = resultado.Pagina,
            TamanhoPagina = resultado.TamanhoPagina,
            Itens = resultado.Itens.Select(item => new JogoResponse
            {
                Id = item.Jogo.Id,
                Nome = item.Jogo.Nome,
                Descricao = item.Jogo.Descricao,
                AnoLancamento = item.Jogo.AnoLancamento,
                Preco = item.Jogo.Preco,
                Estoque = item.Jogo.Estoque,
                Ativo = item.Jogo.Ativo,
                DataCadastro = item.Jogo.DataCadastro,
                Plataforma = new PlataformaResponse
                {
                    Id = item.Plataforma.Id,
                    Nome = item.Plataforma.Nome,
                    Fabricante = item.Plataforma.Fabricante,
                    AnoLancamento = item.Plataforma.AnoLancamento
                },
                CondicaoJogo = new CondicaoJogoResponse
                {
                    Id = item.Condicao.Id,
                    Descricao = item.Condicao.Descricao
                },
                Generos = item.Generos.Select(g => new GeneroResponse
                {
                    Id = g.Id,
                    Nome = g.Nome
                }).ToList()
            }).ToList()
        };

        return Ok(resposta);
    }

    [HttpGet("{id:int}")]
    public async Task<IActionResult> BuscarDetalhe(int id)
    {
        try
        {
            var detalhe = await _jogoService.BuscarDetalheAsync(id);
            return Ok(new JogoResponse
            {
                Id = detalhe.Jogo.Id,
                Nome = detalhe.Jogo.Nome,
                Descricao = detalhe.Jogo.Descricao,
                AnoLancamento = detalhe.Jogo.AnoLancamento,
                Preco = detalhe.Jogo.Preco,
                Estoque = detalhe.Jogo.Estoque,
                Ativo = detalhe.Jogo.Ativo,
                DataCadastro = detalhe.Jogo.DataCadastro,
                Plataforma = new PlataformaResponse
                {
                    Id = detalhe.Plataforma.Id,
                    Nome = detalhe.Plataforma.Nome,
                    Fabricante = detalhe.Plataforma.Fabricante,
                    AnoLancamento = detalhe.Plataforma.AnoLancamento
                },
                CondicaoJogo = new CondicaoJogoResponse
                {
                    Id = detalhe.Condicao.Id,
                    Descricao = detalhe.Condicao.Descricao
                },
                Generos = detalhe.Generos.Select(g => new GeneroResponse
                {
                    Id = g.Id,
                    Nome = g.Nome
                }).ToList()
            });
        }
        catch (BusinessRuleException ex)
        {
            return NotFound(new ApiErrorResponse { Codigo = ex.CodigoErro, Mensagem = ex.Message });
        }
    }

    [HttpPost]
    [Authorize(Roles = "Administrador")]
    public async Task<IActionResult> Inserir([FromBody] JogoRequest request)
    {
        try
        {
            var jogo = new Jogo
            {
                Nome = request.Nome,
                Descricao = request.Descricao,
                AnoLancamento = request.AnoLancamento,
                Preco = request.Preco,
                Estoque = request.Estoque,
                IdPlataforma = request.IdPlataforma,
                IdCondicaoJogo = request.IdCondicaoJogo
            };

            var id = await _jogoService.InserirAsync(jogo, request.IdsGeneros);
            return CreatedAtAction(nameof(BuscarDetalhe), new { id }, new { id });
        }
        catch (BusinessRuleException ex)
        {
            return BadRequest(new ApiErrorResponse { Codigo = ex.CodigoErro, Mensagem = ex.Message });
        }
    }

    [HttpPut("{id:int}")]
    [Authorize(Roles = "Administrador")]
    public async Task<IActionResult> Alterar(int id, [FromBody] JogoRequest request)
    {
        try
        {
            var jogo = new Jogo
            {
                Id = id,
                Nome = request.Nome,
                Descricao = request.Descricao,
                AnoLancamento = request.AnoLancamento,
                Preco = request.Preco,
                Estoque = request.Estoque,
                IdPlataforma = request.IdPlataforma,
                IdCondicaoJogo = request.IdCondicaoJogo
            };

            await _jogoService.AlterarAsync(jogo, request.IdsGeneros);
            return NoContent();
        }
        catch (BusinessRuleException ex)
        {
            return BadRequest(new ApiErrorResponse { Codigo = ex.CodigoErro, Mensagem = ex.Message });
        }
    }

    [HttpDelete("{id:int}")]
    [Authorize(Roles = "Administrador")]
    public async Task<IActionResult> Desativar(int id)
    {
        try
        {
            await _jogoService.DesativarAsync(id);
            return NoContent();
        }
        catch (BusinessRuleException ex)
        {
            return BadRequest(new ApiErrorResponse { Codigo = ex.CodigoErro, Mensagem = ex.Message });
        }
    }
}