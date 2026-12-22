"use client"
import Sidebar from "../components/Sidebar";
import QuizPage from "../components/QuizPage";

export default function QuizRoute() {
  return (
    <div className="mx-auto flex min-h-[calc(100vh-4rem)] w-full max-w-7xl flex-col gap-8 bg-background px-6 py-8 md:flex-row md:items-start">
      <Sidebar />
      <QuizPage />
    </div>
  );
}
