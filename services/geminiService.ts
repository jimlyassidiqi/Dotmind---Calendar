
import { GoogleGenAI, Type } from "@google/genai";
import { Reminder, Category } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export async function generateDaySummary(reminders: Reminder[]) {
  if (reminders.length === 0) return null;

  const prompt = `Based on these reminders for a single day, create a short abstract mood summary (max 10 words) and suggest a HEX color that represents the vibe of the day.
  Reminders: ${reminders.map(r => `${r.title} (${r.category})`).join(', ')}`;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            abstractMood: { type: Type.STRING, description: 'An abstract, poetic vibe of the day.' },
            suggestedColor: { type: Type.STRING, description: 'A HEX color code.' },
          },
          required: ['abstractMood', 'suggestedColor']
        },
      },
    });

    return JSON.parse(response.text.trim());
  } catch (error) {
    console.error("Gemini Error:", error);
    return null;
  }
}

export async function categorizeInput(text: string) {
  const prompt = `Analyze this task text: "${text}". Categorize it into one of: WORK, PERSONAL, URGENT, WELLNESS, or OTHER. Return only the category name.`;
  
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
    });
    
    const result = response.text.trim().toUpperCase();
    if (Object.values(Category).includes(result as Category)) {
      return result as Category;
    }
    return Category.OTHER;
  } catch (error) {
    return Category.OTHER;
  }
}
