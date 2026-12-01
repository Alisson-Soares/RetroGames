using System;

namespace RetroGames.Services;

public class BusinessRuleException : Exception
{
    public string CodigoErro { get; }

    public BusinessRuleException(string codigoErro, string? mensagem = null)
        : base(mensagem ?? codigoErro)
    {
        CodigoErro = codigoErro;
    }
}