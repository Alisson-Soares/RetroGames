const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5280";

function authHeaders() {
  const token = localStorage.getItem("retrogames_token");
  return token ? { Authorization: `Bearer ${token}` } : {};
}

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

  const data = await extrairData(res, "Falha na autenticação.");
  if (data?.token) {
    localStorage.setItem("retrogames_token", data.token);
  }
  return data;
}

export function logoutAdmin() {
  localStorage.removeItem("retrogames_token");
}

export function obterTokenSalvo() {
  return localStorage.getItem("retrogames_token");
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
    headers: authHeaders(),
  });

  return extrairData(res, "Erro ao carregar o catálogo de jogos.");
}

export async function buscarDetalheJogo(id) {
  const res = await fetch(`${API_URL}/api/Jogo/${id}`, {
    credentials: "include",
    headers: authHeaders(),
  });

  return extrairData(res, "Erro ao consultar detalhe do jogo.");
}

export async function listarPlataformas() {
  const res = await fetch(`${API_URL}/api/Plataforma`, {
    credentials: "include",
    headers: authHeaders(),
  });

  return extrairData(res, "Erro ao carregar plataformas.");
}

export async function listarGeneros() {
  const res = await fetch(`${API_URL}/api/generos`);
  return extrairData(res, "Erro ao carregar gêneros.");
}

export async function listarCondicoesJogo() {
  const res = await fetch(`${API_URL}/api/condicoes-jogo`);
  return extrairData(res, "Erro ao carregar condições de jogo.");
}

export async function criarJogo(payload) {
  const res = await fetch(`${API_URL}/api/Jogo`, {
    method: "POST",
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
      ...authHeaders(),
    },
    body: JSON.stringify(payload),
  });

  return extrairData(res, "Erro ao cadastrar jogo.");
}

export async function alterarJogo(id, payload) {
  const res = await fetch(`${API_URL}/api/Jogo/${id}`, {
    method: "PUT",
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
      ...authHeaders(),
    },
    body: JSON.stringify(payload),
  });

  return extrairData(res, "Erro ao alterar jogo.");
}

export async function desativarJogo(id) {
  const res = await fetch(`${API_URL}/api/Jogo/${id}`, {
    method: "DELETE",
    credentials: "include",
    headers: authHeaders(),
  });

  return extrairData(res, "Erro ao desativar jogo.");
}