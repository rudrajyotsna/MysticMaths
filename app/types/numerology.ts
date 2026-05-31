export type ReadingCategory = 'career' | 'relationship' | 'health' | 'wealth' | 'general';

export type NumerologyProfile = {
  lifePath: number;
  birthday: number;
  expression: number;
  soulUrge: number;
  personality: number;
  personalYear: number;
  personalMonth: number;
};

export type ReadingRequest = {
  fullName: string;
  preferredName?: string;
  dateOfBirth: string;
  category: ReadingCategory;
  question: string;
  conversationHistory?: Array<{ role: 'user' | 'assistant'; content: string }>;
};
