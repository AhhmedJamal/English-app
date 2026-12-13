"use client";

import { useCallback, useEffect, useState } from "react";
import { Loader2 } from "lucide-react";
import { ALL_ROADMAP_POINTS } from "@/lib/roadmapPoints";
import type {
  CandidateAnswer,
  ClientQuestion,
  EvaluationReport,
} from "@/types/interview";
import { TopHeader } from "./TopHeader";
import { TopicsSidebar } from "./TopicsSidebar";
import { QuestionWorkspace } from "./QuestionWorkspace";
import { EvaluationReportView } from "./EvaluationReportView";

const SESSION_STORAGE_KEY = "senior_interview_point_session_v1";
const TRACK_TITLE =
  "اختبار تقني: Full-Stack Developer (React, Next.js & Laravel)";
const DEFAULT_DURATION_SECONDS = 60 * 60;

interface PersistedPointSession {
  currentPointIndex: number;
  questionsByPointKey: Record<string, ClientQuestion>;
  answersByPointKey: Record<string, CandidateAnswer>;
  remainingSeconds: number;
  report: EvaluationReport | null;
}

export function InterviewSimulator() {
  const [currentPointIndex, setCurrentPointIndex] = useState<number>(0);
  const [questionsByPointKey, setQuestionsByPointKey] = useState<
    Record<string, ClientQuestion>
  >({});
  const [answersByPointKey, setAnswersByPointKey] = useState<
    Record<string, CandidateAnswer>
  >({});
  const [remainingSeconds, setRemainingSeconds] = useState<number>(
    DEFAULT_DURATION_SECONDS
  );
  const [report, setReport] = useState<EvaluationReport | null>(null);
  const [isHydrated, setIsHydrated] = useState<boolean>(false);
  const [isLoadingQuestion, setIsLoadingQuestion] = useState<boolean>(false);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const currentPoint =
    ALL_ROADMAP_POINTS[currentPointIndex] ?? ALL_ROADMAP_POINTS[0];
  const totalPoints = ALL_ROADMAP_POINTS.length;

  // Restore session from localStorage on mount
  useEffect(() => {
    let cancelled = false;

    async function restore() {
      try {
        const raw = localStorage.getItem(SESSION_STORAGE_KEY);
        if (raw) {
          const saved = JSON.parse(raw) as PersistedPointSession;
          await Promise.resolve();
          if (cancelled) return;
          if (typeof saved.currentPointIndex === "number") {
            setCurrentPointIndex(
              Math.max(0, Math.min(totalPoints - 1, saved.currentPointIndex))
            );
          }
          if (saved.questionsByPointKey) {
            setQuestionsByPointKey(saved.questionsByPointKey);
          }
          if (saved.answersByPointKey) {
            setAnswersByPointKey(saved.answersByPointKey);
          }
          if (typeof saved.remainingSeconds === "number") {
            setRemainingSeconds(saved.remainingSeconds);
          }
          setReport(saved.report ?? null);
        }
      } catch {
        // Ignore invalid storage
      } finally {
        if (!cancelled) setIsHydrated(true);
      }
    }

    void restore();
    return () => {
      cancelled = true;
    };
  }, [totalPoints]);

  // Persist session changes
  useEffect(() => {
    if (!isHydrated) return;
    try {
      const snapshot: PersistedPointSession = {
        currentPointIndex,
        questionsByPointKey,
        answersByPointKey,
        remainingSeconds,
        report,
      };
      localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(snapshot));
    } catch {
      // Ignore quota errors
    }
  }, [
    isHydrated,
    currentPointIndex,
    questionsByPointKey,
    answersByPointKey,
    remainingSeconds,
    report,
  ]);

  // Fetch question for currentPoint on-demand if not cached
  useEffect(() => {
    if (!isHydrated || report || !currentPoint) return;
    if (questionsByPointKey[currentPoint.key]) return;

    let cancelled = false;
    async function loadPointQuestion() {
      setIsLoadingQuestion(true);
      setErrorMsg(null);
      try {
        const res = await fetch("/api/interview/topic-question", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            branchTitle: currentPoint.branchName,
            pointName: currentPoint.pointName,
          }),
        });
        if (!res.ok) throw new Error("تعذر تحميل سؤال النقطة الحالية");
        const data = (await res.json()) as { question: ClientQuestion };
        if (cancelled || !data.question) return;

        const q: ClientQuestion = {
          ...data.question,
          orderIndex: currentPoint.index + 1,
          topicTitle: `${currentPoint.branchName} — ${currentPoint.pointName}`,
        };

        setQuestionsByPointKey((prev) => ({
          ...prev,
          [currentPoint.key]: q,
        }));

        setAnswersByPointKey((prev) => {
          if (prev[currentPoint.key]) return prev;
          return {
            ...prev,
            [currentPoint.key]: {
              questionId: q.id,
              topicId: q.topicId,
              selectedOptionId: null,
              codeAnswer: q.codeStarter ?? "",
              explanationAnswer: "",
              isSkipped: false,
            },
          };
        });
      } catch (err) {
        if (!cancelled) {
          setErrorMsg(
            err instanceof Error ? err.message : "حدث خطأ في تحميل السؤال"
          );
        }
      } finally {
        if (!cancelled) setIsLoadingQuestion(false);
      }
    }

    void loadPointQuestion();
    return () => {
      cancelled = true;
    };
  }, [isHydrated, report, currentPoint, questionsByPointKey]);

  const submitInterview = useCallback(async () => {
    if (isSubmitting) return;
    setIsSubmitting(true);
    setErrorMsg(null);
    try {
      const answeredList = Object.values(answersByPointKey);
      const fallbackCurrent = currentPoint
        ? answersByPointKey[currentPoint.key]
        : undefined;
      const payloadAnswers =
        answeredList.length > 0
          ? answeredList
          : fallbackCurrent
          ? [fallbackCurrent]
          : [];

      const res = await fetch("/api/interview/evaluate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ answers: payloadAnswers }),
      });

      if (!res.ok) {
        throw new Error("تعذر تقييم الإجابات، يرجى المحاولة مرة أخرى.");
      }

      const evaluation: EvaluationReport = await res.json();
      setReport(evaluation);
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : "حدث خطأ أثناء إرسال التقييم."
      );
    } finally {
      setIsSubmitting(false);
    }
  }, [answersByPointKey, currentPoint, isSubmitting]);

  // Countdown timer
  useEffect(() => {
    if (!isHydrated || report) return;

    const timer = setInterval(() => {
      setRemainingSeconds((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          void submitInterview();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [isHydrated, report, submitInterview]);

  const currentQuestion = currentPoint
    ? questionsByPointKey[currentPoint.key]
    : undefined;
  const currentAnswer: CandidateAnswer | undefined = currentPoint
    ? answersByPointKey[currentPoint.key] ??
      (currentQuestion
        ? {
            questionId: currentQuestion.id,
            topicId: currentQuestion.topicId,
            selectedOptionId: null,
            codeAnswer: currentQuestion.codeStarter ?? "",
            explanationAnswer: "",
            isSkipped: false,
          }
        : undefined)
    : undefined;

  const answeredCount = ALL_ROADMAP_POINTS.filter((p) => {
    const ans = answersByPointKey[p.key];
    if (!ans) return false;
    return Boolean(
      ans.selectedOptionId ||
        ans.explanationAnswer.trim().length > 0 ||
        (ans.codeAnswer.trim().length > 0 &&
          !ans.codeAnswer.trim().startsWith("// اكتب مثالاً عمليًا"))
    );
  }).length;

  const handleUpdateAnswer = (patch: Partial<CandidateAnswer>) => {
    if (!currentPoint || !currentAnswer) return;
    setAnswersByPointKey((prev) => ({
      ...prev,
      [currentPoint.key]: {
        ...(prev[currentPoint.key] ?? currentAnswer),
        ...patch,
      },
    }));
  };

  const handleNext = () => {
    if (currentPointIndex < totalPoints - 1) {
      setCurrentPointIndex((i) => i + 1);
      window.scrollTo({ top: 0, behavior: "smooth" });
    } else {
      void submitInterview();
    }
  };

  const handleSkip = () => {
    if (!currentPoint || !currentAnswer) return;
    handleUpdateAnswer({ isSkipped: true });
    if (currentPointIndex < totalPoints - 1) {
      setCurrentPointIndex((i) => i + 1);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const handlePrevious = () => {
    if (currentPointIndex > 0) {
      setCurrentPointIndex((i) => i - 1);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const handleRetake = () => {
    localStorage.removeItem(SESSION_STORAGE_KEY);
    setCurrentPointIndex(0);
    setQuestionsByPointKey({});
    setAnswersByPointKey({});
    setRemainingSeconds(DEFAULT_DURATION_SECONDS);
    setReport(null);
  };

  return (
    <div className="min-h-screen text-[#F3F1EC]">
      <TopHeader
        title={TRACK_TITLE}
        remainingSeconds={remainingSeconds}
        currentIndex={currentPointIndex}
        totalQuestions={totalPoints}
        answeredCount={answeredCount}
        isCompleted={Boolean(report)}
        isSubmitting={isSubmitting}
        onFinishEarly={() => void submitInterview()}
      />

      <main className="mx-auto max-w-[1440px] px-4 py-6 sm:px-6">
        {errorMsg && (
          <div className="mb-5 rounded-xl border border-red-500/40 bg-red-950/30 px-4 py-3 text-sm text-red-200">
            {errorMsg}
          </div>
        )}

        {!isHydrated ? (
          <div className="flex min-h-[60vh] flex-col items-center justify-center gap-3 text-[#9CA3AF]">
            <Loader2 className="h-7 w-7 animate-spin text-teal-400" />
            <p className="text-sm font-medium">بنجهزلك خريطة الأسئلة...</p>
          </div>
        ) : report ? (
          <EvaluationReportView
            report={report}
            onRetake={handleRetake}
            isRetaking={false}
          />
        ) : (
          <div className="flex flex-col gap-6 lg:flex-row lg:items-start">
            <TopicsSidebar
              currentPoint={currentPoint}
              answersByPointKey={answersByPointKey}
              onSelectPointIndex={(idx) => {
                setCurrentPointIndex(idx);
                window.scrollTo({ top: 0, behavior: "smooth" });
              }}
            />

            {isLoadingQuestion || !currentQuestion || !currentAnswer ? (
              <div className="flex min-h-[50vh] flex-1 flex-col items-center justify-center gap-3 rounded-xl border border-[#262A34] bg-[#191B21]">
                <Loader2 className="h-6 w-6 animate-spin text-teal-400" />
                <p className="text-xs text-[#9CA3AF]">
                  جاري تحميل سؤال: {currentPoint?.pointName}
                </p>
              </div>
            ) : (
              <QuestionWorkspace
                question={currentQuestion}
                answer={currentAnswer}
                currentIndex={currentPointIndex}
                totalQuestions={totalPoints}
                isSubmitting={isSubmitting}
                onUpdateAnswer={handleUpdateAnswer}
                onNext={handleNext}
                onSkip={handleSkip}
                onPrevious={handlePrevious}
              />
            )}
          </div>
        )}
      </main>
    </div>
  );
}
