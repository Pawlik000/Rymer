import { GoogleGenAI, Chat, Type } from "@google/genai";
import type { RhymeWithExplanation } from '../types';

const API_KEY = process.env.API_KEY;

if (!API_KEY) {
  throw new Error("API_KEY environment variable not set");
}

const ai = new GoogleGenAI({ apiKey: API_KEY });

export const findRhymes = async (word: string, language: string): Promise<RhymeWithExplanation[]> => {
  if (!word.trim()) return [];
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-pro',
      contents: `Find 10 creative rhymes for the word "${word}". For each rhyme, provide a brief explanation of why it fits (e.g., "perfect rhyme," "slant rhyme," "thematic connection"). Include perfect rhymes, near rhymes (slant rhymes), and words that are semantically related or have similar ending sounds. Draw inspiration from literature, quotes, and aphorisms to provide meaningful and poetic suggestions. The results can be single words or short, relevant phrases. Generate the rhymes and explanations in ${language}.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            rhymes: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  rhyme: { type: Type.STRING, description: "The rhyming word or phrase." },
                  explanation: { type: Type.STRING, description: "A brief explanation of the rhyme type or connection." }
                },
                required: ["rhyme", "explanation"]
              }
            },
          },
          required: ["rhymes"],
        },
      },
    });

    const jsonText = response.text.trim();
    const result = JSON.parse(jsonText);
    return result.rhymes || [];
  } catch (error) {
    console.error("Error finding rhymes:", error);
    return [];
  }
};

export const generateNextSentence = async (currentText: string, language: string, theme?: string): Promise<string> => {
  if (!currentText.trim()) return "";
  try {
    const themeInstruction = theme ? `The generated text should also incorporate the theme of "${theme}".` : '';
    const response = await ai.models.generateContent({
        model: 'gemini-2.5-pro',
        contents: `You are a poetic assistant. Given the following text, write a fuller, more descriptive, and meaningful rhyming line or couplet to continue it. The new text should feel like a substantial continuation of the theme and tone, enriching the original piece. ${themeInstruction} Draw inspiration from quotes, aphorisms, and classic literature. Provide only the new, generated text. The response must be in ${language}.\n\nText:\n"${currentText}"`
    });
    return response.text.trim();
  } catch (error) {
    console.error("Error generating next sentence:", error);
    return "Error generating sentence.";
  }
};

export const generateSentencesForRhyme = async (contextText: string, rhyme: string, language: string, theme?: string): Promise<string[]> => {
    if (!rhyme.trim()) return [];
    try {
        const themeInstruction = theme ? `The sentences you generate should be about the theme of "${theme}".` : '';
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-pro',
            contents: `You are a poetic assistant. The user has written the following text:\n\n"${contextText}"\n\nThey have chosen the word "${rhyme}" to use as a rhyme. ${themeInstruction} Your task is to generate three distinct, complete, and meaningful sentences that incorporate the word "${rhyme}" and could serve as a continuation of the user's text. Generate the three sentences in ${language}.`,
            config: {
                responseMimeType: "application/json",
                responseSchema: {
                    type: Type.OBJECT,
                    properties: {
                        sentences: {
                            type: Type.ARRAY,
                            items: { type: Type.STRING },
                            description: "An array of three distinct sentences incorporating the rhyme."
                        },
                    },
                    required: ["sentences"],
                },
            },
        });

        const jsonText = response.text.trim();
        const result = JSON.parse(jsonText);
        return result.sentences || [];

    } catch (error) {
        console.error("Error generating sentences for rhyme:", error);
        return ["Error generating sentences."];
    }
};


export const createChatSession = (): Chat => {
    return ai.chats.create({
        model: 'gemini-2.5-flash',
        config: {
            systemInstruction: 'You are a friendly and helpful AI assistant named Spark. You are here to help users with their questions and provide creative inspiration.',
        },
    });
};