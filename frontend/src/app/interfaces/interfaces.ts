export interface QuizQuestion {
    id: number;
    question: string;
    options: string[];
    correctAnswer: number;
    explanation?: string;
    selectedAnswer?: number;
}

export interface QuizResponse {
    success: boolean;
    data: QuizQuestion[];
}

export interface QuizPreferences {
    topic: string;
    subtopic: string;
    language: string;
    difficulty: string;
    numQuestions: number;
}

export interface Topics {
    name: string;
    subtopics: string[]
}

export interface QuizHistoryItem {
    _id: string;
    topic: string;
    subtopic: string;
    language: string;
    difficulty: string;
    score: number;
    total: number;
    questions: QuizQuestion[];
    createdAt: string;
}
