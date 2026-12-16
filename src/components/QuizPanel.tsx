"use client";

import React, { useEffect, useMemo, useState } from "react";
import { Check, RotateCcw, Volume2, X } from "lucide-react";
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

  const [mcqIdx, setMcqIdx] = useState(0);
  const [mcqSelected, setMcqSelected] = useState<string | null>(null);
  const [mcqScore, setMcqScore] = useState(0);
  const [mcqFinished, setMcqFinished] = useState(false);

  const [builderIdx, setBuilderIdx] = useState(0);
  const [pickedIndices, setPickedIndices] = useState<number[]>([]);
  const [builderStatus, setBuilderStatus] = useState<"idle" | "correct" | "wrong">("idle");
  const [builderScore, setBuilderScore] = useState(0);
  const [builderFinished, setBuilderFinished] = useState(false);

  const mcqQuestions = useMemo(() => {
    const words = topic.words.slice(0, 6);
    return words.map((w) => {
      const distractors = shuffleArray(
        topic.words.filter((other) => other.en !== w.en).map((o) => o.ar)
      ).slice(0, 3);
      return {
        en: w.en,
        ar: w.ar,
        options: shuffleArray([w.ar, ...distractors]),
      };
    });
  }, [topic.id, topic.words]);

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

  const currentMcq = mcqQuestions[mcqIdx];
  const currentBuilder = builderQuestions[builderIdx];

  const handleSelectOption = (option: string) => {
    if (mcqSelected || !currentMcq) return;
    setMcqSelected(option);
    if (option === currentMcq.ar) setMcqScore((s) => s + 1);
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

  const handlePickToken = (pos: number) => {
    if (builderStatus === "correct") return;
    setBuilderStatus("idle");
    setPickedIndices((prev) =>
      prev.includes(pos) ? prev.filter((p) => p !== pos) : [...prev, pos]
    );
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

  return (
    <div className="mx-auto flex w-full max-w-xl flex-col gap-4">
      <div className="inline-flex self-start rounded-lg border border-neutral-200 bg-white p-0.5 dark:border-neutral-800 dark:bg-[#141414]">
        <button
          type="button"
          onClick={() => setMode("mcq")}
          className={`rounded-md px-3.5 py-1.5 text-xs font-medium transition cursor-pointer ${
            mode === "mcq"
              ? "bg-neutral-900 text-white dark:bg-neutral-100 dark:text-neutral-900"
              : "text-neutral-600 dark:text-neutral-400"
          }`}
        >
          اختيار المعنى
        </button>
        <button
          type="button"
          onClick={() => setMode("builder")}
          className={`rounded-md px-3.5 py-1.5 text-xs font-medium transition cursor-pointer ${
            mode === "builder"
              ? "bg-neutral-900 text-white dark:bg-neutral-100 dark:text-neutral-900"
              : "text-neutral-600 dark:text-neutral-400"
          }`}
        >
          ترتيب الجملة
        </button>
      </div>

      {mode === "mcq" && (
        <div className="rounded-xl border border-neutral-200 bg-white p-6 dark:border-neutral-800 dark:bg-[#141414]">
          {mcqFinished ? (
            <div className="flex flex-col items-center gap-3 py-6 text-center">
              <div className="text-2xl font-bold">
                {mcqScore} / {mcqQuestions.length}
              </div>
              <p className="text-xs text-neutral-500">اكتمل الاختبار</p>
              <button
                type="button"
                onClick={() => {
                  setMcqIdx(0);
                  setMcqSelected(null);
                  setMcqScore(0);
                  setMcqFinished(false);
                }}
                className="mt-2 inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2 text-xs font-medium text-white hover:bg-blue-700 cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>إعادة</span>
              </button>
            </div>
          ) : (
            currentMcq && (
              <div className="flex flex-col gap-5">
                <div className="flex items-center justify-between text-xs text-neutral-400">
                  <span>
                    سؤال {mcqIdx + 1} من {mcqQuestions.length}
                  </span>
                  <span>النقاط: {mcqScore}</span>
                </div>

                <div className="flex flex-col items-center gap-2.5 rounded-xl bg-neutral-50 p-6 text-center dark:bg-neutral-900">
                  <div dir="ltr" className="text-2xl font-bold">
                    {currentMcq.en}
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      speakText(currentMcq.en, { rate: speechRate, accent })
                    }
                    className="inline-flex items-center gap-1.5 rounded-md border border-neutral-200 bg-white px-2.5 py-1 text-xs font-medium text-neutral-600 hover:bg-neutral-50 dark:border-neutral-700 dark:bg-neutral-800 dark:text-neutral-200 cursor-pointer"
                  >
                    <Volume2 className="h-3.5 w-3.5" />
                    <span>استمع</span>
                  </button>
                </div>

                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {currentMcq.options.map((opt) => {
                    const isPicked = mcqSelected === opt;
                    const isRight = opt === currentMcq.ar;
                    let cls =
                      "border-neutral-200 bg-white text-neutral-800 hover:border-neutral-400 dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-200";
                    if (mcqSelected) {
                      if (isRight) {
                        cls =
                          "border-emerald-500 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400";
                      } else if (isPicked && !isRight) {
                        cls =
                          "border-red-500 bg-red-500/10 text-red-600 dark:text-red-400";
                      } else {
                        cls =
                          "border-neutral-200/60 text-neutral-400 dark:border-neutral-800/60";
                      }
                    }

                    return (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => handleSelectOption(opt)}
                        className={`flex items-center justify-between rounded-lg border px-3.5 py-3 text-right text-sm font-medium transition cursor-pointer ${cls}`}
                      >
                        <span>{opt}</span>
                        {mcqSelected && isRight && <Check className="h-4 w-4 text-emerald-500" />}
                        {mcqSelected && isPicked && !isRight && <X className="h-4 w-4 text-red-500" />}
                      </button>
                    );
                  })}
                </div>

                {mcqSelected && (
                  <button
                    type="button"
                    onClick={handleNextMcq}
                    className="self-end rounded-lg bg-blue-600 px-4 py-2 text-xs font-medium text-white hover:bg-blue-700 cursor-pointer"
                  >
                    {mcqIdx + 1 >= mcqQuestions.length ? "النتيجة" : "التالي"}
                  </button>
                )}
              </div>
            )
          )}
        </div>
      )}

      {mode === "builder" && (
        <div className="rounded-xl border border-neutral-200 bg-white p-6 dark:border-neutral-800 dark:bg-[#141414]">
          {builderFinished ? (
            <div className="flex flex-col items-center gap-3 py-6 text-center">
              <div className="text-2xl font-bold">
                {builderScore} / {builderQuestions.length}
              </div>
              <p className="text-xs text-neutral-500">أحسنت في ترتيب الجمل</p>
              <button
                type="button"
                onClick={() => {
                  setBuilderIdx(0);
                  setPickedIndices([]);
                  setBuilderStatus("idle");
                  setBuilderScore(0);
                  setBuilderFinished(false);
                }}
                className="mt-2 inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2 text-xs font-medium text-white hover:bg-blue-700 cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>إعادة</span>
              </button>
            </div>
          ) : (
            currentBuilder && (
              <div className="flex flex-col gap-4">
                <div className="flex items-center justify-between text-xs text-neutral-400">
                  <span>
                    جملة {builderIdx + 1} من {builderQuestions.length}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      speakText(currentBuilder.en, { rate: speechRate, accent })
                    }
                    className="inline-flex items-center gap-1 text-neutral-600 hover:text-neutral-900 dark:text-neutral-300 cursor-pointer"
                  >
                    <Volume2 className="h-3.5 w-3.5" />
                    <span>تلميح صوتي</span>
                  </button>
                </div>

                <div className="rounded-lg bg-neutral-50 p-4 text-center text-sm font-semibold dark:bg-neutral-900">
                  {currentBuilder.ar}
                </div>

                <div
                  dir="ltr"
                  className={`flex min-h-[60px] flex-wrap items-center gap-1.5 rounded-lg border border-dashed p-3 ${
                    builderStatus === "correct"
                      ? "border-emerald-500 bg-emerald-500/5"
                      : builderStatus === "wrong"
                      ? "border-red-500 bg-red-500/5"
                      : "border-neutral-300 dark:border-neutral-700"
                  }`}
                >
                  {pickedIndices.length === 0 ? (
                    <span className="w-full text-center text-xs text-neutral-400">
                      اختر الكلمات بالترتيب الصحيح
                    </span>
                  ) : (
                    pickedIndices.map((pos) => (
                      <button
                        key={`p-${pos}`}
                        type="button"
                        onClick={() => handlePickToken(pos)}
                        className="rounded-md bg-blue-600 px-2.5 py-1 text-xs font-medium text-white cursor-pointer"
                      >
                        {currentBuilder.scrambled[pos]?.word}
                      </button>
                    ))
                  )}
                </div>

                <div dir="ltr" className="flex flex-wrap justify-center gap-1.5">
                  {currentBuilder.scrambled.map((item, pos) => {
                    const used = pickedIndices.includes(pos);
                    return (
                      <button
                        key={`b-${pos}`}
                        type="button"
                        disabled={used}
                        onClick={() => handlePickToken(pos)}
                        className={`rounded-md border px-3 py-1.5 text-xs font-medium transition ${
                          used
                            ? "border-transparent bg-neutral-100 text-transparent dark:bg-neutral-900"
                            : "border-neutral-200 bg-white text-neutral-800 hover:border-neutral-400 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-200 cursor-pointer"
                        }`}
                      >
                        {item.word}
                      </button>
                    );
                  })}
                </div>

                {builderStatus === "wrong" && (
                  <p className="text-center text-xs text-red-500">
                    الترتيب غير صحيح — حاول مرة أخرى.
                  </p>
                )}

                <div className="flex items-center justify-between pt-2">
                  <button
                    type="button"
                    onClick={() => {
                      setPickedIndices([]);
                      setBuilderStatus("idle");
                    }}
                    className="text-xs font-medium text-neutral-500 hover:text-neutral-900 dark:hover:text-neutral-200 cursor-pointer"
                  >
                    مسح
                  </button>

                  {builderStatus === "correct" ? (
                    <button
                      type="button"
                      onClick={handleNextBuilder}
                      className="rounded-lg bg-emerald-600 px-4 py-2 text-xs font-medium text-white hover:bg-emerald-700 cursor-pointer"
                    >
                      {builderIdx + 1 >= builderQuestions.length ? "إنهاء" : "التالي"}
                    </button>
                  ) : (
                    <button
                      type="button"
                      disabled={pickedIndices.length !== currentBuilder.tokens.length}
                      onClick={handleCheckBuilder}
                      className="rounded-lg bg-blue-600 px-4 py-2 text-xs font-medium text-white hover:bg-blue-700 disabled:opacity-40 cursor-pointer"
                    >
                      تحقق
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
