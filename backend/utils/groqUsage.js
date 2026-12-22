import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import axios from "axios";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const SNAPSHOT_PATH = path.join(__dirname, "..", "data", "groq-usage.json");
const CACHE_MS = 60_000;
const MODEL = "openai/gpt-oss-120b";

let memorySnapshot = null;

function todayKey() {
    return new Date().toISOString().slice(0, 10);
}

function headerValue(headers, name) {
    if (!headers) return null;
    if (typeof headers.get === "function") return headers.get(name);
    return headers[name] ?? headers[name.toLowerCase()] ?? null;
}

function toNumber(value) {
    const number = Number(value);
    return Number.isFinite(number) ? number : null;
}

function emptyAppUsage() {
    return { date: todayKey(), quizzes: 0, tokens: 0 };
}

function readSnapshot() {
    if (memorySnapshot) return memorySnapshot;
    try {
        const raw = fs.readFileSync(SNAPSHOT_PATH, "utf8");
        memorySnapshot = JSON.parse(raw);
        return memorySnapshot;
    } catch {
        return null;
    }
}

function writeSnapshot(snapshot) {
    memorySnapshot = snapshot;
    try {
        fs.mkdirSync(path.dirname(SNAPSHOT_PATH), { recursive: true });
        fs.writeFileSync(SNAPSHOT_PATH, JSON.stringify(snapshot, null, 2));
    } catch (error) {
        console.error("Could not save Groq usage snapshot:", error.message);
    }
}

export function buildGroqSnapshot(headers, usage, source, { quiz = false } = {}) {
    const previous = readSnapshot();
    const app = previous?.app?.date === todayKey()
        ? { ...previous.app }
        : emptyAppUsage();

    if (quiz) {
        app.quizzes += 1;
        app.tokens += toNumber(usage?.total_tokens) || 0;
    }

    const requestLimit = toNumber(headerValue(headers, "x-ratelimit-limit-requests"));
    const requestRemaining = toNumber(headerValue(headers, "x-ratelimit-remaining-requests"));
    const tokenLimit = toNumber(headerValue(headers, "x-ratelimit-limit-tokens"));
    const tokenRemaining = toNumber(headerValue(headers, "x-ratelimit-remaining-tokens"));

    const snapshot = {
        model: MODEL,
        provider: "Groq",
        requests: {
            window: "day",
            limit: requestLimit,
            remaining: requestRemaining,
            used: requestLimit !== null && requestRemaining !== null ? Math.max(requestLimit - requestRemaining, 0) : null,
            reset: headerValue(headers, "x-ratelimit-reset-requests"),
        },
        tokens: {
            window: "minute",
            limit: tokenLimit,
            remaining: tokenRemaining,
            used: tokenLimit !== null && tokenRemaining !== null ? Math.max(tokenLimit - tokenRemaining, 0) : null,
            reset: headerValue(headers, "x-ratelimit-reset-tokens"),
        },
        lastRequestTokens: toNumber(usage?.total_tokens),
        app,
        source,
        updatedAt: new Date().toISOString(),
    };

    writeSnapshot(snapshot);
    return snapshot;
}

export async function getGroqUsage({ force = false, apiKey } = {}) {
    const cached = readSnapshot();
    const fresh = cached?.updatedAt && Date.now() - new Date(cached.updatedAt).getTime() < CACHE_MS;
    if (!force && cached?.requests?.limit !== null && cached?.requests?.limit !== undefined && fresh) {
        return { ...cached, cached: true };
    }

    try {
        const response = await axios.post(
            "https://api.groq.com/openai/v1/chat/completions",
            {
                model: MODEL,
                messages: [{ role: "user", content: "Reply with the single word OK." }],
                temperature: 0,
                reasoning_effort: "low",
                max_completion_tokens: 16,
            },
            {
                headers: {
                    Authorization: `Bearer ${apiKey}`,
                    "Content-Type": "application/json",
                },
                timeout: 20000,
            }
        );

        return { ...buildGroqSnapshot(response.headers, response.data?.usage, "probe"), cached: false };
    } catch (error) {
        const headers = error.response?.headers;
        if (headers && headerValue(headers, "x-ratelimit-limit-requests")) {
            return { ...buildGroqSnapshot(headers, error.response?.data?.usage, "probe"), cached: false };
        }
        if (cached) {
            return { ...cached, cached: true, stale: true };
        }
        throw error;
    }
}
