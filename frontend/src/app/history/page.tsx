"use client"
import { useEffect, useState } from "react";
import Link from "next/link";
import { useSession } from "next-auth/react";
import { getQuizHistory } from "@/lib/api";
import { QuizHistoryItem } from "../interfaces/interfaces";
import { Button } from "@/components/ui/button";

export default function HistoryPage() {
    const { data: session, status } = useSession();
    const [history, setHistory] = useState<QuizHistoryItem[]>([]);
    const [error, setError] = useState<string | null>(null);
    const [openId, setOpenId] = useState<string | null>(null);

    useEffect(() => {
        if (!session?.accessToken) return;

        getQuizHistory(session.accessToken)
            .then((response) => setHistory(response.data || []))
            .catch(() => setError("Could not load your quiz history."));
    }, [session?.accessToken]);

    if (status === "loading") {
        return <div className="mx-auto max-w-7xl px-6 py-16 text-muted-foreground">Loading history...</div>;
    }

    if (status !== "authenticated") {
        return (
            <div className="mx-auto max-w-3xl px-6 py-16">
                <p className="font-mono text-xs uppercase tracking-[0.2em] text-accent">Progress</p>
                <h1 className="mt-2 font-serif text-4xl font-semibold">Quiz history</h1>
                <p className="mt-3 text-muted-foreground">Sign in to see the quizzes you have completed.</p>
                <Link href="/signin" className="mt-6 inline-flex rounded-full bg-foreground px-4 py-2 text-sm font-medium text-background">
                    Sign in
                </Link>
            </div>
        );
    }

    return (
        <div className="mx-auto max-w-7xl px-6 py-12">
            <p className="font-mono text-xs uppercase tracking-[0.2em] text-accent">Progress</p>
            <h1 className="mt-2 font-serif text-4xl font-semibold">Your quiz history</h1>
            <p className="mt-2 text-muted-foreground">Every submitted quiz is saved to your account.</p>
            {error && <p className="mt-6 text-sm text-destructive">{error}</p>}
            {!error && history.length === 0 && (
                <div className="mt-8 rounded-2xl border bg-card p-8">
                    <p className="text-muted-foreground">No quizzes yet. Generate one to start your history.</p>
                    <Link href="/quiz" className="mt-4 inline-flex text-sm font-medium underline">Go to quiz</Link>
                </div>
            )}
            <div className="mt-8 space-y-4">
                {history.map((item) => (
                    <div key={item._id} className="rounded-2xl border bg-card p-5">
                        <div className="flex flex-wrap items-start justify-between gap-4">
                            <div>
                                <h2 className="text-lg font-semibold">{item.topic}{item.subtopic ? ` · ${item.subtopic}` : ""}</h2>
                                <p className="mt-1 text-sm text-muted-foreground">
                                    {item.difficulty} · {item.language} · {new Date(item.createdAt).toLocaleString()}
                                </p>
                            </div>
                            <div className="text-right">
                                <p className="text-2xl font-semibold">{item.score}/{item.total}</p>
                                <Button variant="secondary" className="mt-2 border" onClick={() => setOpenId(openId === item._id ? null : item._id)}>
                                    {openId === item._id ? "Hide details" : "View details"}
                                </Button>
                            </div>
                        </div>
                        {openId === item._id && (
                            <div className="mt-4 space-y-3 border-t pt-4">
                                {item.questions.map((question, index) => (
                                    <div key={`${item._id}-${question.id ?? index}`} className="rounded-md bg-muted p-3 text-sm">
                                        <p className="font-medium">Q{index + 1}. {question.question}</p>
                                        <p className="mt-1">Your answer: {question.selectedAnswer !== undefined ? question.options[question.selectedAnswer] : "No answer"}</p>
                                        <p>Correct answer: {question.options[question.correctAnswer]}</p>
                                        {question.explanation && <p className="mt-1 text-muted-foreground">{question.explanation}</p>}
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                ))}
            </div>
        </div>
    );
}
