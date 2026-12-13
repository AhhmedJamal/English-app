"use client";

import { Clock, Coffee, User } from "lucide-react";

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

function getEncouragement(answered: number, total: number): string {
  if (answered === 0) return "ابدأ براحتك — ركّز في الفكرة قبل الكود";
  if (answered < Math.ceil(total / 3))
    return `بداية كويسة — خلصت ${answered} من ${total}`;
  if (answered < total)
    return `عاش، مكمل كويس — باقي ${total - answered} موضوع`;
  return "ممتاز، غطيت كل المواضيع!";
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
    <header className="sticky top-0 z-30 border-b border-[#262A34] bg-[#16181E]/95 backdrop-blur-sm">
      <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-3 px-4 py-3.5 sm:px-6">
        {/* Right Side (Start in RTL) */}
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#2E323D] bg-[#1E2028] text-amber-400">
            <Coffee className="h-4.5 w-4.5" />
          </div>
          <div>
            <h1 className="text-sm font-bold text-[#F3F1EC] sm:text-base">
              {title}
            </h1>
            <p className="text-xs text-[#9CA3AF]">
              {isCompleted
                ? "خلصت الجلسة — دي خلاصة تقييمك"
                : getEncouragement(answeredCount, totalQuestions)}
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
              className="rounded-lg border border-[#343846] bg-[#1E2028] px-3.5 py-1.5 text-xs font-medium text-[#E5E2DC] transition-colors hover:border-[#4B5063] hover:bg-[#252833] disabled:opacity-50"
            >
              إنهاء وعرض النتيجة
            </button>
          )}

          {!isCompleted && (
            <div
              className={`flex items-center gap-2 rounded-lg border px-3 py-1.5 text-xs font-medium ${
                isLowTime
                  ? "border-red-500/40 bg-red-950/30 text-red-200"
                  : "border-[#2E323D] bg-[#1A1C23] text-[#D1CEC7]"
              }`}
            >
              <Clock
                className={`h-3.5 w-3.5 ${
                  isLowTime ? "text-red-400" : "text-amber-400"
                }`}
              />
              <span
                dir="ltr"
                className={`font-mono font-semibold ${
                  isLowTime ? "text-red-200" : "text-[#F3F1EC]"
                }`}
              >
                {formatTimer(remainingSeconds)}
              </span>
              {totalQuestions > 0 && (
                <>
                  <span className="text-[#3E4352]">•</span>
                  <span className="text-[#9CA3AF]">
                    سؤال{" "}
                    <span className="font-semibold text-[#F3F1EC]">
                      {currentIndex + 1}
                    </span>{" "}
                    من {totalQuestions}
                  </span>
                </>
              )}
            </div>
          )}

          <div className="flex items-center gap-2 rounded-lg border border-[#2E323D] bg-[#1A1C23] px-3 py-1.5 text-xs text-[#D1CEC7]">
            <User className="h-3.5 w-3.5 text-[#9CA3AF]" />
            <span className="hidden sm:inline">أهلاً يا هندسة</span>
          </div>
        </div>
      </div>

      {/* Warm Progress Hairline */}
      {!isCompleted && totalQuestions > 0 && (
        <div className="h-[2px] w-full bg-[#1E2028]">
          <div
            className="h-full bg-teal-500 transition-all duration-300"
            style={{ width: `${progressPct}%` }}
          />
        </div>
      )}
    </header>
  );
}
