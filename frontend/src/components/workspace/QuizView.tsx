"use client";

import { CheckCircle2, Clock, ChevronRight, ChevronLeft, Award, RefreshCw, AlertCircle } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useState } from "react";

type Question = {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
};

type QuizViewProps = {
  title: string;
  questions: Question[];
  onComplete?: (score: number) => void;
};

export function QuizView({ title, questions, onComplete }: QuizViewProps) {
  const [started, setStarted] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [submitted, setSubmitted] = useState(false);

  const currentQuestion = questions[currentIndex];
  const isLastQuestion = currentIndex === questions.length - 1;

  const handleSelect = (optionIdx: number) => {
    if (submitted) return;
    setAnswers({ ...answers, [currentQuestion.id]: optionIdx });
  };

  const handleNext = () => {
    if (isLastQuestion) {
      setSubmitted(true);
      const score = questions.reduce((acc, q) => acc + (answers[q.id] === q.correctIndex ? 1 : 0), 0);
      onComplete?.(score);
    } else {
      setCurrentIndex(currentIndex + 1);
    }
  };

  const score = questions.reduce((acc, q) => acc + (answers[q.id] === q.correctIndex ? 1 : 0), 0);
  const percentage = Math.round((score / questions.length) * 100);

  if (!started) {
    return (
      <div className="flex flex-col items-center justify-center px-2 py-14 text-center sm:py-20">
        <div className="mb-6 flex h-20 w-20 items-center justify-center rounded-2xl bg-primary/10 text-primary shadow-sm ring-1 ring-primary/20 sm:h-24 sm:w-24">
          <Award className="h-9 w-9 sm:h-10 sm:w-10" />
        </div>
        <h3 className="mb-3 text-2xl font-bold text-foreground sm:text-3xl">{title}</h3>
        <p className="mb-8 max-w-md text-sm leading-6 text-muted-foreground sm:text-base">
          Test your understanding of this chapter with an AI-generated assessment. This is a low-stress way to identify areas that need more review.
        </p>
        <div className="mb-8 grid w-full max-w-md grid-cols-3 gap-3 sm:mb-10 sm:gap-6">
          <div className="text-center">
            <p className="text-2xl font-bold text-foreground">{questions.length}</p>
            <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Questions</p>
          </div>
          <div className="text-center">
            <p className="text-2xl font-bold text-foreground">15</p>
            <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Minutes</p>
          </div>
          <div className="text-center">
            <p className="text-2xl font-bold text-foreground">AI</p>
            <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Curated</p>
          </div>
        </div>
        <button
          onClick={() => setStarted(true)}
          className="group flex items-center gap-3 rounded-xl bg-primary px-6 py-3.5 font-bold text-primary-foreground shadow-sm transition hover:opacity-90 active:scale-[0.98] sm:px-8"
        >
          Begin Assessment
          <ChevronRight className="h-5 w-5 group-hover:translate-x-1 transition-transform" />
        </button>
      </div>
    );
  }

  if (submitted) {
    return (
      <div className="mx-auto max-w-3xl py-8 sm:py-12">
        <div className="mb-8 text-center sm:mb-12">
          <div className="mb-5 inline-flex h-16 w-16 items-center justify-center rounded-2xl bg-primary/10 text-primary sm:h-20 sm:w-20">
            <Award className="h-10 w-10" />
          </div>
          <h3 className="mb-2 text-3xl font-bold text-foreground sm:text-4xl">Assessment Complete</h3>
          <p className="text-muted-foreground">Here is how you performed on this chapter.</p>
        </div>

        <div className="mb-8 grid gap-4 sm:grid-cols-2 sm:mb-10">
          <div className="rounded-2xl border border-border bg-white p-6 text-center shadow-sm sm:p-8">
            <p className="mb-2 text-4xl font-black text-primary sm:text-5xl">{percentage}%</p>
            <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Overall Score</p>
          </div>
          <div className="rounded-2xl border border-border bg-white p-6 text-center shadow-sm sm:p-8">
            <p className="mb-2 text-4xl font-black text-foreground sm:text-5xl">{score}/{questions.length}</p>
            <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Correct Answers</p>
          </div>
        </div>

        <div className="space-y-6">
          <h4 className="text-xl font-bold text-foreground px-2">Detailed Review</h4>
          {questions.map((q, idx) => {
            const isCorrect = answers[q.id] === q.correctIndex;
            return (
              <div key={q.id} className={`rounded-2xl border p-4 transition-all sm:p-6 ${isCorrect ? 'border-emerald-100 bg-emerald-50/30' : 'border-amber-100 bg-amber-50/30'}`}>
                <div className="flex items-start gap-4">
                  <div className={`mt-1 flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[10px] font-bold ${isCorrect ? 'bg-emerald-500 text-white' : 'bg-amber-500 text-white'}`}>
                    {idx + 1}
                  </div>
                  <div className="space-y-4">
                    <p className="font-bold text-foreground leading-tight">{q.question}</p>
                    <div className="space-y-2">
                      <p className={`text-sm ${isCorrect ? 'text-emerald-700' : 'text-amber-700'} flex items-center gap-2`}>
                        <CheckCircle2 className="h-4 w-4" />
                        Correct Answer: {q.options[q.correctIndex]}
                      </p>
                      {!isCorrect && (
                        <p className="text-sm text-muted-foreground">
                          Your Answer: {answers[q.id] !== undefined ? q.options[answers[q.id]] : 'Skipped'}
                        </p>
                      )}
                    </div>
                    <div className="rounded-2xl bg-white/50 border border-border/50 p-4 text-sm text-muted-foreground leading-relaxed">
                      <p className="text-[10px] font-bold uppercase tracking-widest mb-1 text-primary">AI Insight</p>
                      {q.explanation}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        <div className="mt-10 flex justify-center">
          <button
            onClick={() => {
              setStarted(false);
              setSubmitted(false);
              setCurrentIndex(0);
              setAnswers({});
            }}
            className="flex items-center gap-2 rounded-xl border border-border bg-white px-6 py-3 font-bold text-foreground transition-all hover:bg-muted sm:px-8"
          >
            <RefreshCw className="h-4 w-4" />
            Retake Assessment
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl py-4 sm:py-8">
      {/* Progress */}
      <div className="mb-8 space-y-4 sm:mb-12">
        <div className="flex flex-col gap-2 text-[10px] font-bold uppercase tracking-widest text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
          <span>Question {currentIndex + 1} of {questions.length}</span>
          <span className="flex items-center gap-2">
            <Clock className="h-3 w-3" />
            Time Remaining: 14:22
          </span>
        </div>
        <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${((currentIndex + 1) / questions.length) * 100}%` }}
            className="h-full bg-primary"
          />
        </div>
      </div>

      {/* Question */}
      <AnimatePresence mode="wait">
        <motion.div
          key={currentIndex}
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -20 }}
          transition={{ duration: 0.3 }}
          className="space-y-8"
        >
          <h3 className="text-xl font-bold leading-tight text-foreground sm:text-2xl">
            {currentQuestion.question}
          </h3>

          <div className="grid gap-3">
            {currentQuestion.options.map((option, idx) => {
              const isSelected = answers[currentQuestion.id] === idx;
              return (
                <button
                  key={idx}
                  onClick={() => handleSelect(idx)}
                  className={`flex items-center gap-3 rounded-2xl border p-4 text-left transition-all sm:gap-4 sm:p-5 ${
                    isSelected
                      ? "border-primary bg-primary/5 ring-1 ring-primary shadow-sm"
                      : "border-border bg-white hover:border-primary/30 hover:bg-muted/50"
                  }`}
                >
                  <div className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border text-xs font-bold transition-all ${
                    isSelected
                      ? "border-primary bg-primary text-primary-foreground"
                      : "border-border bg-muted/50 text-muted-foreground"
                  }`}>
                    {String.fromCharCode(65 + idx)}
                  </div>
                  <span className={`text-sm font-medium sm:text-base ${isSelected ? 'text-foreground' : 'text-muted-foreground'}`}>
                    {option}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="flex flex-col-reverse gap-3 pt-6 sm:flex-row sm:items-center sm:justify-between sm:pt-8">
            <button
              onClick={() => setCurrentIndex(Math.max(0, currentIndex - 1))}
              disabled={currentIndex === 0}
              className="flex items-center justify-center gap-2 rounded-xl border border-border bg-white px-4 py-2.5 text-sm font-bold text-muted-foreground transition-all hover:bg-muted disabled:opacity-30"
            >
              <ChevronLeft className="h-4 w-4" />
              Previous
            </button>
            <button
              onClick={handleNext}
              disabled={answers[currentQuestion.id] === undefined}
              className="flex items-center justify-center gap-2 rounded-xl bg-primary px-6 py-3 text-sm font-bold text-primary-foreground shadow-sm transition hover:opacity-90 active:scale-[0.98] disabled:opacity-50"
            >
              {isLastQuestion ? 'Submit Assessment' : 'Next Question'}
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </motion.div>
      </AnimatePresence>

      <div className="mt-10 flex items-start gap-3 rounded-2xl border border-slate-200 bg-slate-50 p-4 sm:mt-16 sm:items-center sm:gap-4">
        <div className="h-8 w-8 rounded-full bg-white border border-border flex items-center justify-center text-primary">
          <AlertCircle className="h-4 w-4" />
        </div>
        <p className="text-xs text-muted-foreground leading-relaxed">
          Stuck on a question? Use the <strong>Academic Copilot</strong> on the right to clarify the underlying concept before choosing an answer.
        </p>
      </div>
    </div>
  );
}
