using System;
using System.Collections.Generic;
using System.IO;
using System.Linq;
using System.Text;
using FluentValidation;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.AspNetCore.Builder;
using Microsoft.AspNetCore.Mvc;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Hosting;
using Microsoft.IdentityModel.Tokens;
using RetroGames.WebApi;
using RetroGames.WebApi.ApiModels;
using RetroGames.WebApi.Configuration;
using RetroGames.WebApi.Middlewares;
using Microsoft.AspNetCore.Identity;
using RetroGames.Model.Model;
using RetroGames.Services;

var builder = WebApplication.CreateBuilder(args);

// Carrega variáveis do arquivo .env se existir na raiz da solução ou no diretório atual
var caminhoEnvSolucao = Path.GetFullPath(Path.Combine(builder.Environment.ContentRootPath, "..", ".env"));
var caminhoEnvAtual = Path.Combine(builder.Environment.ContentRootPath, ".env");
var arquivoEnv = File.Exists(caminhoEnvAtual) ? caminhoEnvAtual : (File.Exists(caminhoEnvSolucao) ? caminhoEnvSolucao : null);

if (arquivoEnv != null)
{
    foreach (var linha in File.ReadAllLines(arquivoEnv))
    {
        if (string.IsNullOrWhiteSpace(linha) || linha.TrimStart().StartsWith("#"))
            continue;

        var partes = linha.Split('=', 2, StringSplitOptions.TrimEntries);
        if (partes.Length == 2)
        {
            var valor = partes[1].Trim('"');
            Environment.SetEnvironmentVariable(partes[0], valor);
        }
    }
}

builder.Configuration.AddEnvironmentVariables();

var connectionString = builder.Configuration.GetConnectionString("Default")
    ?? Environment.GetEnvironmentVariable("ConnectionStrings__Default")
    ?? throw new InvalidOperationException("ConnectionStrings:Default não configurada.");

builder.Services.AddRepositorios(connectionString);
builder.Services.AddScoped<IPasswordHasher<Usuario>, PasswordHasher<Usuario>>();
builder.Services.AddScoped<IAutenticacaoService, AutenticacaoService>();

builder.Services.AddExceptionHandler<GlobalExceptionHandler>();
builder.Services.AddProblemDetails();

var jwtSecret = builder.Configuration["Jwt:Key"]
    ?? Environment.GetEnvironmentVariable("Jwt__Key")
    ?? "ChaveSuperSecretaRetroGamesDesenvolvimento2026!";

builder.Services.AddAuthentication(JwtBearerDefaults.AuthenticationScheme)
    .AddJwtBearer(options =>
    {
        options.TokenValidationParameters = new TokenValidationParameters
        {
            ValidateIssuerSigningKey = true,
            IssuerSigningKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(jwtSecret)),
            ValidateIssuer = false,
            ValidateAudience = false,
            ValidateLifetime = true
        };
    });

builder.Services.AddAuthorization();

builder.Services.AddCors(options =>
{
    options.AddPolicy("FrontendPolicy", policy =>
    {
        policy
            .WithOrigins("http://localhost:5173", "http://localhost:5174")
            .AllowAnyHeader()
            .AllowAnyMethod()
            .AllowCredentials();
    });
});

builder.Services.AddValidatorsFromAssemblyContaining<Program>();

builder.Services.AddControllers(options =>
{
    options.Filters.Add<FluentValidationFilter>();
})
.ConfigureApiBehaviorOptions(options =>
{
    options.InvalidModelStateResponseFactory = context =>
    {
        var errosPorCampo = context.ModelState
            .Where(e => e.Value?.Errors.Count > 0)
            .ToDictionary(
                kvp => string.IsNullOrWhiteSpace(kvp.Key) ? "body" : kvp.Key,
                kvp => kvp.Value!.Errors
                    .Select(err => string.IsNullOrWhiteSpace(err.ErrorMessage) ? "Valor inválido." : err.ErrorMessage)
                    .ToList()
            );

        var envelope = new RetroGamesResponseApiModel<Dictionary<string, List<string>>>
        {
            ResponseCode = ResponseCodes.ERRO_VALIDACAO, // 3
            ErrorMessage = "Dados de entrada inválidos ou malformados.",
            Data = errosPorCampo
        };

        return new BadRequestObjectResult(envelope);
    };
});

builder.Services.AddOpenApi();

var app = builder.Build();

using (var scope = app.Services.CreateScope())
{
    var authService = scope.ServiceProvider.GetRequiredService<IAutenticacaoService>();
    var adminEmail = app.Configuration["AdminInicial_Email"]
        ?? Environment.GetEnvironmentVariable("AdminInicial_Email")
        ?? throw new InvalidOperationException("AdminInicial_Email não configurado.");
    var adminSenha = app.Configuration["AdminInicial_Senha"]
        ?? Environment.GetEnvironmentVariable("AdminInicial_Senha")
        ?? throw new InvalidOperationException("AdminInicial_Senha não configurada.");

    await authService.GarantirAdministradorInicialAsync(adminEmail, adminSenha);
}

app.UseExceptionHandler();

if (app.Environment.IsDevelopment())
{
    app.MapOpenApi();
}

app.UseCors("FrontendPolicy");
app.UseAuthentication();
app.UseAuthorization();
app.MapControllers();

app.Run();