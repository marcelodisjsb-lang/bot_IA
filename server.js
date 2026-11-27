
import express from "express";
import OpenAI from "openai";
import dotenv from "dotenv";

dotenv.config();

const app = express();

const client = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY
});

app.use(express.json({ limit: "20kb" }));

// Disponibilizar os arquivos do site
app.use(express.static("."));

// Rota da inteligência artificial
app.post("/api/chat", async (req, res) => {

    try {
        const { mensagem, historico = [] } = req.body;

        if (
            typeof mensagem !== "string" ||
            !mensagem.trim() ||
            mensagem.length > 2000
        ) {
            return res.status(400).json({
                erro: "Mensagem inválida."
            });
        }

        // Validar e limitar o histórico
        const mensagensValidas = Array.isArray(historico)
            ? historico
                .filter(item =>
                    item &&
                    ["user", "assistant"].includes(item.role) &&
                    typeof item.content === "string"
                )
                .slice(-12)
                .map(item => ({
                    role: item.role,
                    content: item.content.slice(0, 2000)
                }))
            : [];

        const resposta = await client.responses.create({

            model: "gpt-6-luna",

            instructions: `
Você é um assistente virtual inteligente,
educado, natural e prestativo.

Suas características:

1. Responda sempre em português do Brasil.
2. Entenda perguntas escritas de maneiras diferentes.
3. Explique assuntos de forma clara.
4. Ajude com programação, matemática,
   história, geografia, ciências e tecnologia.
5. Quando necessário, apresente exemplos.
6. Considere o histórico da conversa.
7. Não invente informações quando não souber.
8. Adapte o tamanho da resposta à pergunta.
9. Não repita a mesma resposta sem necessidade.
10. Converse naturalmente, sem parecer um robô.
11. Para assuntos escolares, explique de maneira
    adequada ao nível de um estudante.
`,

            input: mensagensValidas
        });

        res.json({
            resposta: resposta.output_text
        });

    } catch (erro) {

        console.error("Erro na IA:", erro);

        res.status(500).json({
            erro: "Ocorreu um erro ao consultar a inteligência artificial."
        });
    }
});

// Iniciar servidor
const PORTA = 3000;

app.listen(PORTA, () => {
    console.log(`Mini Chat IA rodando em http://localhost:${PORTA}`);
});
