using System.Net;

namespace RetroGames.Services;

public sealed record BusinessError(
    string Code,
    int Number,
    string Message,
    HttpStatusCode HttpStatus);

public static class BusinessErrors
{
    public static readonly BusinessError PlataformaNaoEncontrada = new(
        "PLATAFORMA_NAO_ENCONTRADA",
        100,
        "Plataforma não encontrada.",
        HttpStatusCode.NotFound);

    public static readonly BusinessError PlataformaNomeDuplicado = new(
        "PLATAFORMA_NOME_DUPLICADO",
        101,
        "Já existe uma plataforma com esse nome.",
        HttpStatusCode.Conflict);

    public static readonly BusinessError PlataformaPossuiJogos = new(
        "PLATAFORMA_POSSUI_JOGOS",
        102,
        "Não é possível excluir uma plataforma que possui jogos associados.",
        HttpStatusCode.Conflict);

    public static readonly BusinessError JogoNaoEncontrado = new(
        "JOGO_NAO_ENCONTRADO",
        103,
        "Jogo não encontrado.",
        HttpStatusCode.NotFound);

    public static readonly BusinessError CondicaoNaoEncontrada = new(
        "CONDICAO_NAO_ENCONTRADA",
        104,
        "Condição de jogo não encontrada.",
        HttpStatusCode.NotFound);

    public static readonly BusinessError GeneroNaoEncontrado = new(
        "GENERO_NAO_ENCONTRADA",
        105,
        "Gênero não encontrado.",
        HttpStatusCode.NotFound);
}