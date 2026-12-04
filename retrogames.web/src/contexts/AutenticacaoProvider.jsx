import { useCallback, useEffect, useState } from "react";
import { autenticacaoApi } from "../api/servicos";
import { AutenticacaoContext } from "./autenticacaoContext";

export function AutenticacaoProvider({ children }) {
  const [usuario, setUsuario] = useState(null);
  const [carregando, setCarregando] = useState(true);

  const carregarUsuario = useCallback(async () => {
    setCarregando(true);
    try {
      const resp = await autenticacaoApi.usuarioAtual();
      setUsuario(resp?.data ?? resp ?? null);
    } catch {
      setUsuario(null);
    } finally {
      setCarregando(false);
    }
  }, []);

  useEffect(() => {
    carregarUsuario();
  }, [carregarUsuario]);

  useEffect(() => {
    const aoExpirar = () => setUsuario(null);
    window.addEventListener("sessao:expirada", aoExpirar);
    return () => window.removeEventListener("sessao:expirada", aoExpirar);
  }, []);

  const entrar = async (email, senha) => {
    await autenticacaoApi.entrar(email, senha);
    await carregarUsuario();
  };

  const sair = async () => {
    try {
      await autenticacaoApi.sair();
    } finally {
      setUsuario(null);
    }
  };

  const perfil = (usuario?.perfil || usuario?.role || "").toLowerCase();
  const estaAutenticado = Boolean(usuario);
  const ehAdministrador = perfil === "administrador" || perfil === "admin";

  return (
    <AutenticacaoContext.Provider
      value={{
        usuario,
        carregando,
        estaAutenticado,
        ehAdministrador,
        entrar,
        sair,
        recarregarUsuario: carregarUsuario,
      }}
    >
      {children}
    </AutenticacaoContext.Provider>
  );
}
