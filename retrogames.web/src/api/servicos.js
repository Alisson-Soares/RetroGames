import api from "./api";

export const jogoApi = {
    async listar({
                     busca = "",
                     idPlataforma = "",
                     idGenero = "",
                     idsGeneros = [],
                     pagina = 1,
                     tamanhoPagina = 12,
                     incluirInativos = false,
                 } = {}) {
        const params = new URLSearchParams();

        if (String(busca).trim()) {
            params.set("busca", String(busca).trim());
        }
        if (idPlataforma) {
            params.set("idPlataforma", String(idPlataforma));
        }
        if (idGenero) {
            params.append("idsGeneros", String(idGenero));
        }
        for (const id of idsGeneros) {
            if (id) params.append("idsGeneros", String(id));
        }

        params.set("pagina", String(pagina));
        params.set("tamanhoPagina", String(tamanhoPagina));
        if (incluirInativos) {
            params.set("incluirInativos", "true");
        }

        const resposta = await api.get("/Jogo", { params });
        return resposta.data.data;
    },

    async buscarPorId(id) {
        const resposta = await api.get(`/Jogo/${id}`);
        return resposta.data.data;
    },
};

export const plataformaApi = {
    async listar() {
        const resposta = await api.get("/Plataforma");
        return resposta.data.data;
    },
};

export const generoApi = {
    async listar() {
        const resposta = await api.get("/Genero");
        return resposta.data.data;
    },
};

export const condicaoJogoApi = {
    async listar() {
        const resposta = await api.get("/CondicaoJogo");
        return resposta.data.data;
    },
};