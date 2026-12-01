using System;
using System.Collections.Generic;
using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.Extensions.Configuration;
using Microsoft.IdentityModel.Tokens;
using RetroGames.WebApi.ApiModels;

namespace RetroGames.WebApi.Controllers;

[ApiController]
[Route("api/auth")]
public class AuthController : ControllerBase
{
    private readonly IConfiguration _configuration;

    public AuthController(IConfiguration configuration)
    {
        _configuration = configuration;
    }

    [HttpPost("login")]
    [AllowAnonymous]
    public IActionResult Login([FromBody] LoginRequest request)
    {
        if (string.IsNullOrWhiteSpace(request.Email) || string.IsNullOrWhiteSpace(request.Senha))
        {
            return BadRequest(new ApiErrorResponse
            {
                Codigo = "CREDENCIAIS_OBRIGATORIAS",
                Mensagem = "E-mail e senha são obrigatórios."
            });
        }

        // Credenciais iniciais de desenvolvimento para perfil Administrador
        // (pode ser substituído por consulta a tb_usuario quando o serviço de usuários for adicionado)
        var emailAdmin = _configuration["Admin:Email"]
            ?? Environment.GetEnvironmentVariable("Admin__Email")
            ?? "admin@retrogames.local";

        var senhaAdmin = _configuration["Admin:Password"]
            ?? Environment.GetEnvironmentVariable("Admin__Password")
            ?? "Admin@123";

        if (!string.Equals(request.Email.Trim(), emailAdmin, StringComparison.OrdinalIgnoreCase)
            || request.Senha != senhaAdmin)
        {
            return Unauthorized(new ApiErrorResponse
            {
                Codigo = "CREDENCIAL_INVALIDA",
                Mensagem = "E-mail ou senha inválidos."
            });
        }

        var jwtSecret = _configuration["Jwt:Key"]
            ?? Environment.GetEnvironmentVariable("Jwt__Key")
            ?? "ChaveSuperSecretaRetroGamesDesenvolvimento2026!";

        var key = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(jwtSecret));
        var credentials = new SigningCredentials(key, SecurityAlgorithms.HmacSha256);

        var claims = new List<Claim>
        {
            new(ClaimTypes.Name, "Administrador RetroGames"),
            new(ClaimTypes.Email, emailAdmin),
            new(ClaimTypes.Role, "Administrador")
        };

        var tokenDescriptor = new JwtSecurityToken(
            claims: claims,
            expires: DateTime.UtcNow.AddHours(8),
            signingCredentials: credentials);

        var tokenString = new JwtSecurityTokenHandler().WriteToken(tokenDescriptor);

        return Ok(new LoginResponse
        {
            Token = tokenString,
            Nome = "Administrador RetroGames",
            Perfil = "Administrador"
        });
    }
}