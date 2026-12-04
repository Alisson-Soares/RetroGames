namespace RetroGames.Services;

public static class BusinessErrors
{
    // Plataforma
    public static readonly (int Code, string Message) PlataformaNomeDuplicado = (8, "Já existe uma plataforma com este nome.");
    public static readonly (int Code, string Message) PlataformaPossuiJogos = (9, "Não é possível excluir: existem jogos desta plataforma.");
    public static readonly (int Code, string Message) PlataformaInexistente = (11, "A plataforma informada não existe.");

    // Jogo, Gênero e Condição
    public static readonly (int Code, string Message) JogoInexistente = (12, "O jogo informado não existe.");
    public static readonly (int Code, string Message) JogoJaInativo = (13, "Este jogo já está inativo.");
    public static readonly (int Code, string Message) CondicaoJogoInexistente = (14, "A condição de jogo informada não existe.");
    public static readonly (int Code, string Message) GeneroInexistente = (15, "Um ou mais gêneros informados não existem.");
    public static readonly (int Code, string Message) JogoSemGeneros = (16, "O jogo deve possuir pelo menos um gênero associado.");
    public static readonly (int Code, string Message) JogoPrecoInvalido = (17, "O preço do jogo deve ser maior que zero.");
    public static readonly (int Code, string Message) JogoEstoqueInvalido = (18, "O estoque do jogo não pode ser negativo.");
    public static readonly (int Code, string Message) PlataformaNaoEncontrada = PlataformaInexistente;
    public static readonly (int Code, string Message) JogoNaoEncontrado = JogoInexistente;

    // Módulo de Compras (106 a 113)
    public static readonly (int Code, string Message) EmailJaCadastrado = (106, "Já existe um usuário cadastrado com este e-mail.");
    public static readonly (int Code, string Message) GeneroDuplicado = (107, "Já existe um gênero cadastrado com este nome.");
    public static readonly (int Code, string Message) GeneroPossuiJogos = (108, "Não é possível excluir um gênero vinculado a jogos.");
    public static readonly (int Code, string Message) PedidoNaoEncontrado = (109, "O pedido informado não foi encontrado.");
    public static readonly (int Code, string Message) JogoIndisponivelCompra = (110, "Um ou mais jogos não estão disponíveis ou possuem estoque insuficiente.");
    public static readonly (int Code, string Message) CarrinhoVazioOuQuantidadeInvalida = (111, "O carrinho está vazio ou contém quantidade inválida (permitido de 1 a 10).");
    public static readonly (int Code, string Message) TransicaoSituacaoPedidoInvalida = (112, "A transição de situação do pedido não é permitida.");
    public static readonly (int Code, string Message) AcessoPedidoNegado = (113, "Você não tem permissão para acessar este pedido.");
}