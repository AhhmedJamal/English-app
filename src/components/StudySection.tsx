"use client";

import React, { useEffect, useState, useRef } from "react";
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Mic,
  Play,
  RotateCw,
  Shuffle,
  Square,
  Star,
  Volume2,
} from "lucide-react";
import { Scenario } from "@/data/scenarios";
import {
  AccentType,
  PronunciationResult,
  speakText,
  startPronunciationCheck,
  stopSpeech,
} from "@/lib/speech";
import { QuizPanel } from "./QuizPanel";

interface StudySectionProps {
  topic: Scenario;
  showTranslation: boolean;
  speechRate: number;
  accent: AccentType;
  learnedItems: Set<string>;
  favoriteItems: Set<string>;
  onToggleLearned: (key: string) => void;
  onToggleFavorite: (key: string) => void;
  onActivityCompleted: (points?: number) => void;
  onToast: (msg: string) => void;
}

type StudySubtab = "words" | "sentences" | "flashcards" | "quiz";

export function StudySection({
  topic,
  showTranslation,
  speechRate,
  accent,
  learnedItems,
  favoriteItems,
  onToggleLearned,
  onToggleFavorite,
  onActivityCompleted,
  onToast,
}: StudySectionProps) {
  const [subtab, setSubtab] = useState<StudySubtab>("words");
  const [onlyFavorites, setOnlyFavorites] = useState(false);
  const [isPlayingAll, setIsPlayingAll] = useState(false);
  const [activeSpeakId, setActiveSpeakId] = useState<string | null>(null);
  const playingAllRef = useRef(false);

  const [listeningSentIdx, setListeningSentIdx] = useState<number | null>(null);
  const [sentPronResults, setSentPronResults] = useState<
    Record<number, PronunciationResult>
  >({});
  const stopMicRef = useRef<(() => void) | null>(null);

  const [fcOrder, setFcOrder] = useState<number[]>([]);
  const [fcIndex, setFcIndex] = useState(0);
  const [fcFlipped, setFcFlipped] = useState(false);

  useEffect(() => {
    setFcOrder(topic.words.map((_, i) => i));
    setFcIndex(0);
    setFcFlipped(false);
    setOnlyFavorites(false);
    playingAllRef.current = false;
    setIsPlayingAll(false);
    setActiveSpeakId(null);
    setListeningSentIdx(null);
    setSentPronResults({});
    stopMicRef.current?.();
  }, [topic.id, topic.words.length]);

  const stopAll = () => {
    playingAllRef.current = false;
    setIsPlayingAll(false);
    setActiveSpeakId(null);
    stopSpeech();
  };

  const playSingle = (id: string, text: string) => {
    stopAll();
    setActiveSpeakId(id);
    speakText(text, {
      speaker: "A",
      rate: speechRate,
      accent,
      onEnd: () => {
        setActiveSpeakId((curr) => (curr === id ? null : curr));
      },
    });
  };

  const handleMicCheckSentence = (idx: number, sentence: string) => {
    stopAll();
    if (listeningSentIdx === idx) {
      stopMicRef.current?.();
      setListeningSentIdx(null);
      return;
    }
    stopMicRef.current?.();
    setListeningSentIdx(idx);
    stopMicRef.current = startPronunciationCheck(sentence, accent, {
      onResult: (res) => {
        setSentPronResults((prev) => ({ ...prev, [idx]: res }));
        if (res.accuracy >= 70) {
          onActivityCompleted(1);
          onToast(`دقة النطق ${res.accuracy}%`);
        }
      },
      onError: (msg) => onToast(msg),
      onEnd: () => setListeningSentIdx(null),
    });
  };

  const handleListenAll = () => {
    if (isPlayingAll) {
      stopAll();
      return;
    }
    const list =
      subtab === "sentences"
        ? topic.sentences.map((s, i) => ({ id: `sent-${i}`, text: s.en }))
        : topic.words.map((w, i) => ({
            id: `word-${i}`,
            text: `${w.en}. ${w.example}`,
          }));

    playingAllRef.current = true;
    setIsPlayingAll(true);

    let idx = 0;
    const next = () => {
      if (!playingAllRef.current || idx >= list.length) {
        stopAll();
        return;
      }
      const item = list[idx];
      setActiveSpeakId(item.id);
      speakText(item.text, {
        speaker: "A",
        rate: speechRate,
        accent,
        onEnd: () => {
          idx++;
          if (playingAllRef.current) setTimeout(next, 450);
          else setActiveSpeakId(null);
        },
      });
    };
    next();
  };

  const handleShuffle = () => {
    const arr = topic.words.map((_, i) => i);
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    setFcOrder(arr);
    setFcIndex(0);
    setFcFlipped(false);
    onToast("تم خلط البطاقات");
  };

  const currentWordIdx = fcOrder[fcIndex] ?? 0;
  const currentCard = topic.words[currentWordIdx] ?? topic.words[0];
  const currentCardKey = `${topic.id}:w:${currentWordIdx}`;
  const isCurrentCardLearned = learnedItems.has(currentCardKey);

  const favWordsCount = topic.words.filter((_, i) =>
    favoriteItems.has(`${topic.id}:w:${i}`)
  ).length;

  const displayedWords = topic.words
    .map((w, idx) => ({ w, idx }))
    .filter(({ idx }) =>
      onlyFavorites ? favoriteItems.has(`${topic.id}:w:${idx}`) : true
    );

  const subtabs: { id: StudySubtab; label: string; count?: number }[] = [
    { id: "words", label: "الكلمات", count: topic.words.length },
    { id: "sentences", label: "الجمل", count: topic.sentences.length },
    { id: "flashcards", label: "البطاقات" },
    { id: "quiz", label: "الاختبار" },
  ];

  return (
    <div className="flex flex-col gap-5">
      {/* Clean Underline Subtabs + Quiet Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-neutral-200 dark:border-neutral-800">
        <div className="flex items-center gap-1">
          {subtabs.map((tab) => {
            const active = subtab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  stopAll();
                  setSubtab(tab.id);
                }}
                className={`inline-flex items-center gap-1.5 border-b-2 px-3 py-2.5 text-xs font-semibold transition cursor-pointer sm:text-sm ${
                  active
                    ? "border-blue-600 text-blue-600 dark:border-blue-400 dark:text-blue-400"
                    : "border-transparent text-neutral-500 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-neutral-100"
                }`}
              >
                <span>{tab.label}</span>
                {tab.count !== undefined && (
                  <span className="text-[11px] font-normal text-neutral-400">
                    {tab.count}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-2 pb-2">
          {subtab === "words" && (
            <button
              type="button"
              onClick={() => setOnlyFavorites((v) => !v)}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition cursor-pointer ${
                onlyFavorites
                  ? "border-amber-500/40 bg-amber-500/10 text-amber-700 dark:text-amber-400"
                  : "border-neutral-200 bg-white text-neutral-600 hover:bg-neutral-50 dark:border-neutral-800 dark:bg-[#141414] dark:text-neutral-300"
              }`}
            >
              <Star className={`h-3.5 w-3.5 ${onlyFavorites ? "fill-current" : ""}`} />
              <span>المفضلة ({favWordsCount})</span>
            </button>
          )}

          {(subtab === "words" || subtab === "sentences") && (
            <button
              type="button"
              onClick={handleListenAll}
              className="inline-flex items-center gap-1.5 rounded-lg border border-neutral-200 bg-white px-3 py-1.5 text-xs font-medium text-neutral-700 transition hover:bg-neutral-50 dark:border-neutral-800 dark:bg-[#141414] dark:text-neutral-200 dark:hover:bg-neutral-900 cursor-pointer"
            >
              {isPlayingAll ? (
                <>
                  <Square className="h-3 w-3 fill-current text-red-500" />
                  <span>إيقاف</span>
                </>
              ) : (
                <>
                  <Play className="h-3 w-3 fill-current" />
                  <span>استمع للكل</span>
                </>
              )}
            </button>
          )}
        </div>
      </div>

      {/* Words Grid — Crisp Dictionary Card Layout */}
      {subtab === "words" && (
        <>
          {displayedWords.length === 0 ? (
            <div className="rounded-xl border border-neutral-200 bg-white p-10 text-center text-sm text-neutral-500 dark:border-neutral-800 dark:bg-[#141414]">
              لا توجد كلمات في المفضلة لهذا الموقف بعد.
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 xl:grid-cols-3">
              {displayedWords.map(({ w, idx }) => {
                const key = `${topic.id}:w:${idx}`;
                const isLearned = learnedItems.has(key);
                const isFav = favoriteItems.has(key);
                const isSpeakingWord = activeSpeakId === `word-${idx}`;
                const isSpeakingEx = activeSpeakId === `ex-${idx}`;

                return (
                  <article
                    key={key}
                    className={`card-surface card-interactive flex flex-col gap-3 rounded-2xl p-5 ${
                      isSpeakingWord || isSpeakingEx
                        ? "!border-blue-500 ring-2 ring-blue-500/15"
                        : isLearned
                        ? "!border-emerald-500/35"
                        : ""
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h3
                          dir="ltr"
                          onClick={() => playSingle(`word-${idx}`, w.en)}
                          className="cursor-pointer text-[17px] font-extrabold tracking-tight text-slate-900 transition hover:text-blue-600 dark:text-slate-50 dark:hover:text-blue-400"
                        >
                          {w.en}
                        </h3>
                        <span className="mt-1 inline-block rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-500 dark:bg-slate-800 dark:text-slate-300">
                          النطق: {w.ipa}
                        </span>
                      </div>

                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => playSingle(`word-${idx}`, w.en)}
                          title="استمع"
                          className={`grid h-8 w-8 place-items-center rounded-lg transition cursor-pointer ${
                            isSpeakingWord
                              ? "bg-blue-600 text-white shadow-xs"
                              : "bg-blue-50 text-blue-600 hover:bg-blue-600 hover:text-white dark:bg-blue-500/15 dark:text-blue-400 dark:hover:bg-blue-600 dark:hover:text-white"
                          }`}
                        >
                          {isSpeakingWord ? (
                            <span className="sound-wave" aria-hidden="true">
                              <span />
                              <span />
                              <span />
                            </span>
                          ) : (
                            <Volume2 className="h-4 w-4" />
                          )}
                        </button>
                        <button
                          type="button"
                          onClick={() => onToggleFavorite(key)}
                          title="المفضلة"
                          className={`grid h-8 w-8 place-items-center rounded-lg transition cursor-pointer ${
                            isFav
                              ? "bg-amber-50 text-amber-500 dark:bg-amber-500/15"
                              : "text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800"
                          }`}
                        >
                          <Star className={`h-4 w-4 ${isFav ? "fill-current" : ""}`} />
                        </button>
                      </div>
                    </div>

                    <div
                      className={`text-sm font-bold text-slate-800 dark:text-slate-100 ${
                        !showTranslation ? "translation-blur" : ""
                      }`}
                    >
                      {w.ar}
                    </div>

                    <div
                      onClick={() => playSingle(`ex-${idx}`, w.example)}
                      title="اضغط لسماع المثال"
                      className="mt-auto flex items-start justify-between gap-2.5 cursor-pointer rounded-xl border border-slate-100 bg-slate-50/90 px-3.5 py-2.5 transition hover:border-blue-200 hover:bg-blue-50/40 dark:border-slate-800 dark:bg-slate-900/70 dark:hover:border-blue-900/60"
                    >
                      <div className="flex-1">
                        <p dir="ltr" className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                          {w.example}
                        </p>
                        <p
                          className={`mt-1 text-[11px] text-slate-500 dark:text-slate-400 ${
                            !showTranslation ? "translation-blur" : ""
                          }`}
                        >
                          {w.exampleAr}
                        </p>
                      </div>
                      <Volume2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-400" />
                    </div>

                    <div className="flex items-center justify-between border-t border-slate-100 pt-2.5 dark:border-slate-800/80">
                      <button
                        type="button"
                        onClick={() => onToggleLearned(key)}
                        className={`inline-flex items-center gap-1.5 rounded-lg px-2 py-1 text-[11px] font-bold transition cursor-pointer ${
                          isLearned
                            ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-400"
                            : "text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
                        }`}
                      >
                        <Check className="h-3.5 w-3.5" />
                        <span>{isLearned ? "تم الحفظ" : "تحديد كمحفوظة"}</span>
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </>
      )}

      {/* Daily Sentences List */}
      {subtab === "sentences" && (
        <div className="card-surface divide-y divide-slate-100 overflow-hidden rounded-2xl dark:divide-slate-800/80">
          {topic.sentences.map((s, idx) => {
            const key = `${topic.id}:s:${idx}`;
            const isLearned = learnedItems.has(key);
            const isSpeaking = activeSpeakId === `sent-${idx}`;
            const isListening = listeningSentIdx === idx;
            const pronResult = sentPronResults[idx];

            return (
              <div
                key={key}
                className={`flex flex-col gap-3 p-4 transition sm:p-5 ${
                  isSpeaking
                    ? "bg-blue-50/40 dark:bg-blue-950/20"
                    : "hover:bg-slate-50/60 dark:hover:bg-slate-900/30"
                }`}
              >
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex flex-1 items-start gap-3.5">
                    <span
                      dir="ltr"
                      className="mt-1 hidden font-mono text-xs font-bold text-slate-300 dark:text-slate-600 sm:inline"
                    >
                      {String(idx + 1).padStart(2, "0")}
                    </span>
                    <div className="flex flex-1 flex-col gap-1">
                      <span className="self-start rounded-md bg-slate-100 px-2 py-0.5 text-[10px] font-bold text-slate-500 dark:bg-slate-800 dark:text-slate-400">
                        {s.tag}
                      </span>
                      <div
                        dir="ltr"
                        onClick={() => playSingle(`sent-${idx}`, s.en)}
                        className="cursor-pointer text-[15px] font-bold text-slate-900 transition hover:text-blue-600 dark:text-slate-50 dark:hover:text-blue-400 sm:text-base"
                      >
                        {s.en}
                      </div>
                      <div
                        className={`text-sm text-slate-500 dark:text-slate-400 ${
                          !showTranslation ? "translation-blur" : ""
                        }`}
                      >
                        {s.ar}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 self-end sm:self-center">
                    <button
                      type="button"
                      onClick={() => handleMicCheckSentence(idx, s.en)}
                      title="اختبار النطق بالميكروفون"
                      className={`inline-flex h-8 items-center gap-1.5 rounded-lg border px-2.5 text-xs font-semibold transition cursor-pointer ${
                        isListening
                          ? "border-red-500 bg-red-600 text-white"
                          : "border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300"
                      }`}
                    >
                      <Mic className="h-3.5 w-3.5" />
                      <span>{isListening ? "تكلم..." : "انطق"}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => playSingle(`sent-${idx}`, s.en)}
                      title="استمع"
                      className={`inline-flex h-8 items-center gap-1.5 rounded-lg px-2.5 text-xs font-semibold transition cursor-pointer ${
                        isSpeaking
                          ? "bg-blue-600 text-white"
                          : "bg-blue-50 text-blue-700 hover:bg-blue-600 hover:text-white dark:bg-blue-500/15 dark:text-blue-300"
                      }`}
                    >
                      {isSpeaking ? (
                        <span className="sound-wave" aria-hidden="true">
                          <span />
                          <span />
                          <span />
                        </span>
                      ) : (
                        <Volume2 className="h-3.5 w-3.5" />
                      )}
                      <span>استمع</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => onToggleLearned(key)}
                      title={isLearned ? "تم الحفظ" : "حفظ"}
                      className={`grid h-8 w-8 place-items-center rounded-lg border transition cursor-pointer ${
                        isLearned
                          ? "border-emerald-500/40 bg-emerald-50 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-400"
                          : "border-slate-200 bg-white text-slate-400 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900"
                      }`}
                    >
                      <Check className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>

                {pronResult && (
                  <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-neutral-50 px-3 py-2 text-xs dark:bg-neutral-900">
                    <div dir="ltr" className="flex flex-wrap gap-1.5 font-semibold">
                      {pronResult.words.map((wr, wi) => (
                        <span
                          key={wi}
                          className={
                            wr.matched
                              ? "text-emerald-600 dark:text-emerald-400"
                              : "text-red-500 underline"
                          }
                        >
                          {wr.word}
                        </span>
                      ))}
                    </div>
                    <span className="font-semibold text-neutral-600 dark:text-neutral-300">
                      {pronResult.accuracy}%
                    </span>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Flashcards */}
      {subtab === "flashcards" && currentCard && (
        <div className="mx-auto my-2 flex w-full max-w-lg flex-col gap-4">
          <div className="flex items-center justify-between text-xs text-neutral-500">
            <span>
              {fcIndex + 1} / {topic.words.length}
            </span>
            <button
              type="button"
              onClick={handleShuffle}
              className="inline-flex items-center gap-1.5 rounded-lg border border-neutral-200 bg-white px-2.5 py-1.5 text-xs font-medium text-neutral-600 hover:bg-neutral-50 dark:border-neutral-800 dark:bg-[#141414] dark:text-neutral-300 cursor-pointer"
            >
              <Shuffle className="h-3.5 w-3.5" />
              <span>خلط</span>
            </button>
          </div>

          <div className="h-1 w-full overflow-hidden rounded-full bg-neutral-200 dark:bg-neutral-800">
            <div
              className="h-full bg-blue-600 transition-all duration-300"
              style={{ width: `${((fcIndex + 1) / topic.words.length) * 100}%` }}
            />
          </div>

          {/* Stacked Paper Deck Effect + 3D Flip Card */}
          <div className="relative pb-3">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-6 bottom-0 h-6 rounded-b-2xl border border-slate-200/70 bg-white/60 dark:border-slate-800/60 dark:bg-[#13161c]/50"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-3 bottom-1.5 h-6 rounded-b-2xl border border-slate-200/80 bg-white/80 dark:border-slate-800/80 dark:bg-[#13161c]/75"
            />

            <div className="perspective-1000 relative z-10">
              <div
                role="button"
                tabIndex={0}
                onClick={() => setFcFlipped((f) => !f)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    setFcFlipped((f) => !f);
                  }
                }}
                className={`preserve-3d relative min-h-[305px] w-full cursor-pointer rounded-2xl outline-none transition-transform duration-500 focus-visible:ring-2 focus-visible:ring-blue-500 ${
                  fcFlipped ? "rotate-y-180" : ""
                }`}
              >
                <div className="card-surface backface-hidden absolute inset-0 flex flex-col items-center justify-center gap-3.5 rounded-2xl p-8 text-center">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-3 py-1 text-[11px] font-semibold text-slate-500 dark:bg-slate-800 dark:text-slate-400">
                    <RotateCw className="h-3 w-3" />
                    <span>اضغط لقلب البطاقة</span>
                  </span>
                  <div dir="ltr" className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-slate-50">
                    {currentCard.en}
                  </div>
                  <div className="rounded-lg bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-500 dark:bg-slate-800 dark:text-slate-300">
                    النطق: {currentCard.ipa}
                  </div>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      playSingle("fc-word", currentCard.en);
                    }}
                    className="mt-1 inline-flex items-center gap-1.5 rounded-xl bg-blue-50 px-3.5 py-2 text-xs font-bold text-blue-700 transition hover:bg-blue-600 hover:text-white dark:bg-blue-500/15 dark:text-blue-300 cursor-pointer"
                  >
                    <Volume2 className="h-3.5 w-3.5" />
                    <span>استمع للنطق</span>
                  </button>
                </div>

                <div className="card-surface backface-hidden rotate-y-180 absolute inset-0 flex flex-col items-center justify-center gap-4 rounded-2xl p-8 text-center">
                  <span className="rounded-full bg-blue-50 px-3 py-1 text-[11px] font-bold text-blue-700 dark:bg-blue-500/15 dark:text-blue-300">
                    المعنى بالعربية
                  </span>
                  <div className="text-2xl font-extrabold text-slate-900 dark:text-slate-50">
                    {currentCard.ar}
                  </div>
                  <div className="w-full rounded-xl border border-slate-100 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-900/80">
                    <div dir="ltr" className="text-sm font-bold text-slate-800 dark:text-slate-100">
                      {currentCard.example}
                    </div>
                    <div className="mt-1.5 border-t border-dashed border-slate-200 pt-1.5 text-xs font-medium text-slate-500 dark:border-slate-700 dark:text-slate-400">
                      {currentCard.exampleAr}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      playSingle("fc-ex", currentCard.example);
                    }}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-blue-50 px-3.5 py-2 text-xs font-bold text-blue-700 transition hover:bg-blue-600 hover:text-white dark:bg-blue-500/15 dark:text-blue-300 cursor-pointer"
                  >
                    <Volume2 className="h-3.5 w-3.5" />
                    <span>استمع للمثال</span>
                  </button>
                </div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2 sm:flex sm:items-center sm:justify-between">
            <button
              type="button"
              onClick={() => {
                setFcIndex((i) => (i - 1 + topic.words.length) % topic.words.length);
                setFcFlipped(false);
              }}
              className="inline-flex items-center justify-center gap-1 rounded-lg border border-neutral-200 bg-white px-4 py-2 text-xs font-medium text-neutral-700 hover:bg-neutral-50 dark:border-neutral-800 dark:bg-[#141414] dark:text-neutral-200 cursor-pointer"
            >
              <ChevronRight className="h-4 w-4" />
              <span>السابق</span>
            </button>

            <button
              type="button"
              onClick={() => onToggleLearned(currentCardKey)}
              className={`col-span-2 order-last inline-flex items-center justify-center gap-1.5 rounded-lg border px-4 py-2 text-xs font-medium transition sm:order-none sm:col-span-1 cursor-pointer ${
                isCurrentCardLearned
                  ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
                  : "border-neutral-200 bg-white text-neutral-700 hover:bg-neutral-50 dark:border-neutral-800 dark:bg-[#141414] dark:text-neutral-200"
              }`}
            >
              <Check className="h-3.5 w-3.5" />
              <span>{isCurrentCardLearned ? "محفوظة" : "حفظت الكلمة"}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setFcIndex((i) => (i + 1) % topic.words.length);
                setFcFlipped(false);
              }}
              className="inline-flex items-center justify-center gap-1 rounded-lg bg-blue-600 px-4 py-2 text-xs font-medium text-white hover:bg-blue-700 cursor-pointer"
            >
              <span>التالي</span>
              <ChevronLeft className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

      {/* Quiz */}
      {subtab === "quiz" && (
        <QuizPanel
          topic={topic}
          speechRate={speechRate}
          accent={accent}
          onQuizComplete={(score, total) => {
            onActivityCompleted(2);
            onToast(`النتيجة ${score} من ${total}`);
          }}
        />
      )}
    </div>
  );
}
