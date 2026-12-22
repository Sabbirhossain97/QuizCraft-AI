"use client"
import { Card, CardContent } from '@/components/ui/card';
import { QuizQuestion, QuizResponse } from '../interfaces/interfaces';
import { useMemo, useState } from 'react';
import { CircleCheck } from 'lucide-react'
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { useSession } from "next-auth/react"
import { saveQuizHistory } from "@/lib/api"

interface QuizListProps {
    questions: QuizResponse;
    topic: string;
    subtopic: string;
    language: string;
    difficulty: string;
}

const QuizCard: React.FC<QuizListProps> = ({ questions, topic, subtopic, language, difficulty }) => {
    const { data: session } = useSession();
    const [selectedAnswers, setSelectedAnswers] = useState<{ [key: number]: number }>({})
    const [score, setScore] = useState<number | null>(null);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [submitted, setSubmitted] = useState(false);
    const [resultOpen, setResultOpen] = useState(false);

    const handleOptions = (question: QuizQuestion, selectedOption: number) => {
        setSelectedAnswers(prev => ({
            ...prev,
            [question.id]: selectedOption
        }));
    }

    const generatedQuizes = useMemo(() => {
        return questions?.data || []
    }, [questions])

    const handleQuizSubmit = () => {
        setIsSubmitting(true);
        const calculatedScore = generatedQuizes.filter(
            (question) => question.correctAnswer === selectedAnswers[question.id]
        ).length;
        setScore(calculatedScore);
        setTimeout(async () => {
            setIsSubmitting(false);
            setSubmitted(true);
            setResultOpen(true);

            if (session?.accessToken) {
                try {
                    await saveQuizHistory({
                        topic,
                        subtopic,
                        language,
                        difficulty,
                        score: calculatedScore,
                        total: generatedQuizes.length,
                        questions: generatedQuizes.map((question) => ({
                            ...question,
                            selectedAnswer: selectedAnswers[question.id],
                        })),
                    }, session.accessToken);
                } catch (error) {
                    console.error("Could not save quiz history:", error);
                }
            }
        }, 2000)
    }

    return (
        <div >
            <Card className="quiz-card shadow-card overflow-hidden border bg-card">
                <CardContent className="p-0">
                    <div className="space-y-8">
                        {generatedQuizes.map((question, qIndex) => (
                            <div key={question.id ?? qIndex} className='border rounded-md'>
                                <div className="flex w-full flex-col items-start space-x-4">
                                    <div className="gradient-primary p-6 flex items-start font-semibold">
                                        <div className="rounded-lg bg-secondary px-3 py-1 text-xl">
                                            Q{qIndex + 1}
                                        </div>
                                        <div className="flex-1 ml-2">
                                            <h3 className="text-xl">
                                                {question.question}
                                            </h3>
                                        </div>
                                    </div>
                                    <ul className='w-full space-y-4 p-6'>
                                        {question.options.map((option, optIndex) => {
                                            const isSelected = selectedAnswers[question.id] === optIndex;
                                            const isCorrect = question.correctAnswer === optIndex;
                                            let optionClass = "";
                                            if (submitted) {
                                                if (isCorrect) {
                                                    optionClass = 'border-green-500 bg-green-100/50'
                                                } else if (isSelected && !isCorrect) {
                                                    optionClass = "border-red-500/50 bg-red-100/50"
                                                } else {
                                                    optionClass = "border-border"
                                                }
                                            } else {
                                                optionClass = isSelected ? "border-accent" : "border-border";
                                            }
                                            return (
                                                <li
                                                    onClick={() => !submitted && handleOptions(question, optIndex)}
                                                    className={`${optionClass} relative flex w-full cursor-pointer items-center gap-2 rounded-md border px-4 py-6 transition duration-300 hover:border-accent`}
                                                    key={optIndex}
                                                >
                                                    <span className="rounded-full bg-secondary px-2">
                                                        {String.fromCharCode(65 + optIndex)}
                                                    </span>
                                                    <span>{option}</span>
                                                    {isSelected && !submitted && (
                                                        <CircleCheck className="absolute right-4 top-6 text-accent" />
                                                    )}
                                                </li>
                                            )
                                        })}
                                    </ul>
                                    {submitted && (
                                        <div className="mt-2 w-full space-y-2 border-t bg-muted/60 p-4">
                                            {selectedAnswers[question.id] === question.correctAnswer ? (
                                                <p className="text-sage font-medium">Correct</p>
                                            ) : (
                                                <p className="text-destructive font-medium">
                                                    You chose:{" "}
                                                    <span>
                                                        {selectedAnswers[question.id] !== undefined
                                                            ? String.fromCharCode(65 + selectedAnswers[question.id])
                                                            : "No Answer"}
                                                    </span>
                                                    <br />
                                                    Correct Answer:{" "}
                                                    <span className="font-semibold">
                                                        {String.fromCharCode(65 + question.correctAnswer)}. {question.options[question.correctAnswer]}
                                                    </span>
                                                </p>
                                            )}
                                            {question.explanation && (
                                                <p className="text-sm text-muted-foreground">
                                                    <span className="font-medium text-foreground">Explanation: </span>
                                                    {question.explanation}
                                                </p>
                                            )}
                                        </div>
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>
                </CardContent>
            </Card>
            {!submitted && <div className='flex justify-end mt-2'>
                <Button onClick={handleQuizSubmit} variant="secondary" className='border'>{isSubmitting ? <>Submitting <svg aria-hidden="true" className="w-8 h-8 text-gray-300 animate-spin fill-black" viewBox="0 0 100 101" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M100 50.5908C100 78.2051 77.6142 100.591 50 100.591C22.3858 100.591 0 78.2051 0 50.5908C0 22.9766 22.3858 0.59082 50 0.59082C77.6142 0.59082 100 22.9766 100 50.5908ZM9.08144 50.5908C9.08144 73.1895 27.4013 91.5094 50 91.5094C72.5987 91.5094 90.9186 73.1895 90.9186 50.5908C90.9186 27.9921 72.5987 9.67226 50 9.67226C27.4013 9.67226 9.08144 27.9921 9.08144 50.5908Z" fill="currentColor" />
                    <path d="M93.9676 39.0409C96.393 38.4038 97.8624 35.9116 97.0079 33.5539C95.2932 28.8227 92.871 24.3692 89.8167 20.348C85.8452 15.1192 80.8826 10.7238 75.2124 7.41289C69.5422 4.10194 63.2754 1.94025 56.7698 1.05124C51.7666 0.367541 46.6976 0.446843 41.7345 1.27873C39.2613 1.69328 37.813 4.19778 38.4501 6.62326C39.0873 9.04874 41.5694 10.4717 44.0505 10.1071C47.8511 9.54855 51.7191 9.52689 55.5402 10.0491C60.8642 10.7766 65.9928 12.5457 70.6331 15.2552C75.2735 17.9648 79.3347 21.5619 82.5849 25.841C84.9175 28.9121 86.7997 32.2913 88.1811 35.8758C89.083 38.2158 91.5421 39.6781 93.9676 39.0409Z" fill="currentFill" />
                </svg></> : 'Submit'}</Button>
            </div>}
            {submitted && (
                <div className="mt-3 flex justify-end">
                    <Button variant="secondary" className="border" onClick={() => setResultOpen(true)}>
                        View results
                    </Button>
                </div>
            )}

            <Dialog open={resultOpen} onOpenChange={setResultOpen}>
                <DialogContent className="max-h-[85vh] overflow-y-auto sm:max-w-2xl">
                    <DialogHeader>
                        <DialogTitle>Quiz results</DialogTitle>
                        <DialogDescription>
                            You answered {score ?? 0} out of {generatedQuizes.length} questions correctly.
                        </DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4">
                        {generatedQuizes.map((question, index) => {
                            const selected = selectedAnswers[question.id];
                            const isCorrect = selected === question.correctAnswer;
                            return (
                                <div key={question.id ?? index} className="rounded-md border p-4">
                                    <p className="font-medium">Q{index + 1}. {question.question}</p>
                                    <p className={`mt-2 text-sm ${isCorrect ? "text-sage" : "text-destructive"}`}>
                                        Your answer: {selected !== undefined ? `${String.fromCharCode(65 + selected)}. ${question.options[selected]}` : "No answer"}
                                    </p>
                                    <p className="text-sm text-sage">
                                        Correct answer: {String.fromCharCode(65 + question.correctAnswer)}. {question.options[question.correctAnswer]}
                                    </p>
                                    {question.explanation && (
                                        <p className="mt-2 text-sm text-muted-foreground">{question.explanation}</p>
                                    )}
                                </div>
                            )
                        })}
                    </div>
                </DialogContent>
            </Dialog>
        </div>
    )
}

export default QuizCard
