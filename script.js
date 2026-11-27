
const formulario = document.querySelector("#formulario");
const campo = document.querySelector("#texto");
const mensagens = document.querySelector("#mensagens");
const botao = document.querySelector("#enviar");

// Histórico da conversa
const historico = [];

function adicionarMensagem(texto, tipo) {
    const container = document.createElement("div");
    container.className = `mensagem ${tipo}`;

    const nome = document.createElement("div");
    nome.className = "nome";
    nome.textContent = tipo === "bot" ? "Assistente IA" : "Você";

    const conteudo = document.createElement("p");
    conteudo.textContent = texto;

    container.appendChild(nome);
    container.appendChild(conteudo);

    mensagens.appendChild(container);
    mensagens.scrollTop = mensagens.scrollHeight;

    return container;
}

// Enviar mensagem para a inteligência artificial
async function conversar(texto) {
    try {
        const resposta = await fetch("/api/chat", {
            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify({
                mensagem: texto,
                historico: historico.slice(-12)
            })
        });

        const dados = await resposta.json();

        if (!resposta.ok) {
            throw new Error(dados.erro || "Erro ao conversar com a IA.");
        }

        return dados.resposta;

    } catch (erro) {
        console.error(erro);
        throw erro;
    }
}

// Envio do formulário
formulario.addEventListener("submit", async (evento) => {
    evento.preventDefault();

    const texto = campo.value.trim();

    if (!texto || botao.disabled) return;

    adicionarMensagem(texto, "usuario");

    // Guardar mensagem do usuário
    historico.push({
        role: "user",
        content: texto
    });

    campo.value = "";
    botao.disabled = true;

    const carregando = adicionarMensagem(
        "Estou pensando...",
        "bot"
    );

    try {
        const resposta = await conversar(texto);

        carregando.querySelector("p").textContent = resposta;

        // Guardar resposta da IA
        historico.push({
            role: "assistant",
            content: resposta
        });

        // Limitar o histórico
        if (historico.length > 12) {
            historico.splice(0, historico.length - 12);
        }

    } catch (erro) {
        carregando.querySelector("p").textContent =
            "Não consegui me conectar à inteligência artificial. Verifique o servidor e tente novamente.";

        // Retirar a pergunta que não foi respondida
        historico.pop();

    } finally {
        botao.disabled = false;
        campo.focus();
        mensagens.scrollTop = mensagens.scrollHeight;
    }
});
