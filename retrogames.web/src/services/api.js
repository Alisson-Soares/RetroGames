const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5280";

function authHeaders() {
  const token = localStorage.getItem("retrogames_token");
  return token ? { Authorization: `Bearer ${token}` } : {};
}

export async function loginAdmin(email, senha) {
  const res = await fetch(`${API_URL}/api/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, senha }),
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.mensagem || "Falha na autenticação.");
  }

  localStorage.setItem("retrogames_token", data.token);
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

  const res = await fetch(`${API_URL}/api/jogos?${params.toString()}`, {
    headers: authHeaders(),
  });

  if (!res.ok) {
    throw new Error("Erro ao carregar o catálogo de jogos.");
  }

  return res.json();
}

export async function buscarDetalheJogo(id) {
  const res = await fetch(`${API_URL}/api/jogos/${id}`, {
    headers: authHeaders(),
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.mensagem || "Erro ao consultar detalhe do jogo.");
  }

  return data;
}

export async function listarPlataformas() {
  const res = await fetch(`${API_URL}/api/plataformas`);
  if (!res.ok) throw new Error("Erro ao carregar plataformas.");
  return res.json();
}

export async function listarGeneros() {
  const res = await fetch(`${API_URL}/api/generos`);
  if (!res.ok) throw new Error("Erro ao carregar gêneros.");
  return res.json();
}

export async function listarCondicoesJogo() {
  const res = await fetch(`${API_URL}/api/condicoes-jogo`);
  if (!res.ok) throw new Error("Erro ao carregar condições de jogo.");
  return res.json();
}

export async function criarJogo(payload) {
  const res = await fetch(`${API_URL}/api/jogos`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...authHeaders(),
    },
    body: JSON.stringify(payload),
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.mensagem || "Erro ao cadastrar jogo.");
  }

  return data;
}

export async function alterarJogo(id, payload) {
  const res = await fetch(`${API_URL}/api/jogos/${id}`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      ...authHeaders(),
    },
    body: JSON.stringify(payload),
  });

  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    throw new Error(data.mensagem || "Erro ao alterar jogo.");
  }
}

export async function desativarJogo(id) {
  const res = await fetch(`${API_URL}/api/jogos/${id}`, {
    method: "DELETE",
    headers: authHeaders(),
  });

  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    throw new Error(data.mensagem || "Erro ao desativar jogo.");
  }
}