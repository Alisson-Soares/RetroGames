// src/api/api.js
import axios from "axios";

export const api = axios.create({
    baseURL: import.meta.env.VITE_API_URL || "http://localhost:5280",
    withCredentials: true,
});

api.interceptors.response.use(
    (response) => response,
    (error) => {
        const status = error.response?.status;
        const url = error.config?.url || "";
        const ehRotaEsperada401 =
            url.includes("/Autenticacao/eu") || url.includes("/Autenticacao/login");

        if (status === 401 && !ehRotaEsperada401) {
            window.dispatchEvent(new Event("sessao:expirada"));
        }

        return Promise.reject(error);
    }
);