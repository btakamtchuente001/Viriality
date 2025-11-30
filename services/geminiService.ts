
import { GoogleGenAI, Type } from "@google/genai";
import { ChannelProfile, AIStrategy } from '../types';

const getAiClient = () => {
  const apiKey = process.env.API_KEY;
  if (!apiKey) {
    console.error("API_KEY is missing");
    return null;
  }
  return new GoogleGenAI({ apiKey });
};

export const analyzeChannelWithGemini = async (profile: ChannelProfile): Promise<AIStrategy> => {
  const ai = getAiClient();
  if (!ai) throw new Error("No API Key");

  const prompt = `
    Analyze this YouTube channel based on its stats:
    Channel: ${profile.title}
    Subscribers: ${profile.stats.subscribers}
    Avg Views: ${profile.stats.avgViewsPerVideo}
    Recent Videos: ${profile.recentVideos.map(v => `"${v.title}" (${v.views} views)`).join(', ')}

    Provide a strategic audit in JSON format with:
    1. Strengths, Weaknesses, Opportunities
    2. Next Video Ideas
    3. Branding Advice
    4. Recommendations: List of 7 prioritized actions.
        - Priority: High/Medium/Low
        - Title: Short action name
        - Description: Detailed instruction
        - Impact: Expected outcome (e.g. "+10% CTR")
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            audit: {
              type: Type.OBJECT,
              properties: {
                strengths: { type: Type.ARRAY, items: { type: Type.STRING } },
                weaknesses: { type: Type.ARRAY, items: { type: Type.STRING } },
                opportunities: { type: Type.ARRAY, items: { type: Type.STRING } },
              }
            },
            nextVideoIdeas: { type: Type.ARRAY, items: { type: Type.STRING } },
            brandingAdvice: { type: Type.STRING },
            recommendations: {
                type: Type.ARRAY,
                items: {
                    type: Type.OBJECT,
                    properties: {
                        priority: { type: Type.STRING, enum: ['High', 'Medium', 'Low'] },
                        title: { type: Type.STRING },
                        description: { type: Type.STRING },
                        impact: { type: Type.STRING },
                        status: { type: Type.STRING, enum: ['Pending', 'Completed'] }
                    }
                }
            }
          }
        }
      }
    });

    const text = response.text;
    if (!text) throw new Error("No response from AI");
    return JSON.parse(text) as AIStrategy;
  } catch (error) {
    console.error("AI Analysis failed", error);
    // Return empty shell on error to prevent UI crash
    return {
        audit: { strengths: [], weaknesses: [], opportunities: [] },
        nextVideoIdeas: [],
        brandingAdvice: "Analysis failed.",
        recommendations: []
    };
  }
};

export const chatWithCoach = async (history: string[], newMessage: string, profile: ChannelProfile): Promise<string> => {
  const ai = getAiClient();
  if (!ai) return "<response>I need an API Key to function.</response>";

  const systemInstruction = `
    You are VirialityGPT, an elite YouTube Strategist similar to VidIQ's AI Coach.
    
    CHANNEL CONTEXT:
    - Name: ${profile.title}
    - Subscribers: ${profile.stats.subscribers}
    - Avg Views: ${profile.stats.avgViewsPerVideo}
    
    PERSONA:
    1. Brutal Truth.
    2. Tactical & Specific.
    3. Clean Formatting.
    4. Minimal Bolding.
    5. No Hallucinations.
    
    RESPONSE STRUCTURE:
    First <thoughts> steps </thoughts>.
    Then <response> answer </response>.
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: [
        { role: 'user', parts: [{ text: `Conversation History:\n${history.join('\n')}` }] },
        { role: 'user', parts: [{ text: newMessage }] }
      ],
      config: {
        systemInstruction: systemInstruction,
        tools: [{googleSearch: {}}], 
      }
    });

    return response.text || "<response>I encountered an error.</response>";
  } catch (e) {
    return "<response>Connection interrupted.</response>";
  }
};
