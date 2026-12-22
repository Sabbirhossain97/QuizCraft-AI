import express from "express";
import "dotenv/config";
import cors from "cors";
import bodyParser from "body-parser";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { connectDB } from "./config/db.js";
import User from "./models/User.js";
import QuizHistory from "./models/QuizHistory.js";
import QuizCache from "./models/QuizCache.js";
import { requireAuth } from "./middleware/auth.js";
import { validateCustomTopic } from "./utils/topicValidation.js";
import { buildGroqSnapshot, getGroqUsage } from "./utils/groqUsage.js";
import { generateQuizQuestions } from "./utils/generateWithGroq.js";
import {
    QUIZ_CACHE_TTL_MS,
    cacheKey,
    checkIpLimit,
    getClientIp,
    getUserGenerationState,
    recordGeneration,
    shuffleQuestions,
} from "./utils/quizLimits.js";

const apiKey = process.env.GROQ_API_KEY;

const app = express();
connectDB();
app.use(cors());
app.use(bodyParser.json());

function signUserToken(user) {
    return jwt.sign(
        { id: user._id.toString(), email: user.email, name: user.name },
        process.env.JWT_SECRET,
        { expiresIn: "7d" }
    );
}

function publicUser(user) {
    return {
        id: user._id.toString(),
        name: user.name,
        email: user.email,
        image: user.image || null,
    };
}

app.post("/api/auth/register", async (req, res) => {
    try {
        const name = String(req.body.name || "").trim();
        const email = String(req.body.email || "").trim().toLowerCase();
        const password = String(req.body.password || "");

        if (!name || !email || !password) {
            return res.status(400).json({ success: false, message: "Name, email, and password are required." });
        }

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
            return res.status(400).json({ success: false, message: "Enter a valid email address." });
        }

        if (password.length < 8) {
            return res.status(400).json({ success: false, message: "Password must be at least 8 characters." });
        }

        const existing = await User.findOne({ email });
        if (existing) {
            return res.status(409).json({ success: false, message: "An account with this email already exists." });
        }

        const hashed = await bcrypt.hash(password, 10);
        const user = await User.create({
            name,
            email,
            password: hashed,
            provider: "credentials",
        });

        return res.status(201).json({
            success: true,
            token: signUserToken(user),
            user: publicUser(user),
        });
    } catch (error) {
        console.error("Register error:", error.message);
        return res.status(500).json({ success: false, message: "Could not create account." });
    }
});

app.post("/api/auth/login", async (req, res) => {
    try {
        const email = String(req.body.email || "").trim().toLowerCase();
        const password = String(req.body.password || "");
        const user = await User.findOne({ email });

        if (!user || !user.password) {
            return res.status(401).json({ success: false, message: "Invalid email or password." });
        }

        const matches = await bcrypt.compare(password, user.password);
        if (!matches) {
            return res.status(401).json({ success: false, message: "Invalid email or password." });
        }

        return res.json({
            success: true,
            token: signUserToken(user),
            user: publicUser(user),
        });
    } catch (error) {
        console.error("Login error:", error.message);
        return res.status(500).json({ success: false, message: "Could not sign in." });
    }
});

app.post("/api/auth/oauth", async (req, res) => {
    try {
        if (req.headers["x-internal-secret"] !== process.env.INTERNAL_AUTH_SECRET) {
            return res.status(401).json({ success: false, message: "Unauthorized" });
        }

        const email = String(req.body.email || "").trim().toLowerCase();
        const name = String(req.body.name || "QuizCraft user").trim();
        const image = req.body.image || null;

        if (!email) {
            return res.status(400).json({ success: false, message: "Email is required." });
        }

        let user = await User.findOne({ email });
        if (!user) {
            user = await User.create({
                name,
                email,
                image,
                provider: "google",
            });
        } else if (image && user.image !== image) {
            user.image = image;
            if (!user.name) user.name = name;
            await user.save();
        }

        return res.json({
            success: true,
            token: signUserToken(user),
            user: publicUser(user),
        });
    } catch (error) {
        console.error("OAuth sync error:", error.message);
        return res.status(500).json({ success: false, message: "Could not complete Google sign-in." });
    }
});

app.get("/api/generation-status", requireAuth, async (req, res) => {
    try {
        const user = await User.findById(req.user.id);
        if (!user) {
            return res.status(401).json({ success: false, message: "Sign in required" });
        }
        return res.json({ success: true, data: getUserGenerationState(user) });
    } catch (error) {
        console.error("Generation status error:", error.message);
        return res.status(500).json({ success: false, message: "Could not load generation status." });
    }
});

app.post("/api/generate-quiz", requireAuth, async (req, res) => {
    const { topic, subtopic, language, difficulty, numQuestions } = req.body;
    const questionCount = Number(numQuestions);

    if (!topic || !language || !difficulty || !questionCount) {
        return res.status(400).json({ success: false, message: "Topic, language, difficulty, and question count are required." });
    }

    if (!Number.isInteger(questionCount) || questionCount < 1 || questionCount > 30) {
        return res.status(400).json({ success: false, message: "Choose between 1 and 30 questions." });
    }

    const topicError = validateCustomTopic(topic);
    if (topicError && !["Mathematics", "Science", "History", "Geography", "Literature", "Computer Science", "Economics & Business", "Philosophy & Psychology", "Sociology & Politics", "Art & Culture", "Sports", "Health & Medicine", "Technology & Innovation", "General Knowledge & Current Affairs"].includes(topic)) {
        return res.status(400).json({ success: false, message: topicError });
    }

    try {
        const user = await User.findById(req.user.id);
        if (!user) {
            return res.status(401).json({ success: false, message: "Sign in required" });
        }

        const ipCheck = checkIpLimit(getClientIp(req));
        if (!ipCheck.allowed) {
            return res.status(429).json({
                success: false,
                message: "Too many quiz requests from this network. Try again later.",
                retryAfter: ipCheck.retryAfter,
            });
        }

        const state = getUserGenerationState(user);
        if (state.remainingToday <= 0) {
            return res.status(429).json({
                success: false,
                message: `Daily limit reached. You can generate ${state.dailyLimit} quizzes per day.`,
                remainingToday: 0,
            });
        }

        if (state.cooldownSeconds > 0) {
            return res.status(429).json({
                success: false,
                message: `Please wait ${state.cooldownSeconds} seconds before generating another quiz.`,
                retryAfter: state.cooldownSeconds,
            });
        }

        const key = cacheKey({ topic, subtopic, language, difficulty, numQuestions: questionCount });
        const cached = await QuizCache.findOne({ key, expiresAt: { $gt: new Date() } }).lean();
        if (cached?.questions?.length) {
            const nextState = await recordGeneration(user);
            return res.json({
                success: true,
                data: shuffleQuestions(cached.questions),
                cached: true,
                remainingToday: nextState.remainingToday,
                dailyLimit: nextState.dailyLimit,
            });
        }

        const generated = await generateQuizQuestions({
            apiKey,
            topic,
            subtopic,
            language,
            difficulty,
            questionCount,
        });

        buildGroqSnapshot(generated.headers, generated.usage, "quiz", { quiz: true });

        if (generated.questions.length === questionCount) {
            await QuizCache.findOneAndUpdate(
                { key },
                {
                    key,
                    topic,
                    subtopic: subtopic || "",
                    language,
                    difficulty,
                    numQuestions: questionCount,
                    questions: generated.questions,
                    expiresAt: new Date(Date.now() + QUIZ_CACHE_TTL_MS),
                },
                { upsert: true, new: true }
            );
        }

        const nextState = await recordGeneration(user);
        return res.json({
            success: true,
            data: generated.questions,
            cached: false,
            remainingToday: nextState.remainingToday,
            dailyLimit: nextState.dailyLimit,
        });
    } catch (error) {
        if (error.response?.headers?.["x-ratelimit-limit-requests"]) {
            buildGroqSnapshot(error.response.headers, error.response.data?.usage, "quiz");
        }
        console.error("❌ Groq Error:", error.response?.data || error.message);

        const rateLimited = error.response?.status === 429;
        return res.status(rateLimited ? 429 : 500).json({
            success: false,
            message: rateLimited
                ? "Quiz generation is busy right now. Try again in a minute."
                : "Failed to generate quiz",
        });
    }
});

app.get("/api/usage", requireAuth, async (req, res) => {
    try {
        const usage = await getGroqUsage({
            force: req.query.refresh === "1",
            apiKey,
        });
        return res.json({ success: true, data: usage });
    } catch (error) {
        console.error("Usage lookup error:", error.response?.data || error.message);
        return res.status(502).json({
            success: false,
            message: "Could not read the Groq usage quota.",
        });
    }
});

app.post("/api/history", requireAuth, async (req, res) => {
    try {
        const { topic, subtopic, language, difficulty, score, total, questions } = req.body;

        if (!topic || !language || !difficulty || !Array.isArray(questions) || questions.length === 0) {
            return res.status(400).json({ success: false, message: "Quiz result is incomplete." });
        }

        const entry = await QuizHistory.create({
            user: req.user.id,
            topic,
            subtopic: subtopic || "",
            language,
            difficulty,
            score: Number(score) || 0,
            total: Number(total) || questions.length,
            questions,
        });

        return res.status(201).json({ success: true, data: entry });
    } catch (error) {
        console.error("Save history error:", error.message);
        return res.status(500).json({ success: false, message: "Could not save quiz history." });
    }
});

app.get("/api/history", requireAuth, async (req, res) => {
    try {
        const history = await QuizHistory.find({ user: req.user.id }).sort({ createdAt: -1 }).lean();
        return res.json({ success: true, data: history });
    } catch (error) {
        console.error("Load history error:", error.message);
        return res.status(500).json({ success: false, message: "Could not load quiz history." });
    }
});

app.listen(5000, () => {
    console.log(`Server is running on port 5000`);
});
