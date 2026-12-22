export const DAILY_QUIZ_LIMIT = Number(process.env.DAILY_QUIZ_LIMIT || 8);
export const GENERATE_COOLDOWN_MS = Number(process.env.GENERATE_COOLDOWN_MS || 25000);
export const QUIZ_CACHE_TTL_MS = Number(process.env.QUIZ_CACHE_TTL_MS || 60 * 60 * 1000);
export const IP_GENERATE_LIMIT = Number(process.env.IP_GENERATE_LIMIT || 30);
export const IP_GENERATE_WINDOW_MS = 60 * 60 * 1000;

const ipHits = new Map();

export function todayKey() {
    return new Date().toISOString().slice(0, 10);
}

export function cacheKey({ topic, subtopic, language, difficulty, numQuestions }) {
    return [topic, subtopic || "", language, difficulty, numQuestions]
        .map((value) => String(value).trim().toLowerCase())
        .join("|");
}

export function shuffleQuestions(questions) {
    const copy = [...questions];
    for (let i = copy.length - 1; i > 0; i -= 1) {
        const j = Math.floor(Math.random() * (i + 1));
        [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy.map((question, index) => ({ ...question, id: index + 1 }));
}

export function getClientIp(req) {
    const forwarded = req.headers["x-forwarded-for"];
    if (typeof forwarded === "string" && forwarded.trim()) {
        return forwarded.split(",")[0].trim();
    }
    return req.ip || req.socket?.remoteAddress || "unknown";
}

export function checkIpLimit(ip) {
    const now = Date.now();
    const recent = (ipHits.get(ip) || []).filter((timestamp) => now - timestamp < IP_GENERATE_WINDOW_MS);
    if (recent.length >= IP_GENERATE_LIMIT) {
        ipHits.set(ip, recent);
        return {
            allowed: false,
            retryAfter: Math.ceil((IP_GENERATE_WINDOW_MS - (now - recent[0])) / 1000),
        };
    }
    recent.push(now);
    ipHits.set(ip, recent);
    return { allowed: true, retryAfter: 0 };
}

export function getUserGenerationState(user) {
    const today = todayKey();
    const generationsToday = user.generationDate === today ? Number(user.generationsToday || 0) : 0;
    const remainingToday = Math.max(DAILY_QUIZ_LIMIT - generationsToday, 0);
    const lastGeneratedAt = user.lastGeneratedAt ? new Date(user.lastGeneratedAt).getTime() : 0;
    const cooldownRemainingMs = Math.max(GENERATE_COOLDOWN_MS - (Date.now() - lastGeneratedAt), 0);

    return {
        dailyLimit: DAILY_QUIZ_LIMIT,
        generationsToday,
        remainingToday,
        cooldownSeconds: Math.ceil(cooldownRemainingMs / 1000),
        retryAfter: Math.ceil(cooldownRemainingMs / 1000),
    };
}

export async function recordGeneration(user) {
    const today = todayKey();
    if (user.generationDate !== today) {
        user.generationDate = today;
        user.generationsToday = 0;
    }
    user.generationsToday += 1;
    user.lastGeneratedAt = new Date();
    await user.save();
    return getUserGenerationState(user);
}
