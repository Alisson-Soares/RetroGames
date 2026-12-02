using System;

namespace RetroGames.Services;

public class BusinessRuleException : Exception
{
    public BusinessError Erro { get; }

    public BusinessRuleException(BusinessError erro, string? mensagemPersonalizada = null)
        : base(mensagemPersonalizada ?? erro.Message)
    {
        Erro = erro;
    }
}