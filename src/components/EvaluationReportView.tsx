"use client";

import { useState } from "react";
import {
  ChevronDown,
  ChevronUp,
  Printer,
  RefreshCw,
  Star,
} from "lucide-react";
import type { EvaluationReport, RatingLevel } from "@/types/interview";

interface EvaluationReportViewProps {
  report: EvaluationReport;
  onRetake: () => void;
  isRetaking: boolean;
}

type ReportFilter = "all" | "passed" | "needs_work";

function getBadgeStyle(level: RatingLevel): {
  classes: string;
  dot: string;
} {
  switch (level) {
    case "excellent":
    case "good":
      return {
        classes: "border-emerald-500/25 bg-emerald-500/10 text-emerald-300",
        dot: "bg-emerald-400",
      };
    case "needs_polish":
    case "superficial":
      return {
        classes: "border-amber-500/25 bg-amber-500/10 text-amber-300",
        dot: "bg-amber-400",
      };
    case "needs_review":
    default:
      return {
        classes: "border-red-500/25 bg-red-500/10 text-red-300",
        dot: "bg-red-400",
      };
  }
}

function stripLeadingEmoji(label: string): string {
  return label.replace(/^[✅🟡🔴]\s*/, "");
}

export function EvaluationReportView({
  report,
  onRetake,
  isRetaking,
}: EvaluationReportViewProps) {
  const [expandedId, setExpandedId] = useState<string | null>(
    report.evaluations[0]?.questionId ?? null
  );
  const [filter, setFilter] = useState<ReportFilter>("all");

  const passedCount = report.evaluations.filter(
    (e) => e.ratingLevel === "excellent" || e.ratingLevel === "good"
  ).length;
  const amberCount = report.evaluations.filter(
    (e) =>
      e.ratingLevel === "needs_polish" || e.ratingLevel === "superficial"
  ).length;
  const redCount = report.evaluations.filter(
    (e) => e.ratingLevel === "needs_review"
  ).length;

  const filteredEvaluations = report.evaluations.filter((item) => {
    if (filter === "passed") {
      return item.ratingLevel === "excellent" || item.ratingLevel === "good";
    }
    if (filter === "needs_work") {
      return item.ratingLevel !== "excellent" && item.ratingLevel !== "good";
    }
    return true;
  });

  const radius = 36;
  const circumference = 2 * Math.PI * radius;
  const dashOffset =
    circumference - (report.overallScore / 100) * circumference;

  return (
    <div className="mx-auto max-w-5xl space-y-6 pb-12">
      {/* Summary Header */}
      <div className="rounded-xl border border-zinc-800 bg-[#111114] p-6">
        <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-center">
          <div className="space-y-2">
            <h2 className="text-xl font-bold text-zinc-100 sm:text-2xl">
              التقييم النهائي
            </h2>
            <p className="text-sm text-zinc-400 sm:text-base">
              {report.summarySubtitle}
            </p>

            <div className="flex flex-wrap items-center gap-2 pt-2 text-xs font-medium">
              <span className="inline-flex items-center gap-1.5 rounded-md border border-zinc-800 bg-zinc-900 px-2.5 py-1 text-zinc-300">
                <span className="h-2 w-2 rounded-full bg-emerald-400" />
                ممتاز / صح: {passedCount}
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-md border border-zinc-800 bg-zinc-900 px-2.5 py-1 text-zinc-300">
                <span className="h-2 w-2 rounded-full bg-amber-400" />
                يحتاج ضبط / سطحي: {amberCount}
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-md border border-zinc-800 bg-zinc-900 px-2.5 py-1 text-zinc-300">
                <span className="h-2 w-2 rounded-full bg-red-400" />
                محتاج مراجعة: {redCount}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-4 self-center rounded-xl border border-zinc-800 bg-[#09090B] px-5 py-3 md:self-auto">
            <div className="relative flex h-20 w-20 items-center justify-center">
              <svg className="h-20 w-20 -rotate-90" viewBox="0 0 88 88">
                <circle
                  cx="44"
                  cy="44"
                  r={radius}
                  stroke="#27272A"
                  strokeWidth="6"
                  fill="none"
                />
                <circle
                  cx="44"
                  cy="44"
                  r={radius}
                  stroke="#14B8A6"
                  strokeWidth="6"
                  strokeLinecap="round"
                  fill="none"
                  strokeDasharray={circumference}
                  strokeDashoffset={dashOffset}
                />
              </svg>
              <div className="absolute inset-0 flex items-center justify-center">
                <span className="font-mono text-lg font-bold text-zinc-100">
                  {report.overallScore}%
                </span>
              </div>
            </div>
            <div>
              <div className="text-xs text-zinc-500">التقييم العام</div>
              <div className="mt-1 flex items-center gap-0.5">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star
                    key={i}
                    className={`h-4 w-4 ${
                      i < report.starRating
                        ? "fill-amber-400 text-amber-400"
                        : "text-zinc-700"
                    }`}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Breakdown Table */}
      <div className="overflow-hidden rounded-xl border border-zinc-800 bg-[#111114]">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-zinc-800 bg-zinc-900/50 px-5 py-3">
          <div className="text-xs font-semibold text-zinc-300 sm:text-sm">
            تفاصيل الأداء ({filteredEvaluations.length})
          </div>
          <div className="flex items-center gap-1 rounded-lg border border-zinc-800 bg-[#09090B] p-1 text-xs font-medium">
            <button
              type="button"
              onClick={() => setFilter("all")}
              className={`rounded-md px-2.5 py-1 transition-colors ${
                filter === "all"
                  ? "bg-zinc-800 text-zinc-100"
                  : "text-zinc-500 hover:text-zinc-300"
              }`}
            >
              الكل ({report.evaluations.length})
            </button>
            <button
              type="button"
              onClick={() => setFilter("passed")}
              className={`rounded-md px-2.5 py-1 transition-colors ${
                filter === "passed"
                  ? "bg-zinc-800 text-zinc-100"
                  : "text-zinc-500 hover:text-zinc-300"
              }`}
            >
              الناجحة ({passedCount})
            </button>
            <button
              type="button"
              onClick={() => setFilter("needs_work")}
              className={`rounded-md px-2.5 py-1 transition-colors ${
                filter === "needs_work"
                  ? "bg-zinc-800 text-zinc-100"
                  : "text-zinc-500 hover:text-zinc-300"
              }`}
            >
              تحتاج مراجعة ({amberCount + redCount})
            </button>
          </div>
        </div>

        <div className="divide-y divide-zinc-800/80">
          {filteredEvaluations.map((item, idx) => {
            const isExpanded = expandedId === item.questionId;
            const badge = getBadgeStyle(item.ratingLevel);

            return (
              <div key={item.questionId}>
                <button
                  type="button"
                  onClick={() =>
                    setExpandedId(isExpanded ? null : item.questionId)
                  }
                  className="grid w-full grid-cols-12 items-center gap-2 px-5 py-3.5 text-right transition-colors hover:bg-zinc-900/50"
                >
                  <div className="col-span-6 flex items-center gap-2.5 sm:col-span-7">
                    <span className="font-mono text-xs text-zinc-500">
                      {idx + 1}.
                    </span>
                    <span
                      dir="ltr"
                      className="truncate text-sm font-medium text-zinc-100"
                    >
                      {item.topicTitle}
                    </span>
                    {isExpanded ? (
                      <ChevronUp className="h-4 w-4 shrink-0 text-zinc-400" />
                    ) : (
                      <ChevronDown className="h-4 w-4 shrink-0 text-zinc-600" />
                    )}
                  </div>

                  <div className="col-span-6 flex items-center justify-end sm:col-span-5">
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-xs font-medium ${badge.classes}`}
                    >
                      <span
                        className={`h-1.5 w-1.5 rounded-full ${badge.dot}`}
                      />
                      {stripLeadingEmoji(item.ratingLabel)}
                    </span>
                  </div>
                </button>

                {isExpanded && (
                  <div className="space-y-4 border-t border-zinc-800 bg-[#09090B] px-5 py-4 text-sm">
                    <div className="rounded-lg border border-zinc-800 bg-[#111114] p-3.5">
                      <div className="mb-1 text-xs font-semibold text-teal-400">
                        ملاحظات المقيّم:
                      </div>
                      <p className="leading-relaxed text-zinc-200">
                        {item.seniorFeedback}
                      </p>
                    </div>

                    <div className="grid gap-3 md:grid-cols-2">
                      <div className="rounded-lg border border-zinc-800 bg-[#111114] p-3.5">
                        <div className="mb-1.5 text-xs font-semibold text-zinc-400">
                          اختيارك:
                        </div>
                        <p
                          className={`text-xs leading-relaxed ${
                            item.selectCorrect
                              ? "text-emerald-300"
                              : "text-red-300"
                          }`}
                        >
                          {item.selectedOptionText ?? "لم يتم اختيار إجابة"}
                        </p>
                        {!item.selectCorrect && item.correctOptionText && (
                          <div className="mt-2 border-t border-zinc-800 pt-2">
                            <span className="text-[11px] font-semibold text-emerald-400">
                              الإجابة الصحيحة:
                            </span>
                            <p className="mt-0.5 text-xs text-zinc-300">
                              {item.correctOptionText}
                            </p>
                          </div>
                        )}
                      </div>

                      <div className="rounded-lg border border-zinc-800 bg-[#111114] p-3.5">
                        <div className="mb-1.5 text-xs font-semibold text-zinc-400">
                          إجابتك المكتوبة:
                        </div>
                        {item.candidateExplanation ? (
                          <p className="text-xs leading-relaxed text-zinc-200">
                            {item.candidateExplanation}
                          </p>
                        ) : (
                          <p className="text-xs text-zinc-500">
                            لم تكتب شرحًا نصيًا لهذا السؤال.
                          </p>
                        )}
                        {item.candidateCode && (
                          <pre
                            dir="ltr"
                            className="mt-2 overflow-x-auto rounded-md border border-zinc-800 bg-[#09090B] p-2.5 font-mono text-[11px] text-zinc-200"
                          >
                            {item.candidateCode}
                          </pre>
                        )}
                      </div>
                    </div>

                    <div className="rounded-lg border border-zinc-800 bg-[#111114] p-3.5">
                      <div className="mb-1 text-xs font-semibold text-emerald-400">
                        الإجابة النموذجية:
                      </div>
                      <p className="whitespace-pre-line text-xs leading-relaxed text-zinc-200 sm:text-sm">
                        {item.idealAnswer}
                      </p>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Recommendations */}
      <div className="rounded-xl border border-zinc-800 bg-[#111114] p-6">
        <h3 className="mb-3 text-base font-bold text-zinc-100">
          التوصيات والخطوات القادمة
        </h3>
        <ul className="space-y-2 text-sm text-zinc-300">
          {report.recommendations.map((rec, i) => (
            <li key={i} className="flex items-start gap-2.5">
              <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-teal-500" />
              <span className="leading-relaxed">{rec}</span>
            </li>
          ))}
        </ul>
      </div>

      {/* Footer Actions */}
      <div className="rounded-xl border border-zinc-800 bg-[#111114] p-6">
        <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
          <div className="space-y-1.5">
            <h3 className="text-base font-bold text-zinc-100">النتيجة النهائية</h3>
            <span className="inline-block rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-1 text-sm font-medium text-teal-300">
              {report.verdict}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-2 rounded-lg border border-zinc-800 bg-zinc-900 px-4 py-2 text-sm font-medium text-zinc-200 transition-colors hover:border-zinc-700 hover:text-white"
            >
              <Printer className="h-4 w-4" />
              <span>طباعة / PDF</span>
            </button>

            <button
              type="button"
              disabled={isRetaking}
              onClick={onRetake}
              className="inline-flex items-center gap-2 rounded-lg bg-teal-500 px-4 py-2 text-sm font-semibold text-zinc-950 transition-colors hover:bg-teal-400 disabled:opacity-60"
            >
              <RefreshCw
                className={`h-4 w-4 ${isRetaking ? "animate-spin" : ""}`}
              />
              <span>إعادة الإنترفيو بأسئلة جديدة</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
