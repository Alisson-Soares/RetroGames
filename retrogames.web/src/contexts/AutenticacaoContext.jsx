import { createContext, useCallback, useContext, useEffect, useState } from "react";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5280";
const AutenticacaoContext = createContext(null);

export function AutenticacaoProvider({ children }) {
    const [usuario, setUsuario] = useState(null);
    const [carregando, setCarregando] = useState(true);

    const atualizarSessao = useCallback(async () => {
        setCarregando(true);
        try {
            const res = await fetch(`${API_URL}/api/Autenticacao/eu`, {
                credentials: "include",
            });
            if (!res.ok) {
                setUsuario(null);
                return null;
            }
            const payload = await res.json().catch(() => ({}));
            const dados = payload.data ?? payload;
            setUsuario(dados || null);
            return dados;
        } catch {
            setUsuario(null);
            return null;
        } finally {
            setCarregando(false);
        }
    }, []);

    useEffect(() => {
        atualizarSessao();
    }, [atualizarSessao]);

    async function entrar(email, senha) {
        const res = await fetch(`${API_URL}/api/Autenticacao/login`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            credentials: "include",
            body: JSON.stringify({ email, senha }),
        });

        const payload = await res.json().catch(() => ({}));
        if (!res.ok || (payload.responseCode && payload.responseCode !== 0)) {
            throw new Error(payload.errorMessage || payload.mensagem || "E-mail ou senha inválidos.");
        }

        const dados = payload.data ?? payload;
        setUsuario(dados);
        return dados;
    }

    async function sair() {
        try {
            await fetch(`${API_URL}/api/Autenticacao/logout`, {
                method: "POST",
                credentials: "include",
            });
        } finally {
            setUsuario(null);
        }
    }

    const estaAutenticado = Boolean(usuario);
    const perfil = usuario?.perfil || usuario?.role || "";
    const ehAdministrador = perfil === "Administrador";

    return (
        <AutenticacaoContext.Provider
            value={{
                usuario,
                carregando,
                estaAutenticado,
                ehAdministrador,
                entrar,
                sair,
                atualizarSessao,
            }}
        >
            {children}
        </AutenticacaoContext.Provider>
    );
}

export function useAutenticacao() {
    const ctx = useContext(AutenticacaoContext);
    if (!ctx) {
        throw new Error("useAutenticacao deve ser usado dentro de AutenticacaoProvider.");
    }
    return ctx;
}