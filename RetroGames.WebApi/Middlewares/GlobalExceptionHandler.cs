using System;
using System.Net;
using System.Threading;
using System.Threading.Tasks;
using Microsoft.AspNetCore.Diagnostics;
using Microsoft.AspNetCore.Http;
using Microsoft.Extensions.Logging;
using RetroGames.Services;
using RetroGames.WebApi.ApiModels;

namespace RetroGames.WebApi.Middlewares;

public class GlobalExceptionHandler : IExceptionHandler
{
    private readonly ILogger<GlobalExceptionHandler> _logger;

    public GlobalExceptionHandler(ILogger<GlobalExceptionHandler> logger)
    {
        _logger = logger;
    }

    public async ValueTask<bool> TryHandleAsync(
        HttpContext httpContext,
        Exception exception,
        CancellationToken cancellationToken)
    {
        if (exception is BusinessRuleException businessEx)
        {
            var statusCode = (int)businessEx.Erro.HttpStatus;
            httpContext.Response.StatusCode = statusCode;
            httpContext.Response.ContentType = "application/json";

            var payload = new RetroGamesResponseApiModel
            {
                ResponseCode = businessEx.Erro.Number,
                ErrorMessage = businessEx.Message
            };

            await httpContext.Response.WriteAsJsonAsync(payload, cancellationToken);
            return true;
        }

        _logger.LogError(exception, "Erro inesperado ao processar a requisição.");

        httpContext.Response.StatusCode = (int)HttpStatusCode.InternalServerError;
        httpContext.Response.ContentType = "application/json";

        var envelope = new RetroGamesResponseApiModel<object?>
        {
            ResponseCode = ResponseCodes.ERRO_SISTEMA,
            ErrorMessage = "Ocorreu um erro interno inesperado no servidor.",
            Data = null
        };

        httpContext.Response.StatusCode = StatusCodes.Status500InternalServerError;
        await httpContext.Response.WriteAsJsonAsync(envelope, cancellationToken);
        return true;
    }
}