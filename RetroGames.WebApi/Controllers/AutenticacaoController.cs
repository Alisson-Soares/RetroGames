using System.Collections.Generic;
using System.Security.Claims;
using System.Threading.Tasks;
using Microsoft.AspNetCore.Authentication;
using Microsoft.AspNetCore.Authentication.Cookies;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using RetroGames.Model.Constantes;
using RetroGames.Services;
using RetroGames.WebApi.ApiModels;
using RetroGames.WebApi.Extensions;

namespace RetroGames.WebApi.Controllers;

[ApiController]
[Route("api/[controller]")]
public class AutenticacaoController : ControllerBase
{
    private readonly IAutenticacaoService _autenticacaoService;

    public AutenticacaoController(IAutenticacaoService autenticacaoService)
    {
        _autenticacaoService = autenticacaoService;
    }

    [HttpPost("login")]
    [AllowAnonymous]
    public async Task<IActionResult> Login([FromBody] LoginRequestApiModel request)
    {
        var usuario = await _autenticacaoService.AutenticarAsync(request.Email, request.Senha);
        if (usuario == null)
        {
            return Unauthorized(new RetroGamesResponseApiModel<object?>
            {
                ResponseCode = ResponseCodes.CREDENCIAL_INVALIDA,
                ErrorMessage = "E-mail ou senha inválidos.",
                Data = null
            });
        }

        var nomePerfil = usuario.IdPerfil == PerfilIds.Administrador
            ? Perfis.Administrador
            : Perfis.Cliente;

        var claims = new List<Claim>
        {
            new(ClaimTypes.NameIdentifier, usuario.Id.ToString()),
            new(ClaimTypes.Name, usuario.Nome),
            new(ClaimTypes.Email, usuario.Email),
            new(ClaimTypes.Role, nomePerfil)
        };

        var identidade = new ClaimsIdentity(claims, CookieAuthenticationDefaults.AuthenticationScheme);
        var principal = new ClaimsPrincipal(identidade);

        await HttpContext.SignInAsync(
            CookieAuthenticationDefaults.AuthenticationScheme,
            principal,
            new AuthenticationProperties { IsPersistent = true });

        return Ok(new RetroGamesResponseApiModel<UsuarioLogadoResponseApiModel>
        {
            ResponseCode = ResponseCodes.SUCESSO,
            ErrorMessage = null,
            Data = new UsuarioLogadoResponseApiModel
            {
                Id = usuario.Id,
                Nome = usuario.Nome,
                Email = usuario.Email,
                Perfil = nomePerfil
            }
        });
    }

    [HttpPost("logout")]
    [Authorize]
    public async Task<IActionResult> Logout()
    {
        await HttpContext.SignOutAsync(CookieAuthenticationDefaults.AuthenticationScheme);
        return Ok(new RetroGamesResponseApiModel<object?>
        {
            ResponseCode = ResponseCodes.SUCESSO,
            ErrorMessage = null,
            Data = null
        });
    }

    [HttpGet("me")]
    [Authorize]
    public IActionResult Me()
    {
        var id = User.ObterUsuarioId();
        if (id == null)
        {
            return Unauthorized(new RetroGamesResponseApiModel<object?>
            {
                ResponseCode = ResponseCodes.NAO_AUTENTICADO,
                ErrorMessage = "Usuário não autenticado.",
                Data = null
            });
        }

        return Ok(new RetroGamesResponseApiModel<UsuarioLogadoResponseApiModel>
        {
            ResponseCode = ResponseCodes.SUCESSO,
            ErrorMessage = null,
            Data = new UsuarioLogadoResponseApiModel
            {
                Id = id.Value,
                Nome = User.ObterNome(),
                Email = User.ObterEmail(),
                Perfil = User.ObterPerfil()
            }
        });
    }

    [HttpPost("cadastrar")]
    [AllowAnonymous]
    public async Task<ActionResult<RetroGamesResponseApiModel<object>>> Cadastrar(
        [FromBody] CadastrarUsuarioRequestApiModel request)
    {
        var usuario = await _autenticacaoService.CadastrarClienteAsync(
            request.Nome,
            request.Email,
            request.Senha);

        // Se o seu controller usa ClaimsIdentity + HttpContext.SignInAsync para emitir o cookie retrogames.sessao,
        // chame o mesmo helper de login aqui passando `usuario`.

        return Ok(new RetroGamesResponseApiModel<object>
        {
            ResponseCode = ResponseCodes.SUCESSO,
            Data = new
            {
                id = usuario.Id,
                nome = usuario.Nome,
                email = usuario.Email,
                perfil = "Cliente"
            }
        });
    }
}