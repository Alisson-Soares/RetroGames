import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { loginAdmin, logoutAdmin, obterSessaoAtual } from "../services/api";

const AutenticacaoContext = createContext(null);

export function AutenticacaoProvider({ children }) {
    const [usuario, setUsuario] = useState(null);
    const [carregando, setCarregando] = useState(true);

    const atualizarSessao = useCallback(async () => {
        setCarregando(true);
        try {
            const sessao = await obterSessaoAtual();
            setUsuario(sessao || null);
        } catch {
            setUsuario(null);
        } finally {
            setCarregando(false);
        }
    }, []);

    useEffect(() => {
        atualizarSessao();
    }, [atualizarSessao]);

    async function entrar(email, senha) {
        const dadosUsuario = await loginAdmin(email, senha);
        setUsuario(dadosUsuario);
        return dadosUsuario;
    }

    async function sair() {
        try {
            await logoutAdmin();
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