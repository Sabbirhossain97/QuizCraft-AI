import axios from 'axios'
import { QuizPreferences } from '@/app/interfaces/interfaces';

export const api = axios.create({
    baseURL: 'http://localhost:5000/api',
    headers: {
        "Content-Type": "application/json"
    }
});

export async function generateQuiz(preferences: QuizPreferences, token: string) {
    const res = await api.post('/generate-quiz', preferences, {
        headers: { Authorization: `Bearer ${token}` },
    });
    return res.data;
}

export type GenerationStatus = {
    dailyLimit: number;
    generationsToday: number;
    remainingToday: number;
    cooldownSeconds: number;
    retryAfter: number;
};

export async function getGenerationStatus(token: string) {
    const res = await api.get('/generation-status', {
        headers: { Authorization: `Bearer ${token}` },
    });
    return res.data as { success: boolean; data: GenerationStatus };
}

export async function registerUser(payload: { name: string; email: string; password: string }) {
    const res = await api.post('/auth/register', payload);
    return res.data;
}

export async function saveQuizHistory(payload: {
    topic: string;
    subtopic: string;
    language: string;
    difficulty: string;
    score: number;
    total: number;
    questions: unknown[];
}, token: string) {
    const res = await api.post('/history', payload, {
        headers: { Authorization: `Bearer ${token}` },
    });
    return res.data;
}

export async function getQuizHistory(token: string) {
    const res = await api.get('/history', {
        headers: { Authorization: `Bearer ${token}` },
    });
    return res.data;
}

export type GroqUsage = {
    model: string;
    provider: string;
    requests: { window: string; limit: number | null; remaining: number | null; used: number | null; reset: string | null };
    tokens: { window: string; limit: number | null; remaining: number | null; used: number | null; reset: string | null };
    lastRequestTokens: number | null;
    app: { date: string; quizzes: number; tokens: number };
    source: string;
    updatedAt: string;
    cached?: boolean;
    stale?: boolean;
};

export async function getGroqUsage(token: string, refresh = false) {
    const res = await api.get(`/usage${refresh ? "?refresh=1" : ""}`, {
        headers: { Authorization: `Bearer ${token}` },
    });
    return res.data as { success: boolean; data: GroqUsage };
}

