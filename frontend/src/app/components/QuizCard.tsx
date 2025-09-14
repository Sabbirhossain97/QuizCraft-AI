import { Card, CardContent } from '@/components/ui/card';
import { QuizQuestion } from '../interfaces/interfaces';
import { useState } from 'react';
import { CircleCheck } from 'lucide-react'
import { Button } from "@/components/ui/button"

interface QuizListProps {
    questions: QuizQuestion[];
}

const QuizCard: React.FC<QuizListProps> = ({ questions }) => {
    const [selectedAnswers, setSelectedAnswers] = useState<{ [key: number]: number }>({})
    const [score, setScore] = useState<number | null>(null);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [submitted, setSubmitted] = useState(false);

    const handleOptions = (question: QuizQuestion, selectedOption: number) => {
        setSelectedAnswers(prev => ({
            ...prev,
            [question.id]: selectedOption
        }));
    }

    const handleQuizSubmit = () => {
        setIsSubmitting(true);
        const calculatedScore = questions.filter(
            (question) => question.correctAnswer === selectedAnswers[question.id]
        ).length;
        setScore(calculatedScore);
        setTimeout(() => {
            setIsSubmitting(false);
            setSubmitted(true);
        }, 2000)
    }

    return (
        <div >
            {score && <h3 className='py-2 px-2 text-center bg-green-100 text-green-500 rounded-md'>You have corrected {score} out of {questions.length} questions!</h3>}
            <Card className="quiz-card shadow-card border-0 bg-white/95 backdrop-blur-sm overflow-hidden">
                <CardContent className="p-0">
                    <div className="space-y-8">
                        {questions?.map((question, qIndex) => (
                            <div key={qIndex} className='border rounded-md'>
                                <div className="flex w-full flex-col items-start space-x-4">
                                    <div className="gradient-primary p-6 flex items-start font-semibold">
                                        <div className="bg-gray-200 px-3 rounded-lg  py-1 text-xl">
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
                                                    optionClass = "border-gray-300"
                                                }
                                            } else {
                                                optionClass = isSelected ? "border-sky-500" : "border-gray-300";
                                            }
                                            return (
                                                <li
                                                    onClick={() => !submitted && handleOptions(question, optIndex)}
                                                    className={`${optionClass} relative border flex cursor-pointer gap-2 items-center hover:border-sky-500 transition duration-300 rounded-md w-full py-6 px-4`}
                                                    key={optIndex}
                                                >
                                                    <span className="bg-gray-200 rounded-full px-2">
                                                        {String.fromCharCode(65 + optIndex)}
                                                    </span>
                                                    <span>{option}</span>
                                                    {isSelected && !submitted && (
                                                        <CircleCheck className="absolute text-sky-500 right-4 top-6" />
                                                    )}
                                                </li>
                                            )
                                        })}
                                    </ul>
                                    {submitted && (
                                        <div className="p-4 mt-2 bg-gray-50 border-t w-full">
                                            {selectedAnswers[question.id] === question.correctAnswer ? (
                                                <p className="text-green-600 font-medium">✅ Correct!</p>
                                            ) : (
                                                <p className="text-red-600 font-medium">
                                                    ❌ You chose:{" "}
                                                    <span>
                                                        {selectedAnswers[question.id] !== undefined
                                                            ? String.fromCharCode(65 + selectedAnswers[question.id])
                                                            : "No Answer"}
                                                    </span>
                                                    <br />
                                                    ✅ Correct Answer:{" "}
                                                    <span className="font-semibold">
                                                        {String.fromCharCode(65 + question.correctAnswer)}
                                                    </span>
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
            <div className='flex justify-end mt-2'>
                <Button onClick={handleQuizSubmit} variant="secondary" className='border'>{isSubmitting ? <>Submitting <svg aria-hidden="true" className="w-8 h-8 text-gray-300 animate-spin fill-black" viewBox="0 0 100 101" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M100 50.5908C100 78.2051 77.6142 100.591 50 100.591C22.3858 100.591 0 78.2051 0 50.5908C0 22.9766 22.3858 0.59082 50 0.59082C77.6142 0.59082 100 22.9766 100 50.5908ZM9.08144 50.5908C9.08144 73.1895 27.4013 91.5094 50 91.5094C72.5987 91.5094 90.9186 73.1895 90.9186 50.5908C90.9186 27.9921 72.5987 9.67226 50 9.67226C27.4013 9.67226 9.08144 27.9921 9.08144 50.5908Z" fill="currentColor" />
                    <path d="M93.9676 39.0409C96.393 38.4038 97.8624 35.9116 97.0079 33.5539C95.2932 28.8227 92.871 24.3692 89.8167 20.348C85.8452 15.1192 80.8826 10.7238 75.2124 7.41289C69.5422 4.10194 63.2754 1.94025 56.7698 1.05124C51.7666 0.367541 46.6976 0.446843 41.7345 1.27873C39.2613 1.69328 37.813 4.19778 38.4501 6.62326C39.0873 9.04874 41.5694 10.4717 44.0505 10.1071C47.8511 9.54855 51.7191 9.52689 55.5402 10.0491C60.8642 10.7766 65.9928 12.5457 70.6331 15.2552C75.2735 17.9648 79.3347 21.5619 82.5849 25.841C84.9175 28.9121 86.7997 32.2913 88.1811 35.8758C89.083 38.2158 91.5421 39.6781 93.9676 39.0409Z" fill="currentFill" />
                </svg></> : 'Submit'}</Button>
            </div>
        </div>
    )
}

export default QuizCard