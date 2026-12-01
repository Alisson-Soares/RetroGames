namespace RetroGames.WebApi.ApiModels;

public class ApiErrorResponse
{
    public string? Codigo { get; set; }
    public string Mensagem { get; set; } = string.Empty;
}