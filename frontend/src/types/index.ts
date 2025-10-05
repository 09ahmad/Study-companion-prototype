export interface Document {
  id: string;
  title: string;
  uploadedAt: string;
  totalChunks: number;
}

export interface ChatMessage {
  id: string;
  question: string;
  answer: string;
  documentIds: string[];
  relevantChunks: RelevantChunk[];
  timestamp: string;
}

export interface RelevantChunk {
  content: string;
  documentTitle: string;
  similarity: number;
}

export interface QuizQuestion {
  type: 'mcq' | 'fill_blank' | 'true_false';
  question: string;
  options?: string[];
  correct?: string;
  answer?: string;
  explanation: string;
  topic: string;
  difficulty?: 'easy' | 'medium' | 'hard';
}

export interface Quiz {
  id: string;
  questions: QuizQuestion[];
  documentIds: string[];
  createdAt: string;
  totalQuestions: number;
}

export interface QuizResult {
  quizId: string;
  score: number;
  correctAnswers: number;
  totalQuestions: number;
  detailedResults: QuizResultDetail[];
  weakTopics: string[];
  topicPerformance: Record<string, { correct: number; total: number }>;
  submittedAt: string;
}

export interface QuizResultDetail {
  questionIndex: number;
  question: string;
  userAnswer: string;
  correctAnswer: string;
  isCorrect: boolean;
  explanation: string;
  topic: string;
}

export interface AdaptiveContent {
  simplifiedExplanation: string;
  analogies: string[];
  practiceQuestions: string[];
  visualDescription: string;
}

export interface KnowledgeNode {
  id: string;
  label: string;
  type: string;
  topic: string;
}

export interface KnowledgeEdge {
  from: string;
  to: string;
  relationship: string;
  type: string;
}

export interface KnowledgeGraph {
  nodes: KnowledgeNode[];
  edges: KnowledgeEdge[];
}
