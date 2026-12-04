import { createContext, useContext, useEffect, useState } from "react";

const CHAVE_CARRINHO = "retrogames_carrinho";
const CarrinhoContext = createContext(null);

function lerCarrinhoInicial() {
    try {
        const bruto = localStorage.getItem(CHAVE_CARRINHO);
        const parsed = bruto ? JSON.parse(bruto) : [];
        return Array.isArray(parsed) ? parsed : [];
    } catch {
        return [];
    }
}

export function CarrinhoProvider({ children }) {
    const [itens, setItens] = useState(lerCarrinhoInicial);

    useEffect(() => {
        try {
            localStorage.setItem(CHAVE_CARRINHO, JSON.stringify(itens));
        } catch {
            // ignora erro de armazenamento
        }
    }, [itens]);

    function adicionarItem(jogo, quantidade = 1) {
        const qtd = Math.max(1, Math.min(10, Number(quantidade) || 1));
        setItens((atual) => {
            const idx = atual.findIndex((i) => i.idJogo === jogo.id);
            if (idx >= 0) {
                const copia = [...atual];
                const novaQtd = Math.min(10, copia[idx].quantidade + qtd);
                copia[idx] = { ...copia[idx], quantidade: novaQtd };
                return copia;
            }
            return [
                ...atual,
                {
                    idJogo: jogo.id,
                    nome: jogo.nome,
                    preco: Number(jogo.preco) || 0,
                    nomePlataforma: jogo.nomePlataforma || "",
                    quantidade: qtd,
                },
            ];
        });
    }

    function alterarQuantidade(idJogo, quantidade) {
        const qtd = Number(quantidade);
        if (qtd < 1) {
            removerItem(idJogo);
            return;
        }
        const limitada = Math.min(10, qtd);
        setItens((atual) =>
            atual.map((i) => (i.idJogo === idJogo ? { ...i, quantidade: limitada } : i))
        );
    }

    function removerItem(idJogo) {
        setItens((atual) => atual.filter((i) => i.idJogo !== idJogo));
    }

    function limparCarrinho() {
        setItens([]);
    }

    const totalItens = itens.reduce((acc, i) => acc + i.quantidade, 0);
    const valorEstimado = itens.reduce((acc, i) => acc + i.preco * i.quantidade, 0);

    return (
        <CarrinhoContext.Provider
            value={{
                itens,
                totalItens,
                valorEstimado,
                adicionarItem,
                alterarQuantidade,
                removerItem,
                limparCarrinho,
            }}
        >
            {children}
        </CarrinhoContext.Provider>
    );
}

function limitePorEstoque(estoque) {
    if (estoque === undefined || estoque === null || Number.isNaN(Number(estoque))) {
        return 10;
    }
    return Math.max(0, Math.min(10, Number(estoque)));
}

function adicionarItem(jogo, quantidade = 1) {
    const maxQtd = limitePorEstoque(jogo.estoque);
    if (maxQtd <= 0) return;

    const qtd = Math.max(1, Math.min(maxQtd, Number(quantidade) || 1));

    setItens((atual) => {
        const idx = atual.findIndex((i) => i.idJogo === jogo.id);
        if (idx >= 0) {
            const copia = [...atual];
            const estoqueItem = limitePorEstoque(jogo.estoque ?? copia[idx].estoque);
            if (estoqueItem <= 0) return atual;
            const novaQtd = Math.max(1, Math.min(estoqueItem, copia[idx].quantidade + qtd));
            copia[idx] = {
                ...copia[idx],
                estoque: jogo.estoque ?? copia[idx].estoque,
                quantidade: novaQtd,
            };
            return copia;
        }

        return [
            ...atual,
            {
                idJogo: jogo.id,
                nome: jogo.nome,
                preco: Number(jogo.preco) || 0,
                nomePlataforma: jogo.nomePlataforma || "",
                estoque: jogo.estoque,
                quantidade: qtd,
            },
        ];
    });
}

function alterarQuantidade(idJogo, quantidade) {
    const qtd = Number(quantidade);
    if (qtd < 1) {
        removerItem(idJogo);
        return;
    }

    setItens((atual) =>
        atual.map((i) => {
            if (i.idJogo !== idJogo) return i;
            const maxQtd = limitePorEstoque(i.estoque);
            if (maxQtd <= 0) return { ...i, quantidade: 0 };
            return { ...i, quantidade: Math.max(1, Math.min(maxQtd, qtd)) };
        })
    );
}

export function useCarrinho() {
    const ctx = useContext(CarrinhoContext);
    if (!ctx) throw new Error("useCarrinho deve ser usado dentro de CarrinhoProvider.");
    return ctx;
}