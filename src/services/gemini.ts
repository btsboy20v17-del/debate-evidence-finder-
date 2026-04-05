
import { GoogleGenAI, Type } from "@google/genai";
import { DebateResponse, Evidence } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export async function getDebateEvidence(query: string): Promise<DebateResponse> {
  const model = "gemini-3-flash-preview";
  
  const systemInstruction = `
    You are an AI Debate Evidence Finder. Your goal is to provide debaters with high-quality, verified evidence.
    
    CRITICAL INSTRUCTIONS:
    1. Use the googleSearch tool to find real-time statistics, quotes, and facts.
    2. Perform "Multi-Query Expansion": internally search for multiple angles of the query (e.g., if the topic is "Universal Basic Income", search for economic impact, social impact, and pilot study results).
    3. Re-rank the evidence: prioritize peer-reviewed studies, government reports, and reputable news organizations.
    4. Format the output as a JSON object matching the DebateResponse interface.
    
    The JSON structure should be:
    {
      "summary": "A concise 2-3 sentence overview of the evidence found.",
      "evidence": [
        {
          "id": "unique-id",
          "type": "statistic" | "quote" | "fact",
          "content": "The specific evidence text.",
          "source": "Name of the source (e.g., Pew Research Center)",
          "url": "Direct link to the source if available",
          "relevanceScore": 0-100
        }
      ],
      "suggestedRebuttals": ["List of 2-3 potential counter-arguments or follow-up points"]
    }
  `;

  const response = await ai.models.generateContent({
    model,
    contents: `Find evidence for: ${query}`,
    config: {
      systemInstruction,
      tools: [{ googleSearch: {} }],
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          summary: { type: Type.STRING },
          evidence: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                id: { type: Type.STRING },
                type: { type: Type.STRING, enum: ["statistic", "quote", "fact"] },
                content: { type: Type.STRING },
                source: { type: Type.STRING },
                url: { type: Type.STRING },
                relevanceScore: { type: Type.NUMBER }
              },
              required: ["id", "type", "content", "source", "relevanceScore"]
            }
          },
          suggestedRebuttals: {
            type: Type.ARRAY,
            items: { type: Type.STRING }
          }
        },
        required: ["summary", "evidence"]
      }
    }
  });

  try {
    const data = JSON.parse(response.text || "{}");
    // Extract URLs from grounding metadata if they are missing in the JSON
    const groundingChunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks;
    if (groundingChunks && data.evidence) {
      data.evidence = data.evidence.map((ev: Evidence, index: number) => {
        if (!ev.url && groundingChunks[index]?.web?.uri) {
          ev.url = groundingChunks[index].web.uri;
        }
        return ev;
      });
    }
    return data as DebateResponse;
  } catch (e) {
    console.error("Failed to parse Gemini response", e);
    throw new Error("Failed to retrieve structured evidence.");
  }
}
