import mongoose from "mongoose";

const historyQuestionSchema = new mongoose.Schema(
    {
        id: Number,
        question: String,
        options: [String],
        correctAnswer: Number,
        explanation: String,
        selectedAnswer: Number,
    },
    { _id: false }
);

const quizHistorySchema = new mongoose.Schema(
    {
        user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
        topic: { type: String, required: true },
        subtopic: { type: String, default: "" },
        language: { type: String, required: true },
        difficulty: { type: String, required: true },
        score: { type: Number, required: true },
        total: { type: Number, required: true },
        questions: [historyQuestionSchema],
    },
    { timestamps: true }
);

export default mongoose.model("QuizHistory", quizHistorySchema);
