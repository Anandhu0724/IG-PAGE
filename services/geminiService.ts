import { GoogleGenAI } from "@google/genai";

const apiKey = process.env.API_KEY || '';
const ai = new GoogleGenAI({ apiKey });

export const enhanceText = async (currentText: string, context: string): Promise<string> => {
  if (!apiKey) {
    console.warn("No API Key provided for Gemini.");
    return currentText;
  }

  try {
    const prompt = `
      You are an expert content editor for a tech community Interest Group (IG) page.
      
      Context: ${context}
      
      Current Draft: "${currentText}"
      
      Task: Rewrite and improve the draft above to be more professional, inspiring, and concise. 
      Keep the tone encouraging for students and learners. 
      Return ONLY the improved text, no explanations or quotes.
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });

    return response.text?.trim() || currentText;
  } catch (error) {
    console.error("Gemini enhancement failed:", error);
    return currentText;
  }
};

export const generateCareerPaths = async (igName: string): Promise<string[]> => {
  if (!apiKey) return [];
  
  try {
     const prompt = `List 5 common job titles or career paths for a "${igName}" interest group. Return only the job titles as a comma-separated list.`;
     
     const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });
    
    const text = response.text || "";
    return text.split(',').map(s => s.trim()).filter(s => s.length > 0);
  } catch (error) {
    console.error("Gemini generation failed:", error);
    return [];
  }
}

export interface SearchResult {
  title: string;
  url: string;
}

export const findRelatedResources = async (topic: string): Promise<SearchResult[]> => {
  if (!apiKey) return [];

  try {
    const prompt = `Find 3 high-quality, recent, and popular blog posts, tutorials, or articles specifically about "${topic}" for students and beginners.`;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        tools: [{ googleSearch: {} }],
      }
    });

    const chunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks;
    const results: SearchResult[] = [];

    if (chunks) {
      for (const chunk of chunks) {
        if (chunk.web?.uri && chunk.web?.title) {
          results.push({
            title: chunk.web.title,
            url: chunk.web.uri
          });
        }
      }
    }

    // Deduplicate based on URL
    const uniqueResults = Array.from(new Map(results.map(item => [item.url, item])).values());
    return uniqueResults.slice(0, 5); // Return top 5 max
  } catch (error) {
    console.error("Gemini search failed:", error);
    return [];
  }
};