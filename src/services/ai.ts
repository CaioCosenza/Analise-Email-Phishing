import { GoogleGenAI, Type } from "@google/genai";
import { AnalysisResponse, ThreatLevel } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || '' });

export async function analyzeContent(content: string): Promise<AnalysisResponse> {
  const prompt = `
    Analise o conteúdo a seguir (que pode ser o corpo de um e-mail, uma URL bruta ou uma mensagem de texto) em busca de phishing e ameaças de segurança.
    
    Conteúdo para analisar:
    """
    ${content}
    """
    
    Realize o seguinte:
    1. Identifique quaisquer URLs e analise os domínios, se presentes.
    2. Procure por gatilhos psicológicos (urgência, medo, curiosidade).
    3. Verifique se há sinais de alerta técnicos (spoofing, TLDs suspeitos, subdomínios estranhos).
    4. Forneça um nível de ameaça (LOW, MEDIUM, HIGH, CRITICAL).
    5. Explique precisamente por que é ou não suspeito.
    
    Retorne a análise em um formato JSON estruturado. Responda todos os campos de texto em PORTUGUÊS (Brasil).
  `;

  try {
    const result = await ai.models.generateContent({
      model: "gemini-3.1-pro-preview",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            threatLevel: { type: Type.STRING, enum: ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'] },
            summary: { type: Type.STRING },
            detectedPatterns: { type: Type.ARRAY, items: { type: Type.STRING } },
            explanation: { type: Type.STRING },
            redFlags: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  type: { type: Type.STRING, enum: ['psychological', 'technical', 'visual'] },
                  description: { type: Type.STRING },
                  severity: { type: Type.STRING, enum: ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'] },
                },
                required: ['type', 'description', 'severity']
              }
            },
            domainAnalysis: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  domain: { type: Type.STRING },
                  reputation: { type: Type.STRING },
                  isRegisteredRecently: { type: Type.BOOLEAN },
                  isKnownPhishing: { type: Type.BOOLEAN },
                  score: { type: Type.NUMBER }
                }
              }
            },
            recommendation: { type: Type.STRING }
          },
          required: ['threatLevel', 'summary', 'detectedPatterns', 'explanation', 'redFlags', 'recommendation']
        },
        tools: [{ googleSearch: {} }],
        toolConfig: { includeServerSideToolInvocations: true }
      }
    });

    return JSON.parse(result.text || '{}') as AnalysisResponse;
  } catch (error) {
    console.error("AI Analysis Error:", error);
    throw new Error("Failed to analyze content. Check your internet connection or API key.");
  }
}
