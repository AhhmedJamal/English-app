"use client";

import type { KeyboardEvent } from "react";
import {
  ChevronLeft,
  ChevronRight,
  RotateCcw,
} from "lucide-react";
import type { CandidateAnswer, ClientQuestion } from "@/types/interview";

interface QuestionWorkspaceProps {
  question: ClientQuestion;
  answer: CandidateAnswer;
  currentIndex: number;
  totalQuestions: number;
  isSubmitting: boolean;
  onUpdateAnswer: (patch: Partial<CandidateAnswer>) => void;
  onNext: () => void;
  onSkip: () => void;
  onPrevious: () => void;
}

export function QuestionWorkspace({
  question,
  answer,
  currentIndex,
  totalQuestions,
  isSubmitting,
  onUpdateAnswer,
  onNext,
  onSkip,
  onPrevious,
}: QuestionWorkspaceProps) {
  const isLast = currentIndex === totalQuestions - 1;
  const explanationLength = answer.explanationAnswer.trim().length;

  const handleCodeKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Tab") {
      e.preventDefault();
      const target = e.currentTarget;
      const start = target.selectionStart;
      const end = target.selectionEnd;
      const current = answer.codeAnswer;
      const updated =
        current.substring(0, start) + "  " + current.substring(end);
      onUpdateAnswer({ codeAnswer: updated, isSkipped: false });
      requestAnimationFrame(() => {
        target.selectionStart = target.selectionEnd = start + 2;
      });
    }
  };

  return (
    <section className="flex-1 space-y-5">
      {/* Topic Header */}
      <div className="rounded-xl border border-zinc-800 bg-[#111114] px-5 py-4">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-zinc-500">
          <div className="flex items-center gap-2">
            <span className="font-mono font-semibold text-zinc-400">
              {String(question.orderIndex).padStart(2, "0")} / {totalQuestions}
            </span>
            <span>•</span>
            <span className="text-zinc-300">
              {question.category === "Frontend" ? "Frontend" : "Backend"}
            </span>
            <span>•</span>
            <span className="text-zinc-400">
              {question.difficulty === "senior" ? "Senior" : "Mid"}
            </span>
          </div>
          <span>حفظ تلقائي</span>
        </div>

        <h2 className="mt-2 text-lg font-bold text-zinc-100 sm:text-xl">
          <span dir="ltr" className="inline-block">
            {question.topicTitle}
          </span>
        </h2>
      </div>

      {/* Card 1 — Multiple Choice (Select) */}
      <div className="rounded-xl border border-zinc-800 bg-[#111114] p-5 sm:p-6">
        <div className="mb-4 flex items-start justify-between gap-3">
          <h3 className="text-sm font-semibold leading-relaxed text-zinc-100 sm:text-base">
            {question.selectPrompt}
          </h3>
          <span className="shrink-0 rounded border border-zinc-800 bg-zinc-900 px-2 py-0.5 font-mono text-[11px] text-zinc-400">
            Select
          </span>
        </div>

        <div className="space-y-2">
          {question.options.map((option, idx) => {
            const isSelected = answer.selectedOptionId === option.id;
            const letter = ["أ", "ب", "ج", "د"][idx] ?? String(idx + 1);

            return (
              <label
                key={option.id}
                className={`flex cursor-pointer items-start gap-3 rounded-lg border px-4 py-3 transition-colors ${
                  isSelected
                    ? "border-teal-500 bg-teal-500/10 text-zinc-100"
                    : "border-zinc-800 bg-[#09090B] text-zinc-300 hover:border-zinc-700 hover:text-zinc-100"
                }`}
              >
                <input
                  type="radio"
                  name={`question-${question.id}`}
                  value={option.id}
                  checked={isSelected}
                  onChange={() =>
                    onUpdateAnswer({
                      selectedOptionId: option.id,
                      isSkipped: false,
                    })
                  }
                  className="sr-only"
                />

                <span
                  className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded border text-[11px] font-bold ${
                    isSelected
                      ? "border-teal-500 bg-teal-500 text-zinc-950"
                      : "border-zinc-700 bg-zinc-900 text-zinc-400"
                  }`}
                >
                  {letter}
                </span>
                <span className="text-sm leading-relaxed">{option.text}</span>
              </label>
            );
          })}
        </div>
      </div>

      {/* Card 2 — Code & Explanation (Text Field) */}
      <div className="rounded-xl border border-zinc-800 bg-[#111114] p-5 sm:p-6">
        <div className="mb-4 flex items-start justify-between gap-3">
          <h3 className="text-sm font-semibold leading-relaxed text-zinc-100 sm:text-base">
            {question.textPrompt}
          </h3>
          <span className="shrink-0 rounded border border-zinc-800 bg-zinc-900 px-2 py-0.5 font-mono text-[11px] text-zinc-400">
            Code &amp; Text
          </span>
        </div>

        {/* Code Editor */}
        <div className="overflow-hidden rounded-lg border border-zinc-800 bg-[#09090B]">
          <div className="flex items-center justify-between border-b border-zinc-800 bg-zinc-900/60 px-3.5 py-2">
            <span
              dir="ltr"
              className="font-mono text-[11px] uppercase text-zinc-400"
            >
              {question.codeLanguage || "code"}
            </span>

            {question.codeStarter && (
              <button
                type="button"
                onClick={() =>
                  onUpdateAnswer({
                    codeAnswer: question.codeStarter ?? "",
                  })
                }
                className="inline-flex items-center gap-1 text-[11px] text-zinc-400 transition-colors hover:text-zinc-200"
              >
                <RotateCcw className="h-3 w-3" />
                <span>إعادة القالب</span>
              </button>
            )}
          </div>

          <textarea
            dir="ltr"
            spellCheck={false}
            value={answer.codeAnswer}
            onChange={(e) =>
              onUpdateAnswer({ codeAnswer: e.target.value, isSkipped: false })
            }
            onKeyDown={handleCodeKeyDown}
            rows={7}
            placeholder="// اكتب الكود هنا..."
            className="w-full resize-y bg-transparent p-4 font-mono text-xs leading-6 text-zinc-200 placeholder:text-zinc-600 focus:outline-none sm:text-sm"
          />
        </div>

        {/* Arabic Explanation */}
        <div className="mt-4 rounded-lg border border-zinc-800 bg-[#09090B] p-3.5 focus-within:border-zinc-600">
          <div className="mb-1.5 flex items-center justify-between">
            <label
              htmlFor={`explanation-${question.id}`}
              className="text-xs font-medium text-zinc-400"
            >
              الشرح الإضافي:
            </label>
            <span className="font-mono text-[11px] text-zinc-600">
              {explanationLength}
            </span>
          </div>
          <textarea
            id={`explanation-${question.id}`}
            dir="rtl"
            value={answer.explanationAnswer}
            onChange={(e) =>
              onUpdateAnswer({
                explanationAnswer: e.target.value,
                isSkipped: false,
              })
            }
            rows={3}
            placeholder="اكتب شرحك هنا..."
            className="w-full resize-y bg-transparent text-sm leading-relaxed text-zinc-100 placeholder:text-zinc-600 focus:outline-none"
          />
        </div>
      </div>

      {/* Bottom Action Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-zinc-800 bg-[#111114] px-5 py-3.5">
        <button
          type="button"
          disabled={currentIndex === 0 || isSubmitting}
          onClick={onPrevious}
          className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-800 bg-zinc-900 px-4 py-2 text-sm font-medium text-zinc-300 transition-colors hover:border-zinc-700 hover:text-zinc-100 disabled:cursor-not-allowed disabled:opacity-40"
        >
          <ChevronRight className="h-4 w-4" />
          <span>السابق</span>
        </button>

        <div className="flex flex-wrap items-center gap-2.5">
          {!isLast && (
            <button
              type="button"
              disabled={isSubmitting}
              onClick={onSkip}
              className="rounded-lg border border-zinc-800 bg-zinc-900 px-4 py-2 text-sm font-medium text-zinc-300 transition-colors hover:border-zinc-700 hover:text-zinc-100 disabled:opacity-50"
            >
              حفظ وتخطي
            </button>
          )}

          <button
            type="button"
            disabled={isSubmitting}
            onClick={onNext}
            className="inline-flex items-center gap-1.5 rounded-lg bg-teal-500 px-5 py-2 text-sm font-semibold text-zinc-950 transition-colors hover:bg-teal-400 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <span>
              {isLast
                ? isSubmitting
                  ? "جاري التقييم..."
                  : "إنهاء وعرض التقييم النهائي"
                : "التالي"}
            </span>
            {!isLast && <ChevronLeft className="h-4 w-4" />}
          </button>
        </div>
      </div>
    </section>
  );
}
