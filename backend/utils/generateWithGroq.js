import axios from "axios";

const PRIMARY_MODEL = "openai/gpt-oss-120b";
const FALLBACK_MODEL = "openai/gpt-oss-20b";

function buildPrompt({ topic, subtopic, language, difficulty, questionCount }) {
    return `
You are a quiz generator API.

Generate ${questionCount} multiple-choice questions.

STRICT JSON FORMAT:
{
  "questions": [
    {
      "id": number,
      "question": string,
      "options": [string, string, string, string],
      "correctAnswer": number,
      "explanation": string
    }
  ]
}

IMPORTANT RULES:
- "options" MUST always contain exactly 4 strings
- "correctAnswer" MUST be the index of the correct option (0, 1, 2, or 3)
- The correct answer MUST match the option at that index
- Solve each question yourself and set "correctAnswer" to the matching option index
- "explanation" MUST be 1-3 sentences explaining why the option at "correctAnswer" is right
- Do NOT return the answer as text
- Do NOT include any extra fields (no "answer", no "topic", etc.)

Requirements:
- Topic: ${topic}
${subtopic ? `- Subtopic: ${subtopic}` : ""}
- Language: ${language}
- Difficulty: ${difficulty}

STRICT RULES:
- Return ONLY valid JSON
- No markdown
- Output must start with { and end with }
`;
}

async function requestQuiz(apiKey, model, prompt) {
    return axios.post(
        "https://api.groq.com/openai/v1/chat/completions",
        {
            model,
            messages: [
                {
                    role: "system",
                    content: "You are a strict JSON API. Always respond with valid JSON only.",
                },
                {
                    role: "user",
                    content: prompt,
                },
            ],
            temperature: 0,
            reasoning_effort: "low",
            include_reasoning: false,
            response_format: { type: "json_object" },
            max_completion_tokens: 12000,
        },
        {
            headers: {
                Authorization: `Bearer ${apiKey}`,
                "Content-Type": "application/json",
            },
            timeout: 60000,
        }
    );
}

function parseQuestions(rawContent) {
    const cleanContent = String(rawContent || "")
        .replace(/```json/g, "")
        .replace(/```/g, "")
        .trim();
    const parsed = JSON.parse(cleanContent);
    const questions = Array.isArray(parsed.questions) ? parsed.questions.map((question, index) => ({
        id: question.id ?? index + 1,
        question: question.question,
        options: question.options,
        correctAnswer: question.correctAnswer,
        explanation: question.explanation || "The correct option matches the key fact asked in this question.",
    })) : [];

    if (!questions.length) {
        throw new Error("The model did not return any questions.");
    }

    return questions;
}

export async function generateQuizQuestions({ apiKey, topic, subtopic, language, difficulty, questionCount }) {
    const prompt = buildPrompt({ topic, subtopic, language, difficulty, questionCount });
    const models = [PRIMARY_MODEL, FALLBACK_MODEL];
    let lastError = null;

    for (const model of models) {
        try {
            const response = await requestQuiz(apiKey, model, prompt);
            const rawContent = response?.data?.choices?.[0]?.message?.content;
            if (!rawContent) {
                throw new Error("Empty response from Groq");
            }
            return {
                questions: parseQuestions(rawContent),
                headers: response.headers,
                usage: response.data?.usage,
                model,
            };
        } catch (error) {
            lastError = error;
            const status = error.response?.status;
            const canFallback = model === PRIMARY_MODEL && (status === 429 || status === 503 || status >= 500);
            if (!canFallback) {
                throw error;
            }
        }
    }

    throw lastError;
}
