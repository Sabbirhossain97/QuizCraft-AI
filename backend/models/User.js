import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
    {
        name: { type: String, required: true, trim: true },
        email: { type: String, required: true, unique: true, lowercase: true, trim: true },
        password: { type: String },
        image: { type: String },
        provider: { type: String, default: "credentials" },
        generationDate: { type: String, default: "" },
        generationsToday: { type: Number, default: 0 },
        lastGeneratedAt: { type: Date },
    },
    { timestamps: true }
);

export default mongoose.model("User", userSchema);
