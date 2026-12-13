"use client";

import { Clock, Terminal, User } from "lucide-react";

interface TopHeaderProps {
  title: string;
  remainingSeconds: number;
  currentIndex: number;
  totalQuestions: number;
  answeredCount: number;
  isCompleted: boolean;
  isSubmitting: boolean;
  onFinishEarly: () => void;
}

function formatTimer(totalSeconds: number): string {
  const safe = Math.max(0, totalSeconds);
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

export function TopHeader({
  title,
  remainingSeconds,
  currentIndex,
  totalQuestions,
  answeredCount,
  isCompleted,
  isSubmitting,
  onFinishEarly,
}: TopHeaderProps) {
  const isLowTime = remainingSeconds <= 300;
  const progressPct =
    totalQuestions > 0 ? Math.round((answeredCount / totalQuestions) * 100) : 0;

  return (
    <header className="sticky top-0 z-30 border-b border-zinc-800 bg-[#09090B]/95 backdrop-blur-sm">
      <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
        {/* Right Side (Start in RTL) */}
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-zinc-800 bg-zinc-900 text-teal-400">
            <Terminal className="h-4 w-4" />
          </div>
          <div>
            <h1 className="text-sm font-semibold text-zinc-100 sm:text-base">
              {title}
            </h1>
            <p className="text-xs text-zinc-500">
              تقييم تقني شامل — Frontend &amp; Backend
            </p>
          </div>
        </div>

        {/* Left Side (End in RTL) */}
        <div className="flex flex-wrap items-center gap-2.5">
          {!isCompleted && totalQuestions > 0 && (
            <button
              type="button"
              disabled={isSubmitting}
              onClick={onFinishEarly}
              className="rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-1.5 text-xs font-medium text-zinc-200 transition-colors hover:border-zinc-500 hover:bg-zinc-800 disabled:opacity-50"
            >
              إنهاء التقييم
            </button>
          )}

          {!isCompleted && (
            <div
              className={`flex items-center gap-2 rounded-lg border px-3 py-1.5 text-xs font-medium ${
                isLowTime
                  ? "border-red-500/40 bg-red-950/30 text-red-300"
                  : "border-zinc-800 bg-zinc-900 text-zinc-300"
              }`}
            >
              <Clock
                className={`h-3.5 w-3.5 ${
                  isLowTime ? "text-red-400" : "text-teal-400"
                }`}
              />
              <span
                dir="ltr"
                className={`font-mono font-semibold ${
                  isLowTime ? "text-red-300" : "text-zinc-100"
                }`}
              >
                {formatTimer(remainingSeconds)}
              </span>
              {totalQuestions > 0 && (
                <>
                  <span className="text-zinc-700">|</span>
                  <span className="text-zinc-400">
                    <span className="font-semibold text-zinc-100">
                      {currentIndex + 1}
                    </span>
                    <span> / {totalQuestions}</span>
                  </span>
                </>
              )}
            </div>
          )}

          <div className="flex items-center gap-2 rounded-lg border border-zinc-800 bg-zinc-900 px-2.5 py-1.5 text-xs text-zinc-300">
            <User className="h-3.5 w-3.5 text-zinc-400" />
            <span className="hidden sm:inline">مرشح تقييم</span>
          </div>
        </div>
      </div>

      {/* Minimal 2px Progress Line */}
      {!isCompleted && totalQuestions > 0 && (
        <div className="h-[2px] w-full bg-zinc-900">
          <div
            className="h-full bg-teal-500 transition-all duration-300"
            style={{ width: `${progressPct}%` }}
          />
        </div>
      )}
    </header>
  );
}
