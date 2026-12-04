using System;

namespace RetroGames.Services;

public sealed record BusinessError(int Code, string Message, int Status = 422);

public class BusinessRuleException : Exception
{
    public BusinessError Erro { get; }
    public int ErrorCode => Erro.Code;

    public BusinessRuleException(BusinessError erro) : base(erro.Message)
    {
        Erro = erro;
    }

    public BusinessRuleException((int Code, string Message) error) : base(error.Message)
    {
        var status = error.Code switch
        {
            11 or 12 or 14 or 15 => 404,
            8 or 9 or 13 => 409,
            _ => 422
        };
        Erro = new BusinessError(error.Code, error.Message, status);
    }

    public BusinessRuleException((int Code, string Message) error, string messageOverride) : base(messageOverride)
    {
        var status = error.Code switch
        {
            11 or 12 or 14 or 15 => 404,
            8 or 9 or 13 => 409,
            _ => 422
        };
        Erro = new BusinessError(error.Code, messageOverride, status);
    }
}