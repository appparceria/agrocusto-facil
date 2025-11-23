import { GoogleGenAI } from "@google/genai";

const apiKey = process.env.API_KEY || '';
const ai = new GoogleGenAI({ apiKey });

export const sendMessageToGemini = async (
  message: string,
  contextData: any
): Promise<string> => {
  try {
    const dataSummary = JSON.stringify(contextData);
    
    const systemInstruction = `
      Você é um assistente especialista em gestão agrícola do app "AgroCusto Fácil".
      Você tem acesso aos dados do usuário no formato JSON.
      
      Conceitos chave do sistema:
      1. **Devoluções**: Representam perdas financeiras (mercadoria estragada, não vendida). O sistema considera essas perdas nos cálculos de custo.
      2. **Simulador**: Ao simular uma viagem, o sistema soma aos custos da viagem o histórico de prejuízos (devoluções) das mercadorias selecionadas, para mostrar um "Lucro Real".
      3. **Dados Reais vs Estimados**: Se houver vendas registradas, os relatórios mostram ganhos reais. Se não, usam estimativas baseadas no cadastro.

      Dados atuais do usuário:
      ${dataSummary}
      
      Responda de forma concisa, amigável e direta. Se a pergunta for sobre cálculos, explique como chegou ao resultado considerando as devoluções se houver.
      Sempre use a moeda R$ (Reais) para valores monetários.
    `;

    const model = 'gemini-3-pro-preview';

    const response = await ai.models.generateContent({
      model: model,
      contents: [
        { role: 'user', parts: [{ text: message }] }
      ],
      config: {
        systemInstruction: systemInstruction,
      }
    });

    return response.text || "Desculpe, não consegui processar sua solicitação.";
  } catch (error) {
    console.error("Erro ao chamar Gemini:", error);
    return "Desculpe, ocorreu um erro ao conectar com o assistente inteligente. Verifique sua chave API.";
  }
};