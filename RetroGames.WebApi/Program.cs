using System;
using System.IO;
using System.Text;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.AspNetCore.Builder;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Hosting;
using Microsoft.IdentityModel.Tokens;
using RetroGames.Repository;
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

builder.Services.AddSingleton(new RepositoryConfig
{
    ConnectionString = connectionString
});

builder.Services.AddScoped<IRepositorySet, RepositorySet>();
builder.Services.AddScoped<IJogoService, JogoService>();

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
        policy.WithOrigins("http://localhost:5173")
              .AllowAnyHeader()
              .AllowAnyMethod();
    });
});

builder.Services.AddControllers();
builder.Services.AddOpenApi();

var app = builder.Build();

if (app.Environment.IsDevelopment())
{
    app.MapOpenApi();
}

app.UseCors("FrontendPolicy");
app.UseAuthentication();
app.UseAuthorization();

app.MapControllers();

app.Run();