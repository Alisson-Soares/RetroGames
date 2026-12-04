const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5280";

async function extrairData(res, mensagemPadrao) {
  const json = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(json.errorMessage || json.mensagem || mensagemPadrao);
  }
  return json && Object.prototype.hasOwnProperty.call(json, "data")
      ? json.data
      : json;
}

export async function loginAdmin(email, senha) {
  const res = await fetch(`${API_URL}/api/Autenticacao/login`, {
    method: "POST",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, senha }),
  });

  return extrairData(res, "Falha na autenticação.");
}

export async function logoutAdmin() {
  const res = await fetch(`${API_URL}/api/Autenticacao/logout`, {
    method: "POST",
    credentials: "include",
  });

  return extrairData(res, "Erro ao encerrar sessão.");
}

export async function obterSessaoAtual() {
  const res = await fetch(`${API_URL}/api/Autenticacao/me`, {
    credentials: "include",
  });

  if (res.status === 401) {
    return null;
  }

  return extrairData(res, "Erro ao verificar sessão.");
}

export async function listarJogos({
                                    busca = "",
                                    idPlataforma = "",
                                    idsGeneros = [],
                                    pagina = 1,
                                    tamanhoPagina = 10,
                                    incluirInativos = false,
                                  } = {}) {
  const params = new URLSearchParams();
  if (busca.trim()) params.set("busca", busca.trim());
  if (idPlataforma) params.set("idPlataforma", String(idPlataforma));
  idsGeneros.forEach((id) => params.append("idsGeneros", String(id)));
  params.set("pagina", String(pagina));
  params.set("tamanhoPagina", String(tamanhoPagina));
  if (incluirInativos) params.set("incluirInativos", "true");

  const res = await fetch(`${API_URL}/api/Jogo?${params.toString()}`, {
    credentials: "include",
  });

  return extrairData(res, "Erro ao carregar o catálogo de jogos.");
}

export async function buscarDetalheJogo(id) {
  const res = await fetch(`${API_URL}/api/Jogo/${id}`, {
    credentials: "include",
  });

  return extrairData(res, "Erro ao consultar detalhe do jogo.");
}

export async function listarPlataformas() {
  const res = await fetch(`${API_URL}/api/Plataforma`, {
    credentials: "include",
  });

  return extrairData(res, "Erro ao carregar plataformas.");
}

export async function listarGeneros() {
  const res = await fetch(`${API_URL}/api/generos`, {
    credentials: "include",
  });

  return extrairData(res, "Erro ao carregar gêneros.");
}

export async function listarCondicoesJogo() {
  const res = await fetch(`${API_URL}/api/condicoes-jogo`, {
    credentials: "include",
  });

  return extrairData(res, "Erro ao carregar condições de jogo.");
}

export async function criarJogo(payload) {
  const res = await fetch(`${API_URL}/api/Jogo`, {
    method: "POST",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });

  return extrairData(res, "Erro ao cadastrar jogo.");
}

export async function alterarJogo(id, payload) {
  const res = await fetch(`${API_URL}/api/Jogo/${id}`, {
    method: "PUT",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });

  return extrairData(res, "Erro ao alterar jogo.");
}

export async function desativarJogo(id) {
  const res = await fetch(`${API_URL}/api/Jogo/${id}`, {
    method: "DELETE",
    credentials: "include",
  });

  return extrairData(res, "Erro ao desativar jogo.");
}

export async function cadastrarCliente({ nome, email, senha }) {
  const res = await fetch(`${API_URL}/api/Autenticacao/cadastrar`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    credentials: "include",
    body: JSON.stringify({ nome, email, senha }),
  });

  const payload = await res.json().catch(() => ({}));
  if (!res.ok || (payload.responseCode && payload.responseCode !== 0)) {
    throw new Error(payload.errorMessage || payload.mensagem || "Erro ao cadastrar cliente.");
  }

  return payload.data ?? payload;
}

export async function criarPedido(itens) {
  const res = await fetch(`${API_URL}/api/Pedido`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    credentials: "include",
    body: JSON.stringify({ itens }),
  });

  const payload = await res.json().catch(() => ({}));
  if (!res.ok || (payload.responseCode && payload.responseCode !== 0)) {
    throw new Error(payload.errorMessage || payload.mensagem || "Erro ao finalizar compra.");
  }

  return payload.data ?? payload;
}

export async function listarMeusPedidos() {
  const res = await fetch(`${API_URL}/api/Pedido/meus`, {
    credentials: "include",
  });

  const payload = await res.json().catch(() => ({}));
  if (!res.ok || (payload.responseCode && payload.responseCode !== 0)) {
    throw new Error(payload.errorMessage || payload.mensagem || "Erro ao carregar seus pedidos.");
  }

  const dados = payload.data ?? payload;
  return Array.isArray(dados) ? dados : dados.itens || [];
}