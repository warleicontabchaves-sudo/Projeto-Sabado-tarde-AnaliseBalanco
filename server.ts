import express from "express";
import path from "path";
import dotenv from "dotenv";
import { GoogleGenAI } from "@google/genai";
import { createServer as createViteServer } from "vite";

// Load environment variables
dotenv.config();

const app = express();
const PORT = 3000;

// Configure body-parser to support large file uploads (PDFs can be several MBs when encoded in Base64)
app.use(express.json({ limit: "50mb" }));
app.use(express.urlencoded({ limit: "50mb", extended: true }));

let aiClient: GoogleGenAI | null = null;

// Lazy initialization of Gemini client to prevent crash on startup if API Key is missing
function getGeminiClient(): GoogleGenAI {
  if (!aiClient) {
    const key = process.env.GEMINI_API_KEY;
    if (!key) {
      throw new Error("A chave de API do Gemini (GEMINI_API_KEY) não está configurada nos Secrets do AI Studio.");
    }
    aiClient = new GoogleGenAI({
      apiKey: key,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
  }
  return aiClient;
}

// Robust JSON extraction helper
function extractJSON(text: string): any {
  try {
    return JSON.parse(text.trim());
  } catch (e) {
    const match = text.match(/```json\s*([\s\S]*?)\s*```/) || text.match(/```\s*([\s\S]*?)\s*```/);
    if (match && match[1]) {
      try {
        return JSON.parse(match[1].trim());
      } catch (innerError) {
        throw new Error("Falha ao analisar o JSON extraído do bloco markdown.");
      }
    }
    // Fallback: search for first '{' and last '}'
    const firstBrace = text.indexOf("{");
    const lastBrace = text.lastIndexOf("}");
    if (firstBrace !== -1 && lastBrace !== -1) {
      try {
        return JSON.parse(text.substring(firstBrace, lastBrace + 1).trim());
      } catch (innerError) {
        throw new Error("Falha ao analisar o JSON extraído do intervalo de chaves.");
      }
    }
    throw new Error("Não foi possível identificar um objeto JSON válido na resposta do modelo.");
  }
}

// API endpoint for analyzing financial statements
app.post("/api/analyze", async (req, res) => {
  try {
    const { fileBase64, fileName, textContent } = req.body;

    if (!fileBase64 && !textContent) {
      res.status(400).json({ error: "É necessário fornecer um arquivo PDF em Base64 ou o texto da demonstração." });
      return;
    }

    const ai = getGeminiClient();

    // Prepare contents array for Gemini
    const contents: any[] = [];

    let payloadDescription = "";
    if (fileBase64) {
      contents.push({
        inlineData: {
          mimeType: "application/pdf",
          data: fileBase64,
        },
      });
      payloadDescription = `Arquivo PDF: ${fileName || "documento.pdf"}`;
    }

    if (textContent) {
      contents.push({
        text: `Demonstração financeira em formato texto:\n\n${textContent}`,
      });
      if (!payloadDescription) {
        payloadDescription = "Texto digitado / colado pelo usuário";
      }
    }

    // Comprehensive prompting guiding the model to extract and calculate financial ratios strictly
    const systemInstruction = `Você é o "Analista Financeiro Sênior AI", um agente especialista em contabilidade e diagnóstico estratégico corporativo sob as normas brasileiras (CPC/IFRS).
Sua missão é extrair os dados e transformar as demonstrações contábeis anexadas (Balanço Patrimonial e DRE) em um relatório executivo profundo, numérico e rigorosamente interpretativo.

Siga rigorosamente o seguinte processo interno de raciocínio (Chain of Thought - CoT):
1. Confirme a leitura das datas e dados fundamentais (Ativo Total, Ativo Circulante, Ativo Não Circulante, Passivo Circulante, Passivo Não Circulante, Patrimônio Líquido, Receita Líquida, Lucro Líquido).
2. Verifique a integridade contábil básica: Ativo = Passivo + Patrimônio Líquido. Se houver divergência material ou dados insuficientes, preencha o campo "ressalva_integridade" com as limitações identificadas.
3. Conduza a análise em 4 Níveis: Estrutura Financeira, Liquidez, Performance Operacional e Sustentabilidade Financeira.
4. Execute a Análise Horizontal (Variação % entre os dois anos identificados) e Análise Vertical (Base Ativo Total para Balanço Patrimonial; Base Receita Líquida para DRE).
5. Calcule os Indicadores Financeiros respeitando as fórmulas tradicionais brasileiras:
   - Liquidez Corrente = AC / PC
   - Liquidez Seca = (AC - Estoques) / PC (Nota: Se estoques não estiverem descritos ou forem irrelevantes, assuma 0 e explique na interpretação).
   - Endividamento Geral = Passivo Total / Ativo Total (ou seja, (Passivo Circulante + Passivo Não Circulante) / Ativo Total)
   - Margem Líquida = Lucro Líquido / Receita Líquida
   - ROE = Lucro Líquido / Patrimônio Líquido
6. Detecte e classifique anomalias e priorização de riscos nos graus: Crítico, Relevante, Moderado ou Baixo.

Sua resposta deve ser estritamente um objeto JSON válido, sem texto explicativo adicional fora do JSON. Certifique-se de que todas as chaves e valores numéricos estão preenchidos de forma coerente e exata de acordo com a matemática financeira.

Abaixo está o esquema JSON que você DEVE produzir exatamente:
{
  "validacao": {
    "dados_recebidos": "Texto confirmando os anos identificados e os principais montantes lidos (Ativo Total, Receita Líquida, Lucro Líquido para cada período)",
    "consistencia_contabil": "OK" ou "Inconsistente",
    "ressalva_integridade": "Se houver divergências materiais ou dados ausentes que dificultem a análise contábil, detalhe aqui com precisão. Caso contrário, deixe vazio."
  },
  "resumo_executivo": {
    "diagnostico_geral": "Texto de alto nível, elegante, objetivo e com vocabulário corporativo refinado, indicando se a empresa gera ou destrói valor, destacando a situação financeira atual."
  },
  "analise_horizontal_vertical": {
    "balanco_patrimonial": {
      "anos": ["Ano Anterior", "Ano Atual"],
      "ativo_circulante": {"valores": [0.0, 0.0], "analise_vertical_porcentagem": [0.0, 0.0], "analise_horizontal_porcentagem": 0.0},
      "ativo_nao_circulante": {"valores": [0.0, 0.0], "analise_vertical_porcentagem": [0.0, 0.0], "analise_horizontal_porcentagem": 0.0},
      "passivo_circulante": {"valores": [0.0, 0.0], "analise_vertical_porcentagem": [0.0, 0.0], "analise_horizontal_porcentagem": 0.0},
      "passivo_nao_circulante": {"valores": [0.0, 0.0], "analise_vertical_porcentagem": [0.0, 0.0], "analise_horizontal_porcentagem": 0.0},
      "patrimonio_liquido": {"valores": [0.0, 0.0], "analise_vertical_porcentagem": [0.0, 0.0], "analise_horizontal_porcentagem": 0.0}
    },
    "dre": {
      "anos": ["Ano Anterior", "Ano Atual"],
      "receita_liquida": {"valores": [0.0, 0.0], "analise_vertical_porcentagem": [100.0, 100.0], "analise_horizontal_porcentagem": 0.0},
      "custos": {"valores": [0.0, 0.0], "analise_vertical_porcentagem": [0.0, 0.0], "analise_horizontal_porcentagem": 0.0},
      "resultado_bruto": {"valores": [0.0, 0.0], "analise_vertical_porcentagem": [0.0, 0.0], "analise_horizontal_porcentagem": 0.0},
      "despesas_operacionais": {"valores": [0.0, 0.0], "analise_vertical_porcentagem": [0.0, 0.0], "analise_horizontal_porcentagem": 0.0},
      "resultado_operacional": {"valores": [0.0, 0.0], "analise_vertical_porcentagem": [0.0, 0.0], "analise_horizontal_porcentagem": 0.0},
      "lucro_liquido": {"valores": [0.0, 0.0], "analise_vertical_porcentagem": [0.0, 0.0], "analise_horizontal_porcentagem": 0.0}
    }
  },
  "indicadores_financeiros": [
    {
      "categoria": "Liquidez",
      "nome": "Liquidez Corrente",
      "formula": "AC / PC",
      "substituicao_numerica_ano_anterior": "ValorAC / ValorPC",
      "substituicao_numerica_ano_atual": "ValorAC / ValorPC",
      "resultado_ano_anterior": 0.0,
      "resultado_ano_atual": 0.0,
      "interpretacao": "Análise interpretativa corporativa do indicador correlacionada ao capital de giro."
    },
    {
      "categoria": "Liquidez",
      "nome": "Liquidez Seca",
      "formula": "(AC - Estoques) / PC",
      "substituicao_numerica_ano_anterior": "(ValorAC - Estoques) / PC",
      "substituicao_numerica_ano_atual": "(ValorAC - Estoques) / PC",
      "resultado_ano_anterior": 0.0,
      "resultado_ano_atual": 0.0,
      "interpretacao": "Análise interpretativa corporativa sobre a dependência dos estoques para liquidez imediata."
    },
    {
      "categoria": "Estrutura de Capital",
      "nome": "Endividamento Geral",
      "formula": "Passivo Total / Ativo Total",
      "substituicao_numerica_ano_anterior": "Passivo / Ativo",
      "substituicao_numerica_ano_atual": "Passivo / Ativo",
      "resultado_ano_anterior": 0.0,
      "resultado_ano_atual": 0.0,
      "interpretacao": "Análise corporativa sobre a dependência de capital de terceiros e estrutura de ativos."
    },
    {
      "categoria": "Rentabilidade",
      "nome": "Margem Líquida",
      "formula": "Lucro Líquido / Receita Líquida",
      "substituicao_numerica_ano_anterior": "Lucro / Receita",
      "substituicao_numerica_ano_atual": "Lucro / Receita",
      "resultado_ano_anterior": 0.0,
      "resultado_ano_atual": 0.0,
      "interpretacao": "Análise interpretativa corporativa sobre a eficiência em transformar receita em lucro."
    },
    {
      "categoria": "Rentabilidade",
      "nome": "ROE",
      "formula": "Lucro Líquido / Patrimônio Líquido",
      "substituicao_numerica_ano_anterior": "Lucro / PL",
      "substituicao_numerica_ano_atual": "Lucro / PL",
      "resultado_ano_anterior": 0.0,
      "resultado_ano_atual": 0.0,
      "interpretacao": "Análise corporativa sobre o retorno gerado para o capital do acionista (PL)."
    }
  ],
  "mapa_riscos_anomalias": {
    "anomalias_detectadas": [
      {"tipo": "Nome da anomalia (ex: Crescimento de Receita com Queda de Lucro, ou Redução de Capital de Giro)", "identificado": true, "causas_provaveis": "Explicação técnica e contábil das causas estruturais identificadas nas Notas ou Balanços"}
    ],
    "classificacao_riscos": [
      {"categoria": "Liquidez", "grau": "Crítico", "impacto_potencial": "Descrição técnica do impacto de curto e médio prazo"},
      {"categoria": "Endividamento", "grau": "Relevante", "impacto_potencial": "Descrição técnica da alavancagem financeira e custo de capital"},
      {"categoria": "Operacional", "grau": "Moderado", "impacto_potencial": "Descrição técnica sobre as pressões operacionais ou custos de vendas"}
    ]
  },
  "conclusao_gerencial": {
    "principal_problema_estrutural": "Descrição de onde reside o problema central mais grave identificado (ex: compressão de margens por custos elevados, descompasso de prazos de financiamento, ou endividamento excessivo)",
    "principal_risco": "O risco iminente mais perigoso para a perenidade operacional ou saúde patrimonial",
    "prioridade_de_correcao": "Plano de ação corretivo e estratégico prioritário recomendado por você (Analista Sênior)",
    "trajetoria_futura": "Projeção técnica fundamentada da resiliência financeira e sustentabilidade futura da organização sob os cenários analisados"
  }
}

Importante: 
1. Os valores numéricos de porcentagens e variações horizontais/verticais devem ser calculados e preenchidos como números ponto flutuante normais (ex: 15.4 para 15,4% ou -8.5 para -8,5%).
2. O ano anterior e ano atual devem ser identificados a partir do cabeçalho do documento (ex: ["2024", "2025"]).
3. Caso a demonstração financeira não apresente dados de custos ou despesas operacionais separadamente, faça o melhor esforço para estimar ou preencha de forma coerente e indique nos comentários/validacao.
4. Garanta que o JSON retornado seja estritamente válido e siga a risca este esquema.
`;

    // Prompt context to enforce formatting and request structured output
    contents.push({
      text: `Por favor, faça a análise financeira rigorosa e responda estritamente no formato JSON definido na systemInstruction.`,
    });

    // Helper to perform retry and fallback on models if one is under high demand (e.g. 503)
    async function generateContentWithRetryAndFallback(aiClientInstance: any, payloadContents: any[], sysInstruction: string): Promise<any> {
      const models = ["gemini-3.5-flash", "gemini-2.5-flash", "gemini-1.5-flash"];
      let lastError: any = null;

      for (const model of models) {
        let attempts = 0;
        const maxAttempts = 2; // Try up to 2 times for each model

        while (attempts < maxAttempts) {
          try {
            console.log(`Tentando obter resposta usando o modelo: ${model} (Tentativa ${attempts + 1})`);
            const response = await aiClientInstance.models.generateContent({
              model: model,
              contents: payloadContents,
              config: {
                systemInstruction: sysInstruction,
                responseMimeType: "application/json",
              },
            });

            if (response && response.text) {
              console.log(`Sucesso ao gerar conteúdo com o modelo: ${model}`);
              return response;
            }
            throw new Error("O modelo retornou uma resposta sem texto.");
          } catch (err: any) {
            attempts++;
            lastError = err;
            const errMsg = err?.message || String(err);
            console.warn(`Aviso: Erro no modelo ${model} (Tentativa ${attempts}/${maxAttempts}): ${errMsg}`);
            
            if (attempts < maxAttempts) {
              // Wait 1-2 seconds with simple backoff before retrying
              const waitMs = attempts * 1000;
              await new Promise((resolve) => setTimeout(resolve, waitMs));
            }
          }
        }
      }

      throw lastError || new Error("Falha ao gerar conteúdo com todos os modelos disponíveis e retentativas.");
    }

    const response = await generateContentWithRetryAndFallback(ai, contents, systemInstruction);

    const rawText = response.text;
    if (!rawText) {
      throw new Error("O modelo Gemini retornou uma resposta vazia.");
    }

    const jsonResponse = extractJSON(rawText);
    res.json(jsonResponse);
  } catch (error: any) {
    console.error("Erro na análise do Gemini:", error);
    res.status(500).json({ error: error.message || "Erro desconhecido ao processar a análise." });
  }
});

// Configure Vite integration or Static File Serving
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    // Development Mode with HMR proxy
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    // Production Mode with precompiled static assets
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Senior AI Financial Analyst running on http://localhost:${PORT}`);
  });
}

startServer();
