namespace RetroGames.WebApi.ApiModels;

public static class ResponseCodes
{
    public const int SUCESSO = 0;
    public const int ERRO_NEGOCIO = 1;
    public const int ERRO_SISTEMA = 2;
    public const int ERRO_VALIDACAO = 3;
    public const int NAO_AUTENTICADO = 4;
    public const int ACESSO_NEGADO = 5;
    public const int CREDENCIAL_INVALIDA = 6;
}