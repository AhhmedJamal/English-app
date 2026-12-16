"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  CheckCircle2,
  Puzzle,
  RotateCcw,
  Sparkles,
  Trophy,
  Volume2,
  XCircle,
} from "lucide-react";
import { Scenario } from "@/data/scenarios";
import { AccentType, speakText, stopSpeech } from "@/lib/speech";

interface QuizPanelProps {
  topic: Scenario;
  speechRate: number;
  accent: AccentType;
  onQuizComplete: (score: number, total: number) => void;
}

type QuizMode = "mcq" | "builder";

function shuffleArray<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function QuizPanel({
  topic,
  speechRate,
  accent,
  onQuizComplete,
}: QuizPanelProps) {
  const [mode, setMode] = useState<QuizMode>("mcq");

  // --- MCQ State ---
  const [mcqIdx, setMcqIdx] = useState(0);
  const [mcqSelected, setMcqSelected] = useState<string | null>(null);
  const [mcqScore, setMcqScore] = useState(0);
  const [mcqFinished, setMcqFinished] = useState(false);

  // --- Sentence Builder State ---
  const [builderIdx, setBuilderIdx] = useState(0);
  const [pickedIndices, setPickedIndices] = useState<number[]>([]);
  const [builderStatus, setBuilderStatus] = useState<"idle" | "correct" | "wrong">("idle");
  const [builderScore, setBuilderScore] = useState(0);
  const [builderFinished, setBuilderFinished] = useState(false);

  // Build MCQ questions from topic words
  const mcqQuestions = useMemo(() => {
    const words = topic.words.slice(0, 6);
    return words.map((w) => {
      const distractors = shuffleArray(
        topic.words.filter((other) => other.en !== w.en).map((o) => o.ar)
      ).slice(0, 3);
      return {
        en: w.en,
        ar: w.ar,
        ipa: w.ipa,
        options: shuffleArray([w.ar, ...distractors]),
      };
    });
  }, [topic.id, topic.words]);

  // Build Sentence Builder questions from topic sentences
  const builderQuestions = useMemo(() => {
    const list = topic.sentences.slice(0, 5);
    return list.map((s) => {
      const tokens = s.en.trim().split(/\s+/);
      const indexed = tokens.map((word, idx) => ({ word, idx }));
      return {
        en: s.en,
        ar: s.ar,
        tokens,
        scrambled: shuffleArray(indexed),
      };
    });
  }, [topic.id, topic.sentences]);

  useEffect(() => {
    setMcqIdx(0);
    setMcqSelected(null);
    setMcqScore(0);
    setMcqFinished(false);
    setBuilderIdx(0);
    setPickedIndices([]);
    setBuilderStatus("idle");
    setBuilderScore(0);
    setBuilderFinished(false);
  }, [topic.id]);

  // MCQ handlers
  const currentMcq = mcqQuestions[mcqIdx];

  const handleSelectOption = (option: string) => {
    if (mcqSelected || !currentMcq) return;
    setMcqSelected(option);
    if (option === currentMcq.ar) {
      setMcqScore((s) => s + 1);
    }
  };

  const handleNextMcq = () => {
    stopSpeech();
    if (mcqIdx + 1 >= mcqQuestions.length) {
      setMcqFinished(true);
      onQuizComplete(mcqScore, mcqQuestions.length);
    } else {
      setMcqIdx((i) => i + 1);
      setMcqSelected(null);
    }
  };

  const resetMcq = () => {
    setMcqIdx(0);
    setMcqSelected(null);
    setMcqScore(0);
    setMcqFinished(false);
  };

  // Builder handlers
  const currentBuilder = builderQuestions[builderIdx];

  const handlePickToken = (scrambledPos: number) => {
    if (builderStatus === "correct") return;
    if (pickedIndices.includes(scrambledPos)) {
      setPickedIndices((prev) => prev.filter((p) => p !== scrambledPos));
      setBuilderStatus("idle");
    } else {
      setPickedIndices((prev) => [...prev, scrambledPos]);
      setBuilderStatus("idle");
    }
  };

  const handleCheckBuilder = () => {
    if (!currentBuilder) return;
    const built = pickedIndices
      .map((pos) => currentBuilder.scrambled[pos]?.word)
      .join(" ");
    if (built.trim() === currentBuilder.en.trim()) {
      setBuilderStatus("correct");
      setBuilderScore((s) => s + 1);
      speakText(currentBuilder.en, { rate: speechRate, accent });
    } else {
      setBuilderStatus("wrong");
    }
  };

  const handleNextBuilder = () => {
    stopSpeech();
    if (builderIdx + 1 >= builderQuestions.length) {
      setBuilderFinished(true);
      onQuizComplete(builderScore, builderQuestions.length);
    } else {
      setBuilderIdx((i) => i + 1);
      setPickedIndices([]);
      setBuilderStatus("idle");
    }
  };

  const resetBuilder = () => {
    setBuilderIdx(0);
    setPickedIndices([]);
    setBuilderStatus("idle");
    setBuilderScore(0);
    setBuilderFinished(false);
  };

  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col gap-4">
      {/* Mode Switcher */}
      <div className="grid grid-cols-2 gap-1.5 rounded-2xl border border-zinc-200/90 bg-white p-1.5 shadow-xs dark:border-zinc-800 dark:bg-[#121216]">
        <button
          type="button"
          onClick={() => setMode("mcq")}
          className={`inline-flex items-center justify-center gap-2 rounded-xl py-2.5 text-xs font-bold transition cursor-pointer sm:text-sm ${
            mode === "mcq"
              ? "bg-emerald-600 text-white shadow-xs"
              : "text-zinc-600 hover:bg-zinc-100 dark:text-zinc-400 dark:hover:bg-zinc-800"
          }`}
        >
          <Sparkles className="h-4 w-4" />
          <span>اختيار المعنى (استماع)</span>
        </button>
        <button
          type="button"
          onClick={() => setMode("builder")}
          className={`inline-flex items-center justify-center gap-2 rounded-xl py-2.5 text-xs font-bold transition cursor-pointer sm:text-sm ${
            mode === "builder"
              ? "bg-emerald-600 text-white shadow-xs"
              : "text-zinc-600 hover:bg-zinc-100 dark:text-zinc-400 dark:hover:bg-zinc-800"
          }`}
        >
          <Puzzle className="h-4 w-4" />
          <span>رتّب الجملة</span>
        </button>
      </div>

      {/* MODE 1: MCQ */}
      {mode === "mcq" && (
        <div className="pro-card rounded-3xl p-5 sm:p-7">
          {mcqFinished ? (
            <div className="flex flex-col items-center gap-3 py-6 text-center">
              <div className="grid h-14 w-14 place-items-center rounded-2xl bg-amber-500/15 text-amber-500">
                <Trophy className="h-7 w-7" />
              </div>
              <h3 className="text-xl font-extrabold">
                نتيجتك: {mcqScore} من {mcqQuestions.length}
              </h3>
              <p className="text-sm text-zinc-500 dark:text-zinc-400">
                {mcqScore === mcqQuestions.length
                  ? "ممتاز! إتقان كامل لكلمات الموقف ده!"
                  : "أداء رائع! جرب تاني عشان تجيب الدرجة النهائية."}
              </p>
              <button
                type="button"
                onClick={resetMcq}
                className="mt-2 inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-emerald-500 cursor-pointer"
              >
                <RotateCcw className="h-4 w-4" />
                <span>إعادة الاختبار</span>
              </button>
            </div>
          ) : (
            currentMcq && (
              <div className="flex flex-col gap-5">
                <div className="flex items-center justify-between text-xs font-bold text-zinc-500">
                  <span>
                    سؤال {mcqIdx + 1} من {mcqQuestions.length}
                  </span>
                  <span className="text-emerald-600 dark:text-emerald-400">
                    النقاط: {mcqScore}
                  </span>
                </div>

                <div className="flex flex-col items-center gap-3 rounded-2xl border border-zinc-200/80 bg-zinc-50/90 p-6 text-center dark:border-zinc-800 dark:bg-zinc-900/70">
                  <span className="text-xs font-bold text-zinc-400">
                    اختر المعنى الصحيح لهذه الكلمة:
                  </span>
                  <div
                    dir="ltr"
                    className="text-2xl font-extrabold text-zinc-900 dark:text-white sm:text-3xl"
                  >
                    {currentMcq.en}
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      speakText(currentMcq.en, { rate: speechRate, accent })
                    }
                    className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-500/10 px-3.5 py-1.5 text-xs font-bold text-emerald-600 hover:bg-emerald-600 hover:text-white dark:text-emerald-300 cursor-pointer"
                  >
                    <Volume2 className="h-4 w-4" />
                    <span>استمع للكلمة</span>
                  </button>
                </div>

                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  {currentMcq.options.map((opt) => {
                    const isPicked = mcqSelected === opt;
                    const isRight = opt === currentMcq.ar;
                    let cls =
                      "border-zinc-200 bg-white text-zinc-800 hover:border-emerald-400 dark:border-zinc-800 dark:bg-zinc-900/70 dark:text-zinc-100";
                    if (mcqSelected) {
                      if (isRight) {
                        cls =
                          "border-emerald-500 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300";
                      } else if (isPicked && !isRight) {
                        cls =
                          "border-rose-500 bg-rose-500/15 text-rose-700 dark:text-rose-300";
                      } else {
                        cls =
                          "border-zinc-200/60 bg-zinc-50/50 text-zinc-400 dark:border-zinc-800/50 dark:bg-zinc-900/30";
                      }
                    }

                    return (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => handleSelectOption(opt)}
                        className={`flex items-center justify-between rounded-xl border-2 px-4 py-3 text-right text-sm font-bold transition cursor-pointer ${cls}`}
                      >
                        <span>{opt}</span>
                        {mcqSelected && isRight && (
                          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-500" />
                        )}
                        {mcqSelected && isPicked && !isRight && (
                          <XCircle className="h-4 w-4 shrink-0 text-rose-500" />
                        )}
                      </button>
                    );
                  })}
                </div>

                {mcqSelected && (
                  <button
                    type="button"
                    onClick={handleNextMcq}
                    className="self-end rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-emerald-500 cursor-pointer"
                  >
                    {mcqIdx + 1 >= mcqQuestions.length
                      ? "عرض النتيجة"
                      : "السؤال التالي ←"}
                  </button>
                )}
              </div>
            )
          )}
        </div>
      )}

      {/* MODE 2: Sentence Builder */}
      {mode === "builder" && (
        <div className="pro-card rounded-3xl p-5 sm:p-7">
          {builderFinished ? (
            <div className="flex flex-col items-center gap-3 py-6 text-center">
              <div className="grid h-14 w-14 place-items-center rounded-2xl bg-emerald-500/15 text-emerald-500">
                <Trophy className="h-7 w-7" />
              </div>
              <h3 className="text-xl font-extrabold">
                برافو! رتّبت {builderScore} من {builderQuestions.length} جمل
              </h3>
              <button
                type="button"
                onClick={resetBuilder}
                className="mt-2 inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-emerald-500 cursor-pointer"
              >
                <RotateCcw className="h-4 w-4" />
                <span>العب مرة تانية</span>
              </button>
            </div>
          ) : (
            currentBuilder && (
              <div className="flex flex-col gap-5">
                <div className="flex items-center justify-between text-xs font-bold text-zinc-500">
                  <span>
                    جملة {builderIdx + 1} من {builderQuestions.length}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      speakText(currentBuilder.en, { rate: speechRate, accent })
                    }
                    className="inline-flex items-center gap-1 rounded-lg bg-emerald-500/10 px-2.5 py-1 text-emerald-600 dark:text-emerald-300 cursor-pointer"
                  >
                    <Volume2 className="h-3.5 w-3.5" />
                    <span>تلميح صوتي</span>
                  </button>
                </div>

                {/* Arabic Prompt */}
                <div className="rounded-2xl border border-zinc-200/80 bg-zinc-50/90 p-4 text-center dark:border-zinc-800 dark:bg-zinc-900/70">
                  <div className="mb-1 text-[11px] font-bold text-zinc-400">
                    رتّب الكلمات لتكوين هذه الجملة بالإنجليزية:
                  </div>
                  <div className="text-base font-extrabold text-zinc-900 dark:text-white">
                    {currentBuilder.ar}
                  </div>
                </div>

                {/* Answer Drop Zone */}
                <div
                  dir="ltr"
                  className={`flex min-h-[68px] flex-wrap items-center gap-2 rounded-2xl border-2 border-dashed p-3.5 transition ${
                    builderStatus === "correct"
                      ? "border-emerald-500 bg-emerald-500/10"
                      : builderStatus === "wrong"
                      ? "border-rose-500 bg-rose-500/10"
                      : "border-zinc-300 bg-white dark:border-zinc-700 dark:bg-zinc-950/60"
                  }`}
                >
                  {pickedIndices.length === 0 ? (
                    <span className="w-full text-center text-xs font-medium text-zinc-400">
                      اضغط على الكلمات بالأسفل لترتيب الجملة...
                    </span>
                  ) : (
                    pickedIndices.map((pos) => (
                      <button
                        key={`picked-${pos}`}
                        type="button"
                        onClick={() => handlePickToken(pos)}
                        className="rounded-xl bg-emerald-600 px-3 py-1.5 text-sm font-bold text-white shadow-xs transition hover:bg-emerald-500 cursor-pointer"
                      >
                        {currentBuilder.scrambled[pos]?.word}
                      </button>
                    ))
                  )}
                </div>

                {/* Scrambled Word Bank */}
                <div dir="ltr" className="flex flex-wrap justify-center gap-2">
                  {currentBuilder.scrambled.map((item, pos) => {
                    const used = pickedIndices.includes(pos);
                    return (
                      <button
                        key={`bank-${pos}`}
                        type="button"
                        disabled={used}
                        onClick={() => handlePickToken(pos)}
                        className={`rounded-xl border px-3.5 py-2 text-sm font-bold transition ${
                          used
                            ? "border-zinc-200/50 bg-zinc-100 text-transparent dark:border-zinc-800/50 dark:bg-zinc-900/40"
                            : "border-zinc-200 bg-white text-zinc-800 shadow-xs hover:border-emerald-500 hover:text-emerald-600 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-100 cursor-pointer"
                        }`}
                      >
                        {item.word}
                      </button>
                    );
                  })}
                </div>

                {builderStatus === "wrong" && (
                  <div className="rounded-xl bg-rose-500/10 px-4 py-2.5 text-center text-xs font-bold text-rose-600 dark:text-rose-400">
                    الترتيب محتاج تعديل بسيط — اضغط على أي كلمة فوق عشان تشيلها وجرب تاني!
                  </div>
                )}

                {builderStatus === "correct" && (
                  <div className="rounded-xl bg-emerald-500/10 px-4 py-2.5 text-center text-xs font-bold text-emerald-600 dark:text-emerald-400">
                    ✅ ممتاز! الجملة صحيحة 100%
                  </div>
                )}

                <div className="flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setPickedIndices([]);
                      setBuilderStatus("idle");
                    }}
                    className="rounded-xl border border-zinc-200 bg-white px-4 py-2 text-xs font-bold text-zinc-600 hover:bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300 cursor-pointer"
                  >
                    مسح الترتيب
                  </button>

                  {builderStatus === "correct" ? (
                    <button
                      type="button"
                      onClick={handleNextBuilder}
                      className="rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-emerald-500 cursor-pointer"
                    >
                      {builderIdx + 1 >= builderQuestions.length
                        ? "إنهاء اللعبة"
                        : "الجملة التالية ←"}
                    </button>
                  ) : (
                    <button
                      type="button"
                      disabled={pickedIndices.length !== currentBuilder.tokens.length}
                      onClick={handleCheckBuilder}
                      className="rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-bold text-white transition hover:bg-emerald-500 disabled:opacity-40 cursor-pointer"
                    >
                      تحقق من الإجابة
                    </button>
                  )}
                </div>
              </div>
            )
          )}
        </div>
      )}
    </div>
  );
}
