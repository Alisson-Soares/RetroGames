// src/api/erros.js
export function obterMensagemErro(err, fallback = "Ocorreu um erro inesperado.") {
    const data = err?.response?.data;
    return data?.errorMessage || data?.mensagem || err?.message || fallback;
}

export function obterErrosDosCampos(err) {
    const data = err?.response?.data;
    const code = data?.responseCode ?? data?.ResponseCode;
    if (code !== 3) return {};

    const bruto = data?.data ?? data?.Data ?? data?.errors ?? {};
    const resultado = {};

    if (Array.isArray(bruto)) {
        for (const item of bruto) {
            const campo = item?.propertyName || item?.PropertyName || item?.campo || "geral";
            const msg = item?.errorMessage || item?.ErrorMessage || item?.mensagem;
            if (msg && !resultado[campo]) resultado[campo] = msg;
        }
        return resultado;
    }

    for (const [campo, msgs] of Object.entries(bruto)) {
        const chave = campo.charAt(0).toLowerCase() + campo.slice(1);
        if (Array.isArray(msgs) && msgs.length > 0) {
            resultado[chave] = msgs[0];
            resultado[campo] = msgs[0];
        } else if (typeof msgs === "string" && msgs) {
            resultado[chave] = msgs;
            resultado[campo] = msgs;
        }
    }

    return resultado;
}