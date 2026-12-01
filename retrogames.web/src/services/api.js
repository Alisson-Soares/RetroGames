export async function listarPlataformas() {
  const res = await fetch(`${API_URL}/api/plataformas`);
  if (!res.ok) throw new Error("Erro ao carregar plataformas.");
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