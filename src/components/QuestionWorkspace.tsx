"use client";

import type { KeyboardEvent } from "react";
import { ChevronLeft, ChevronRight, RotateCcw } from "lucide-react";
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
      <div className="rounded-xl border border-[#262A34] bg-[#191B21] px-5 py-4">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#9CA3AF]">
          <div className="flex items-center gap-2">
            <span className="font-mono font-semibold text-amber-400">
              الموضوع {question.orderIndex} من {totalQuestions}
            </span>
            <span className="text-[#3E4352]">•</span>
            <span>
              {question.category === "Frontend"
                ? "الفرونت إند"
                : "الباك إند"}
            </span>
            <span className="text-[#3E4352]">•</span>
            <span>
              {question.difficulty === "senior"
                ? "مستوى Senior"
                : "مستوى Mid"}
            </span>
          </div>
          <span className="text-[11px] text-[#6B7280]">
            إجاباتك محفوظة تلقائيًا
          </span>
        </div>

        <h2 className="mt-2 text-lg font-bold text-[#F3F1EC] sm:text-xl">
          <span dir="ltr" className="inline-block">
            {question.topicTitle}
          </span>
        </h2>
      </div>

      {/* Card 1 — Multiple Choice */}
      <div className="rounded-xl border border-[#262A34] bg-[#191B21] p-5 sm:p-6">
        <div className="mb-4 flex items-start justify-between gap-3">
          <h3 className="text-sm font-semibold leading-relaxed text-[#F3F1EC] sm:text-base">
            {question.selectPrompt}
          </h3>
          <span className="shrink-0 rounded-md border border-[#2E323D] bg-[#1E2028] px-2.5 py-0.5 text-[11px] font-medium text-[#9CA3AF]">
            اختيار
          </span>
        </div>

        <div className="space-y-2.5">
          {question.options.map((option, idx) => {
            const isSelected = answer.selectedOptionId === option.id;
            const letter = ["أ", "ب", "ج", "د"][idx] ?? String(idx + 1);

            return (
              <label
                key={option.id}
                className={`flex cursor-pointer items-start gap-3 rounded-lg border px-4 py-3.5 transition-colors ${
                  isSelected
                    ? "border-teal-500/80 bg-teal-500/10 text-[#F3F1EC]"
                    : "border-[#262A34] bg-[#121317] text-[#D1CEC7] hover:border-[#3A3F4E] hover:text-[#F3F1EC]"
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
                      ? "border-teal-500 bg-teal-500 text-[#121317]"
                      : "border-[#343846] bg-[#1E2028] text-[#9CA3AF]"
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

      {/* Card 2 — Code & Explanation */}
      <div className="rounded-xl border border-[#262A34] bg-[#191B21] p-5 sm:p-6">
        <div className="mb-4 flex items-start justify-between gap-3">
          <h3 className="text-sm font-semibold leading-relaxed text-[#F3F1EC] sm:text-base">
            {question.textPrompt}
          </h3>
          <span className="shrink-0 rounded-md border border-[#2E323D] bg-[#1E2028] px-2.5 py-0.5 text-[11px] font-medium text-[#9CA3AF]">
            كود وشرح
          </span>
        </div>

        {/* Code Scratchpad */}
        <div className="overflow-hidden rounded-lg border border-[#262A34] bg-[#101216]">
          <div className="flex items-center justify-between border-b border-[#262A34] bg-[#16181E] px-3.5 py-2">
            <span
              dir="ltr"
              className="font-mono text-[11px] uppercase text-[#9CA3AF]"
            >
              مسودة الكود • {question.codeLanguage || "code"}
            </span>

            {question.codeStarter && (
              <button
                type="button"
                onClick={() =>
                  onUpdateAnswer({
                    codeAnswer: question.codeStarter ?? "",
                  })
                }
                className="inline-flex items-center gap-1 text-[11px] text-[#9CA3AF] transition-colors hover:text-[#F3F1EC]"
              >
                <RotateCcw className="h-3 w-3" />
                <span>رجّع القالب</span>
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
            placeholder="// اكتب الكود أو المثال هنا..."
            className="w-full resize-y bg-transparent p-4 font-mono text-xs leading-6 text-[#E5E2DC] placeholder:text-[#525666] focus:outline-none sm:text-sm"
          />
        </div>

        {/* Explanation Field */}
        <div className="mt-4 rounded-lg border border-[#262A34] bg-[#121317] p-3.5 focus-within:border-[#4B5063]">
          <div className="mb-1.5 flex items-center justify-between">
            <label
              htmlFor={`explanation-${question.id}`}
              className="text-xs font-medium text-[#9CA3AF]"
            >
              اشرح فكرتك بطريقتك:
            </label>
            <span className="font-mono text-[11px] text-[#6B7280]">
              {explanationLength} حرف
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
            placeholder="اكتب شرحك أو أي تفاصيل إضافية شايفها مهمة..."
            className="w-full resize-y bg-transparent text-sm leading-relaxed text-[#F3F1EC] placeholder:text-[#525666] focus:outline-none"
          />
        </div>
      </div>

      {/* Bottom Navigation */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#262A34] bg-[#191B21] px-5 py-3.5">
        <button
          type="button"
          disabled={currentIndex === 0 || isSubmitting}
          onClick={onPrevious}
          className="inline-flex items-center gap-1.5 rounded-lg border border-[#2E323D] bg-[#1E2028] px-4 py-2 text-sm font-medium text-[#D1CEC7] transition-colors hover:border-[#4B5063] hover:text-[#F3F1EC] disabled:cursor-not-allowed disabled:opacity-40"
        >
          <ChevronRight className="h-4 w-4" />
          <span>اللي قبله</span>
        </button>

        <div className="flex flex-wrap items-center gap-2.5">
          {!isLast && (
            <button
              type="button"
              disabled={isSubmitting}
              onClick={onSkip}
              className="rounded-lg border border-[#2E323D] bg-[#1E2028] px-4 py-2 text-sm font-medium text-[#D1CEC7] transition-colors hover:border-[#4B5063] hover:text-[#F3F1EC] disabled:opacity-50"
            >
              أجّله دلوقتي
            </button>
          )}

          <button
            type="button"
            disabled={isSubmitting}
            onClick={onNext}
            className="inline-flex items-center gap-1.5 rounded-lg bg-teal-500 px-5 py-2 text-sm font-bold text-[#121317] transition-colors hover:bg-teal-400 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <span>
              {isLast
                ? isSubmitting
                  ? "بنراجع إجاباتك..."
                  : "خلصت، ورّيني التقييم"
                : "السؤال اللي بعده"}
            </span>
            {!isLast && <ChevronLeft className="h-4 w-4" />}
          </button>
        </div>
      </div>
    </section>
  );
}
