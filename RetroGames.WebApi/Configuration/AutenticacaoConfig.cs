using Microsoft.AspNetCore.Authentication.Cookies;
using Microsoft.AspNetCore.Http;
using Microsoft.Extensions.DependencyInjection;
using RetroGames.Model.Constantes;

namespace RetroGames.WebApi.Configuration;

public static class AutenticacaoConfig
{
    public const string NomeCookieSessao = "retrogames.sessao";

    public static IServiceCollection AddAutenticacaoCookie(this IServiceCollection services)
    {
        services
            .AddAuthentication(CookieAuthenticationDefaults.AuthenticationScheme)
            .AddCookie(options =>
            {
                options.Cookie.Name = NomeCookieSessao;
                options.Cookie.HttpOnly = true;
                options.Cookie.SameSite = SameSiteMode.Lax;
                options.Cookie.SecurePolicy = CookieSecurePolicy.SameAsRequest;
                options.SlidingExpiration = true;
            });

        services.AddAuthorization(options =>
        {
            options.AddPolicy("AdministradorOnly", policy =>
                policy.RequireRole(Perfis.Administrador));
        });

        return services;
    }
}