export enum DifficultyLevel {
  ABC = "ABC (零基础入门)",
  CET4 = "CET-4 (大学英语四级)",
  CET6 = "CET-6 (大学英语六级)",
  IELTS = "IELTS (雅思核心词汇)",
  GRE = "GRE (考研/高阶词汇)"
}

export interface Question {
  id: string;
  word: string;
  phonetic: string;
  correctMeaning: string;
  options: string[]; // 4 options including correctMeaning
  exampleSentence: string;
  exampleTranslation: string;
}

export interface QuizSettings {
  level: DifficultyLevel;
  count: number;
}

export interface UserAnswer {
  questionId: string;
  selectedOption: string;
  isCorrect: boolean;
  timeTaken: number;
}

export interface QuizSession {
  questions: Question[];
  answers: UserAnswer[];
  status: 'loading' | 'playing' | 'review' | 'completed';
  startTime: number;
}

export interface AnalysisResult {
  score: number;
  grade: string;
  feedback: string;
  strengths: string[];
  weaknesses: string[];
}
