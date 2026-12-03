using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using FluentValidation;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Mvc.Filters;
using RetroGames.WebApi.ApiModels;

namespace RetroGames.WebApi;

public class FluentValidationFilter : IAsyncActionFilter
{
    public async Task OnActionExecutionAsync(ActionExecutingContext context, ActionExecutionDelegate next)
    {
        var errosPorCampo = new Dictionary<string, List<string>>();

        foreach (var argumento in context.ActionArguments.Values)
        {
            if (argumento is null)
                continue;

            var validatorType = typeof(IValidator<>).MakeGenericType(argumento.GetType());
            if (context.HttpContext.RequestServices.GetService(validatorType) is not IValidator validator)
                continue;

            var validationContext = new ValidationContext<object>(argumento);
            var resultado = await validator.ValidateAsync(validationContext, context.HttpContext.RequestAborted);

            if (!resultado.IsValid)
            {
                foreach (var erro in resultado.Errors)
                {
                    var campo = string.IsNullOrWhiteSpace(erro.PropertyName) ? "geral" : erro.PropertyName;
                    if (!errosPorCampo.TryGetValue(campo, out var lista))
                    {
                        lista = new List<string>();
                        errosPorCampo[campo] = lista;
                    }
                    lista.Add(erro.ErrorMessage);
                }
            }
        }

        if (errosPorCampo.Count > 0)
        {
            var payload = new RetroGamesResponseApiModel<Dictionary<string, List<string>>>
            {
                ResponseCode = ResponseCodes.ERRO_VALIDACAO, // 3
                ErrorMessage = "Um ou mais campos estão inválidos.",
                Data = errosPorCampo
            };

            context.Result = new ObjectResult(payload)
            {
                StatusCode = StatusCodes.Status400BadRequest
            };
            return;
        }

        await next();
    }
}