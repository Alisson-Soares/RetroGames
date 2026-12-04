using System;
using System.Linq;
using System.Threading.Tasks;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using RetroGames.Services;
using RetroGames.WebApi.ApiModels;

namespace RetroGames.WebApi.Controllers;

[ApiController]
[Route("api/[controller]")]
public class JogoController : ControllerBase
{
    private readonly IJogoService _jogoService;

    public JogoController(IJogoService jogoService)
    {
        _jogoService = jogoService;
    }

    [HttpGet]
    public async Task<ActionResult<RetroGamesResponseApiModel<PaginaResponseApiModel<ListarJogoResponseApiModel>>>> Listar(
        [FromQuery] ListarJogoRequestApiModel request)
    {
        var pagina = request.Pagina < 1 ? 1 : request.Pagina;
        var tamanhoPagina = request.TamanhoPagina < 1 ? 12 : request.TamanhoPagina;
        var podeVerInativos = User.IsInRole("Administrador") && request.IncluirInativos;

        var resultado = await _jogoService.ListarAsync(
            request.Busca,
            request.IdPlataforma,
            request.IdsGeneros,
            pagina,
            tamanhoPagina,
            incluirInativos: podeVerInativos);

        var totalPaginas = resultado.Total == 0
            ? 0
            : (int)Math.Ceiling((double)resultado.Total / tamanhoPagina);

        var paginaResponse = new PaginaResponseApiModel<ListarJogoResponseApiModel>
        {
            Itens = resultado.Itens.Select(item => item.ParaListarResponse()).ToList(),
            Pagina = pagina,
            TamanhoPagina = tamanhoPagina,
            TotalItens = resultado.Total,
            TotalPaginas = totalPaginas
        };

        return Ok(new RetroGamesResponseApiModel<PaginaResponseApiModel<ListarJogoResponseApiModel>>
        {
            ResponseCode = ResponseCodes.SUCESSO,
            Data = paginaResponse
        });
    }

    [HttpGet("{id:int}")]
    public async Task<ActionResult<RetroGamesResponseApiModel<ListarPorIdJogoResponseApiModel>>> ListarPorId(int id)
    {
        var podeVerInativos = User.IsInRole("Administrador");
        var detalhe = await _jogoService.BuscarPorIdAsync(id, incluirInativos: podeVerInativos);

        return Ok(new RetroGamesResponseApiModel<ListarPorIdJogoResponseApiModel>
        {
            ResponseCode = ResponseCodes.SUCESSO,
            Data = detalhe.ParaDetalheResponse()
        });
    }

    [HttpPost]
    [Authorize(Roles = "Administrador")]
    public async Task<ActionResult<RetroGamesResponseApiModel<int>>> Inserir([FromBody] InserirJogoRequestApiModel request)
    {
        var jogo = JogoMapper.ParaModel(request);
        var id = await _jogoService.InserirAsync(jogo, request.IdsGeneros);

        return CreatedAtAction(
            nameof(ListarPorId),
            new { id },
            new RetroGamesResponseApiModel<int>
            {
                ResponseCode = ResponseCodes.SUCESSO,
                Data = id
            });
    }

    [HttpPut("{id:int}")]
    [Authorize(Roles = "Administrador")]
    public async Task<ActionResult<RetroGamesResponseApiModel<object?>>> Alterar(
        int id,
        [FromBody] AlterarJogoRequestApiModel request)
    {
        var jogo = JogoMapper.ParaModel(request, id);
        await _jogoService.AlterarAsync(jogo, request.IdsGeneros);

        return Ok(new RetroGamesResponseApiModel<object?>
        {
            ResponseCode = ResponseCodes.SUCESSO,
            Data = null
        });
    }

    [HttpDelete("{id:int}")]
    [Authorize(Roles = "Administrador")]
    public async Task<ActionResult<RetroGamesResponseApiModel<object?>>> Desativar(int id)
    {
        await _jogoService.DesativarAsync(id);

        return Ok(new RetroGamesResponseApiModel<object?>
        {
            ResponseCode = ResponseCodes.SUCESSO,
            Data = null
        });
    }
}