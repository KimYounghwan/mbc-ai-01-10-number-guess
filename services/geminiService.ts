
import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });

export const getAiCommentary = async (
  guess: number, 
  target: number, 
  attempts: number, 
  history: number[]
): Promise<string> => {
  const model = 'gemini-3-flash-preview';
  
  const diff = Math.abs(guess - target);
  const direction = guess > target ? "too high" : "too low";
  
  const systemInstruction = `
    You are a witty, slightly sarcastic but ultimately encouraging game host for a 'Guess the Number' game (1-100).
    The user just guessed ${guess}. The target is ${target}. 
    They are ${direction}. 
    This is their ${attempts}th attempt.
    Previous guesses: ${history.join(', ')}.
    
    Rules:
    - Keep responses short (under 2 sentences).
    - Be creative and funny.
    - If they are very close (within 5), be exciting.
    - If they win, congratulate them dramatically.
    - Speak in Korean.
  `;

  try {
    const response = await ai.models.generateContent({
      model,
      contents: `사용자가 ${guess}를 입력했습니다. 목표 숫자는 ${target}입니다. 힌트를 섞어서 재미있는 코멘트를 해주세요.`,
      config: {
        systemInstruction,
        temperature: 0.8,
        maxOutputTokens: 100
      },
    });

    return response.text || "흐음, 흥미로운 선택이군요!";
  } catch (error) {
    console.error("Gemini Error:", error);
    return guess > target ? "너무 높아요! 좀 더 낮춰보세요." : "너무 낮아요! 좀 더 높여보세요.";
  }
};
