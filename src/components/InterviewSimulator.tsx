"use client";

import { useCallback, useEffect, useState } from "react";
import { Loader2 } from "lucide-react";
import type {
  CandidateAnswer,
  ClientQuestion,
  EvaluationReport,
  StartInterviewResponse,
  TrackSummary,
} from "@/types/interview";
import { TopHeader } from "./TopHeader";
import { TopicsSidebar } from "./TopicsSidebar";
import { QuestionWorkspace } from "./QuestionWorkspace";
import { EvaluationReportView } from "./EvaluationReportView";

const SESSION_STORAGE_KEY = "senior_interview_active_session_v3";
const SEEN_IDS_STORAGE_KEY = "senior_interview_seen_ids_v1";

interface PersistedSession {
  sessionId: string;
  trackId: string;
  trackTitle: string;
  availableTracks?: TrackSummary[];
  questions: ClientQuestion[];
  answers: Record<string, CandidateAnswer>;
  currentIndex: number;
  remainingSeconds: number;
  report: EvaluationReport | null;
}

function buildInitialAnswers(
  questions: ClientQuestion[]
): Record<string, CandidateAnswer> {
  const map: Record<string, CandidateAnswer> = {};
  for (const q of questions) {
    map[q.id] = {
      questionId: q.id,
      topicId: q.topicId,
      selectedOptionId: null,
      codeAnswer: q.codeStarter ?? "",
      explanationAnswer: "",
      isSkipped: false,
    };
  }
  return map;
}

function loadSeenIds(): string[] {
  try {
    const raw = localStorage.getItem(SEEN_IDS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveSeenIds(ids: string[]) {
  try {
    localStorage.setItem(SEEN_IDS_STORAGE_KEY, JSON.stringify(ids));
  } catch {
    // Ignore storage quota errors
  }
}

export function InterviewSimulator() {
  const [sessionId, setSessionId] = useState<string>("");
  const [trackId, setTrackId] = useState<string>(
    "fullstack-react-nextjs-laravel"
  );
  const [trackTitle, setTrackTitle] = useState<string>(
    "اختبار تقني: Full-Stack Developer (React, Next.js & Laravel)"
  );
  const [availableTracks, setAvailableTracks] = useState<TrackSummary[]>([
    {
      trackId: "fullstack-react-nextjs-laravel",
      trackTitle: "اختبار تقني: Full-Stack Developer (React, Next.js & Laravel)",
      topicCount: 12,
      questionCount: 36,
      durationMinutes: 45,
    },
    {
      trackId: "php-laravel-backend-roadmap",
      trackTitle: "اختبار تقني: PHP & Laravel Backend Engineering (15 Branches)",
      topicCount: 15,
      questionCount: 45,
      durationMinutes: 60,
    },
  ]);
  const [questions, setQuestions] = useState<ClientQuestion[]>([]);
  const [answers, setAnswers] = useState<Record<string, CandidateAnswer>>({});
  const [currentIndex, setCurrentIndex] = useState<number>(0);
  const [remainingSeconds, setRemainingSeconds] = useState<number>(45 * 60);
  const [report, setReport] = useState<EvaluationReport | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [activeSubtopic, setActiveSubtopic] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const startNewSession = useCallback(
    async (clearSeen = false, targetTrackId?: string) => {
      setIsLoading(true);
      setErrorMsg(null);
      try {
        const activeTrack = targetTrackId ?? trackId;
        const seenIds = clearSeen ? [] : loadSeenIds();
        const res = await fetch("/api/interview/start", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            seenQuestionIds: seenIds,
            trackId: activeTrack,
          }),
        });

        if (!res.ok) {
          throw new Error("فشل تحميل أسئلة المقابلة");
        }

        const data: StartInterviewResponse = await res.json();
        const initialAnswers = buildInitialAnswers(data.questions);
        const newIds = data.questions.map((q) => q.id);
        const updatedSeen = data.unseenPoolExhausted
          ? newIds
          : Array.from(new Set([...seenIds, ...newIds]));

        saveSeenIds(updatedSeen);

        const newSession: PersistedSession = {
          sessionId: data.sessionId,
          trackId: data.trackId,
          trackTitle: data.trackTitle,
          availableTracks: data.availableTracks,
          questions: data.questions,
          answers: initialAnswers,
          currentIndex: 0,
          remainingSeconds: data.durationMinutes * 60,
          report: null,
        };

        localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(newSession));

        setSessionId(newSession.sessionId);
        setTrackId(newSession.trackId);
        setTrackTitle(newSession.trackTitle);
        if (data.availableTracks?.length) {
          setAvailableTracks(data.availableTracks);
        }
        setQuestions(newSession.questions);
        setAnswers(newSession.answers);
        setCurrentIndex(0);
        setRemainingSeconds(newSession.remainingSeconds);
        setReport(null);
      } catch (err) {
        setErrorMsg(
          err instanceof Error ? err.message : "حدث خطأ غير متوقع أثناء البدء"
        );
      } finally {
        setIsLoading(false);
      }
    },
    [trackId]
  );

  // Restore existing session or start fresh on mount
  useEffect(() => {
    let cancelled = false;

    async function initSession() {
      try {
        const raw = localStorage.getItem(SESSION_STORAGE_KEY);
        if (raw) {
          const saved = JSON.parse(raw) as PersistedSession;
          if (!cancelled && saved?.questions?.length > 0) {
            await Promise.resolve();
            if (cancelled) return;
            setSessionId(saved.sessionId);
            if (saved.trackId) setTrackId(saved.trackId);
            setTrackTitle(saved.trackTitle);
            if (saved.availableTracks?.length) {
              setAvailableTracks(saved.availableTracks);
            }
            setQuestions(saved.questions);
            setAnswers(saved.answers);
            setCurrentIndex(saved.currentIndex ?? 0);
            setRemainingSeconds(saved.remainingSeconds ?? 45 * 60);
            setReport(saved.report ?? null);
            setIsLoading(false);
            return;
          }
        }
      } catch {
        // Fallback to starting new session
      }
      if (!cancelled) {
        await startNewSession();
      }
    }

    void initSession();
    return () => {
      cancelled = true;
    };
  }, [startNewSession]);

  // Persist session changes to localStorage
  useEffect(() => {
    if (isLoading || questions.length === 0) return;
    try {
      const snapshot: PersistedSession = {
        sessionId,
        trackId,
        trackTitle,
        availableTracks,
        questions,
        answers,
        currentIndex,
        remainingSeconds,
        report,
      };
      localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(snapshot));
    } catch {
      // Ignore storage quota errors
    }
  }, [
    isLoading,
    sessionId,
    trackId,
    trackTitle,
    availableTracks,
    questions,
    answers,
    currentIndex,
    remainingSeconds,
    report,
  ]);

  const submitInterview = useCallback(async () => {
    if (isSubmitting || questions.length === 0) return;
    setIsSubmitting(true);
    setErrorMsg(null);
    try {
      const orderedAnswers = questions.map(
        (q) =>
          answers[q.id] ?? {
            questionId: q.id,
            topicId: q.topicId,
            selectedOptionId: null,
            codeAnswer: "",
            explanationAnswer: "",
            isSkipped: true,
          }
      );

      const res = await fetch("/api/interview/evaluate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ answers: orderedAnswers }),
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
  }, [answers, isSubmitting, questions]);

  // Live countdown timer with auto-submit at 00:00
  useEffect(() => {
    if (isLoading || report || questions.length === 0) return;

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
  }, [isLoading, report, questions.length, submitInterview]);

  const handleSelectSubtopic = useCallback(
    async (branchTitle: string, pointName: string) => {
      try {
        const res = await fetch("/api/interview/topic-question", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ branchTitle, pointName }),
        });
        if (!res.ok) return;
        const data = (await res.json()) as { question: ClientQuestion };
        const q = data.question;
        if (!q) return;

        setActiveSubtopic(`${branchTitle}::${pointName}`);

        setQuestions((prev) => {
          const idx = prev.findIndex((item) => item.topicId === q.topicId);
          if (idx >= 0) {
            const copy = [...prev];
            copy[idx] = { ...q, orderIndex: copy[idx].orderIndex };
            setCurrentIndex(idx);
            return copy;
          }
          setCurrentIndex(prev.length);
          return [...prev, q];
        });

        setAnswers((prev) => {
          if (prev[q.id]) return prev;
          return {
            ...prev,
            [q.id]: {
              questionId: q.id,
              topicId: q.topicId,
              selectedOptionId: null,
              codeAnswer: q.codeStarter ?? "",
              explanationAnswer: "",
              isSkipped: false,
            },
          };
        });

        window.scrollTo({ top: 0, behavior: "smooth" });
      } catch {
        // Ignore transient fetch errors
      }
    },
    []
  );

  const currentQuestion = questions[currentIndex];
  const currentAnswer = currentQuestion ? answers[currentQuestion.id] : undefined;
  const answeredCount = questions.filter((q) => {
    const ans = answers[q.id];
    if (!ans) return false;
    const hasOption = Boolean(ans.selectedOptionId);
    const effectiveCode =
      ans.codeAnswer.trim() &&
      ans.codeAnswer.trim() !== (q.codeStarter ?? "").trim();
    const hasExplanation = ans.explanationAnswer.trim().length > 0;
    return hasOption || Boolean(effectiveCode) || hasExplanation;
  }).length;

  const handleUpdateAnswer = (patch: Partial<CandidateAnswer>) => {
    if (!currentQuestion) return;
    setAnswers((prev) => ({
      ...prev,
      [currentQuestion.id]: {
        ...(prev[currentQuestion.id] ?? {
          questionId: currentQuestion.id,
          topicId: currentQuestion.topicId,
          selectedOptionId: null,
          codeAnswer: currentQuestion.codeStarter ?? "",
          explanationAnswer: "",
          isSkipped: false,
        }),
        ...patch,
      },
    }));
  };

  const handleNext = () => {
    if (currentIndex < questions.length - 1) {
      setCurrentIndex((i) => i + 1);
      window.scrollTo({ top: 0, behavior: "smooth" });
    } else {
      void submitInterview();
    }
  };

  const handleSkip = () => {
    if (!currentQuestion) return;
    handleUpdateAnswer({ isSkipped: true });
    if (currentIndex < questions.length - 1) {
      setCurrentIndex((i) => i + 1);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const handlePrevious = () => {
    if (currentIndex > 0) {
      setCurrentIndex((i) => i - 1);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  return (
    <div className="min-h-screen text-slate-100">
      <TopHeader
        title={trackTitle}
        remainingSeconds={remainingSeconds}
        currentIndex={currentIndex}
        totalQuestions={questions.length}
        answeredCount={answeredCount}
        isCompleted={Boolean(report)}
        isSubmitting={isSubmitting}
        onFinishEarly={() => void submitInterview()}
      />

      <main className="mx-auto max-w-[1480px] px-4 py-6 sm:px-6">
        {errorMsg && (
          <div className="mb-5 rounded-xl border border-red-500/40 bg-red-500/10 px-4 py-3 text-sm text-red-300">
            {errorMsg}
          </div>
        )}

        {isLoading ? (
          <div className="flex min-h-[60vh] flex-col items-center justify-center gap-3 text-slate-300">
            <Loader2 className="h-8 w-8 animate-spin text-teal-400" />
            <p className="text-sm font-medium">
              جاري تجهيز أسئلة المقابلة التقنية...
            </p>
          </div>
        ) : report ? (
          <EvaluationReportView
            report={report}
            onRetake={() => void startNewSession(false)}
            isRetaking={isLoading}
          />
        ) : currentQuestion && currentAnswer ? (
          <div className="flex flex-col gap-6 lg:flex-row lg:items-start">
            <TopicsSidebar
              questions={questions}
              answers={answers}
              currentIndex={currentIndex}
              activeSubtopic={activeSubtopic}
              onSelectTopic={(idx) => {
                setActiveSubtopic(null);
                setCurrentIndex(idx);
                window.scrollTo({ top: 0, behavior: "smooth" });
              }}
              onSelectSubtopic={(branchTitle, pointName) =>
                void handleSelectSubtopic(branchTitle, pointName)
              }
            />

            <QuestionWorkspace
              question={currentQuestion}
              answer={currentAnswer}
              currentIndex={currentIndex}
              totalQuestions={questions.length}
              isSubmitting={isSubmitting}
              onUpdateAnswer={handleUpdateAnswer}
              onNext={handleNext}
              onSkip={handleSkip}
              onPrevious={handlePrevious}
            />
          </div>
        ) : null}
      </main>
    </div>
  );
}
