import mongoose from "mongoose";

const cachedQuestionSchema = new mongoose.Schema(
    {
        id: Number,
        question: String,
        options: [String],
        correctAnswer: Number,
        explanation: String,
    },
    { _id: false }
);

const quizCacheSchema = new mongoose.Schema(
    {
        key: { type: String, required: true, unique: true, index: true },
        topic: { type: String, required: true },
        subtopic: { type: String, default: "" },
        language: { type: String, required: true },
        difficulty: { type: String, required: true },
        numQuestions: { type: Number, required: true },
        questions: [cachedQuestionSchema],
        expiresAt: { type: Date, required: true, index: { expires: 0 } },
    },
    { timestamps: true }
);

export default mongoose.model("QuizCache", quizCacheSchema);
