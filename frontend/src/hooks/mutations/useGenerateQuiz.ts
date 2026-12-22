import { useMutation } from "@tanstack/react-query";
import { generateQuiz } from "@/lib/api";
import { QuizPreferences } from "@/app/interfaces/interfaces";

export function useGenerateQuiz() {
    return useMutation({
        mutationFn: ({ preferences, token }: { preferences: QuizPreferences; token: string }) =>
            generateQuiz(preferences, token),
    });
}
