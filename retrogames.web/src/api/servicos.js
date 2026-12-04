import { api } from "./api";

export const autenticacaoApi = {
    entrar: (email, senha) =>
        api.post("/api/Autenticacao/login", { email, senha }).then((r) => r.data?.data ?? r.data),
    sair: () =>
        api.post("/api/Autenticacao/logout").then((r) => r.data?.data ?? r.data),
    usuarioAtual: () =>
        api.get("/api/Autenticacao/eu").then((r) => r.data?.data ?? r.data),
};

export const jogoApi = {
    listar({
               busca = "",
               idPlataforma = "",
               idGenero = "",
               idsGeneros = [],
               pagina = 1,
               tamanhoPagina = 12,
               incluirInativos = false,
               signal,
           } = {}) {
        const params = new URLSearchParams();

        if (String(busca).trim()) params.set("busca", String(busca).trim());
        if (idPlataforma) params.set("idPlataforma", String(idPlataforma));
        if (idGenero) params.append("idsGeneros", String(idGenero));
        for (const id of idsGeneros) {
            if (id) params.append("idsGeneros", String(id));
        }

        params.set("pagina", String(pagina));
        params.set("tamanhoPagina", String(tamanhoPagina));
        if (incluirInativos) params.set("incluirInativos", "true");

        return api.get("/api/Jogo", { params, signal }).then((r) => r.data?.data ?? r.data);
    },

    buscarPorId(id, { signal } = {}) {
        return api.get(`/api/Jogo/${id}`, { signal }).then((r) => r.data?.data ?? r.data);
    },

    inserir(payload) {
        return api.post("/api/Jogo", payload).then((r) => r.data?.data ?? r.data);
    },

    alterar(id, payload) {
        return api.put(`/api/Jogo/${id}`, payload).then((r) => r.data?.data ?? r.data);
    },

    desativar(id) {
        return api.delete(`/api/Jogo/${id}`).then((r) => r.data?.data ?? r.data);
    },
};

export const plataformaApi = {
    listar: () => api.get("/api/Plataforma").then((r) => r.data?.data ?? r.data),
    inserir: (payload) => api.post("/api/Plataforma", payload).then((r) => r.data?.data ?? r.data),
    alterar: (id, payload) => api.put(`/api/Plataforma/${id}`, payload).then((r) => r.data?.data ?? r.data),
    excluir: (id) => api.delete(`/api/Plataforma/${id}`).then((r) => r.data?.data ?? r.data),
};

export const generoApi = {
    listar: () => api.get("/api/Genero").then((r) => r.data?.data ?? r.data),
};

export const condicaoJogoApi = {
    listar: () => api.get("/api/CondicaoJogo").then((r) => r.data?.data ?? r.data),
};