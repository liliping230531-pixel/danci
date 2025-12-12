import { GoogleGenAI, Type } from "@google/genai";
import { DifficultyLevel, Question, AnalysisResult, UserAnswer } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const modelName = "gemini-2.5-flash";

export const generateQuiz = async (level: DifficultyLevel, count: number): Promise<Question[]> => {
  const prompt = `Generate a vocabulary quiz for level: ${level}. 
  Create exactly ${count} distinct multiple-choice questions.
  The 'options' array must contain 4 strings in Simplified Chinese: 1 correct meaning and 3 plausible distractors (wrong meanings).
  The 'correctMeaning' must be in Simplified Chinese and match exactly one of the strings in 'options'.
  The 'exampleTranslation' must be in Simplified Chinese.
  Return plain JSON.`;

  const response = await ai.models.generateContent({
    model: modelName,
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            id: { type: Type.STRING },
            word: { type: Type.STRING },
            phonetic: { type: Type.STRING },
            correctMeaning: { type: Type.STRING, description: "The correct definition in Simplified Chinese" },
            options: { 
              type: Type.ARRAY, 
              items: { type: Type.STRING },
              description: "Array of 4 definitions in Chinese (1 correct, 3 wrong)" 
            },
            exampleSentence: { type: Type.STRING, description: "An example sentence in English using the word" },
            exampleTranslation: { type: Type.STRING, description: "Simplified Chinese translation of the example sentence" }
          },
          required: ["id", "word", "phonetic", "correctMeaning", "options", "exampleSentence", "exampleTranslation"]
        }
      }
    }
  });

  const text = response.text;
  if (!text) throw new Error("No data returned from AI");
  
  return JSON.parse(text) as Question[];
};

export const gradePronunciation = async (word: string, audioBase64: string): Promise<{ score: number, feedback: string }> => {
  const prompt = `Listen to this audio pronunciation of the English word "${word}". 
  Rate the pronunciation from 0 to 100.
  Provide a very brief, helpful tip (max 1 sentence) on how to improve in Simplified Chinese.
  Return JSON.`;

  const response = await ai.models.generateContent({
    model: modelName,
    contents: {
      parts: [
        { text: prompt },
        { 
          inlineData: {
            mimeType: "audio/webm;codecs=opus",
            data: audioBase64
          }
        }
      ]
    },
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          score: { type: Type.NUMBER },
          feedback: { type: Type.STRING }
        }
      }
    }
  });

  const text = response.text;
  if (!text) return { score: 0, feedback: "无法分析音频" };
  return JSON.parse(text);
};

export const analyzePerformance = async (questions: Question[], answers: UserAnswer[]): Promise<AnalysisResult> => {
  const correctCount = answers.filter(a => a.isCorrect).length;
  const total = answers.length;
  const score = total === 0 ? 0 : Math.round((correctCount / total) * 100);

  const mistakes = answers.filter(a => !a.isCorrect).map(a => {
    const q = questions.find(q => q.id === a.questionId);
    return { word: q?.word, correct: q?.correctMeaning, selected: a.selectedOption };
  });

  const prompt = `The user took a vocab quiz. Score: ${score}/100.
  Mistakes: ${JSON.stringify(mistakes.slice(0, 10))}.
  Provide a motivational summary analysis in Simplified Chinese.
  1. Assign a generic 'Grade' (S, A, B, C, D).
  2. Brief feedback paragraph in Chinese.
  3. List likely strengths (based on implied difficulty) in Chinese.
  4. List weaknesses or areas to improve in Chinese.
  Return JSON.`;

  const response = await ai.models.generateContent({
    model: modelName,
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          score: { type: Type.NUMBER },
          grade: { type: Type.STRING },
          feedback: { type: Type.STRING },
          strengths: { type: Type.ARRAY, items: { type: Type.STRING } },
          weaknesses: { type: Type.ARRAY, items: { type: Type.STRING } }
        }
      }
    }
  });

   const text = response.text;
   if (!text) throw new Error("Analysis failed");
   const result = JSON.parse(text);
   return { ...result, score };
};
