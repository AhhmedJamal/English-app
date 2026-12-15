"use client";

import React, { useEffect, useState, useRef } from "react";
import {
  BookText,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Layers,
  MessageSquareQuote,
  Mic,
  Play,
  RotateCw,
  Shuffle,
  Square,
  Star,
  Trophy,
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

  // Mic Pronunciation Check on Sentences
  const [listeningSentIdx, setListeningSentIdx] = useState<number | null>(null);
  const [sentPronResults, setSentPronResults] = useState<
    Record<number, PronunciationResult>
  >({});
  const stopMicRef = useRef<(() => void) | null>(null);

  // Flashcards state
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
          onToast(`نطق رائع! الدقة ${res.accuracy}% 🎤`);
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
        playingAllRef.current = false;
        setIsPlayingAll(false);
        setActiveSpeakId(null);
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
          if (playingAllRef.current) {
            setTimeout(next, 450);
          } else {
            setActiveSpeakId(null);
          }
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

  return (
    <div className="flex flex-col gap-5">
      {/* Sub-navigation Toolbar */}
      <div className="flex flex-col gap-2.5 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
        <div className="grid w-full grid-cols-4 gap-1 rounded-xl border border-slate-200/90 bg-white p-1 shadow-xs dark:border-slate-800 dark:bg-[#0d1324] sm:flex sm:w-auto sm:gap-1.5">
          <button
            type="button"
            onClick={() => {
              stopAll();
              setSubtab("words");
            }}
            className={`inline-flex items-center justify-center gap-1 rounded-lg px-2 py-2 text-[11px] font-bold transition cursor-pointer sm:gap-1.5 sm:px-3.5 sm:text-sm ${
              subtab === "words"
                ? "bg-indigo-600 text-white shadow-xs"
                : "text-slate-600 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800"
            }`}
          >
            <BookText className="hidden h-4 w-4 sm:inline" />
            <span>الكلمات</span>
            <span
              className={`hidden rounded-md px-1.5 py-0.5 text-[11px] md:inline ${
                subtab === "words"
                  ? "bg-white/20 text-white"
                  : "bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400"
              }`}
            >
              {topic.words.length}
            </span>
          </button>

          <button
            type="button"
            onClick={() => {
              stopAll();
              setSubtab("sentences");
            }}
            className={`inline-flex items-center justify-center gap-1 rounded-lg px-2 py-2 text-[11px] font-bold transition cursor-pointer sm:gap-1.5 sm:px-3.5 sm:text-sm ${
              subtab === "sentences"
                ? "bg-indigo-600 text-white shadow-xs"
                : "text-slate-600 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800"
            }`}
          >
            <MessageSquareQuote className="hidden h-4 w-4 sm:inline" />
            <span>الجمل</span>
            <span
              className={`hidden rounded-md px-1.5 py-0.5 text-[11px] md:inline ${
                subtab === "sentences"
                  ? "bg-white/20 text-white"
                  : "bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400"
              }`}
            >
              {topic.sentences.length}
            </span>
          </button>

          <button
            type="button"
            onClick={() => {
              stopAll();
              setSubtab("flashcards");
            }}
            className={`inline-flex items-center justify-center gap-1 rounded-lg px-2 py-2 text-[11px] font-bold transition cursor-pointer sm:gap-1.5 sm:px-3.5 sm:text-sm ${
              subtab === "flashcards"
                ? "bg-indigo-600 text-white shadow-xs"
                : "text-slate-600 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800"
            }`}
          >
            <Layers className="hidden h-4 w-4 sm:inline" />
            <span>البطاقات</span>
          </button>

          <button
            type="button"
            onClick={() => {
              stopAll();
              setSubtab("quiz");
            }}
            className={`inline-flex items-center justify-center gap-1 rounded-lg px-2 py-2 text-[11px] font-bold transition cursor-pointer sm:gap-1.5 sm:px-3.5 sm:text-sm ${
              subtab === "quiz"
                ? "bg-indigo-600 text-white shadow-xs"
                : "text-slate-600 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800"
            }`}
          >
            <Trophy className="hidden h-4 w-4 sm:inline" />
            <span>اختبار</span>
          </button>
        </div>

        <div className="flex items-center gap-2">
          {subtab === "words" && (
            <button
              type="button"
              onClick={() => setOnlyFavorites((v) => !v)}
              className={`inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-bold transition sm:flex-none cursor-pointer ${
                onlyFavorites
                  ? "border-amber-500/40 bg-amber-500/15 text-amber-600 dark:text-amber-400"
                  : "border-slate-200 bg-white text-slate-600 hover:border-amber-400 dark:border-slate-800 dark:bg-[#0d1324] dark:text-slate-300"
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
              className={`inline-flex flex-1 items-center justify-center gap-2 rounded-xl border px-4 py-2 text-xs font-bold transition sm:flex-none cursor-pointer ${
                isPlayingAll
                  ? "border-rose-500/40 bg-rose-500/10 text-rose-600 dark:text-rose-400"
                  : "border-slate-200 bg-white text-slate-700 hover:border-indigo-400 hover:text-indigo-600 dark:border-slate-800 dark:bg-[#0d1324] dark:text-slate-200"
              }`}
            >
              {isPlayingAll ? (
                <>
                  <Square className="h-3.5 w-3.5 fill-current" />
                  <span>إيقاف الاستماع</span>
                </>
              ) : (
                <>
                  <Play className="h-3.5 w-3.5 fill-current" />
                  <span>استمع للكل</span>
                </>
              )}
            </button>
          )}
        </div>
      </div>

      {/* Words Grid */}
      {subtab === "words" && (
        <>
          {displayedWords.length === 0 ? (
            <div className="pro-card rounded-2xl p-10 text-center text-sm text-slate-500">
              مفيش كلمات في المفضلة للموقف ده لسه — اضغط على النجمة ⭐ في أي كلمة عشان تحفظها هنا للمراجعة!
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {displayedWords.map(({ w, idx }) => {
                const key = `${topic.id}:w:${idx}`;
                const isLearned = learnedItems.has(key);
                const isFav = favoriteItems.has(key);
                const isSpeakingWord = activeSpeakId === `word-${idx}`;
                const isSpeakingEx = activeSpeakId === `ex-${idx}`;

                return (
                  <article
                    key={key}
                    className={`group flex flex-col gap-3 rounded-2xl border p-5 transition-all ${
                      isSpeakingWord || isSpeakingEx
                        ? "border-indigo-500 bg-white ring-2 ring-indigo-500/20 dark:bg-[#0d1324]"
                        : isLearned
                        ? "border-emerald-500/40 bg-white dark:border-emerald-500/30 dark:bg-[#0d1324]"
                        : "border-slate-200/90 bg-white hover:border-indigo-400/60 hover:shadow-md dark:border-slate-800/90 dark:bg-[#0d1324] dark:hover:border-indigo-500/40"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <h3
                          dir="ltr"
                          onClick={() => playSingle(`word-${idx}`, w.en)}
                          className="cursor-pointer text-lg font-extrabold tracking-tight text-slate-900 transition hover:text-indigo-600 dark:text-white dark:hover:text-indigo-400"
                        >
                          {w.en}
                        </h3>
                        <span className="mt-1 inline-block rounded-md bg-slate-100 px-2 py-0.5 text-xs font-semibold text-slate-600 dark:bg-slate-800/90 dark:text-slate-300">
                          النطق: {w.ipa}
                        </span>
                      </div>

                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => onToggleFavorite(key)}
                          title={isFav ? "إزالة من المفضلة" : "إضافة للمفضلة"}
                          className={`grid h-9 w-9 place-items-center rounded-xl border transition cursor-pointer ${
                            isFav
                              ? "border-amber-400/50 bg-amber-500/15 text-amber-500"
                              : "border-slate-200/80 bg-slate-50 text-slate-400 hover:text-amber-500 dark:border-slate-800 dark:bg-slate-900"
                          }`}
                        >
                          <Star className={`h-4 w-4 ${isFav ? "fill-current" : ""}`} />
                        </button>

                        <button
                          type="button"
                          onClick={() => playSingle(`word-${idx}`, w.en)}
                          title="استمع لنطق الكلمة"
                          className={`grid h-9 w-9 shrink-0 place-items-center rounded-xl transition cursor-pointer ${
                            isSpeakingWord
                              ? "bg-indigo-600 text-white shadow-md shadow-indigo-500/30"
                              : "bg-indigo-500/10 text-indigo-600 hover:bg-indigo-600 hover:text-white dark:text-indigo-400"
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
                      </div>
                    </div>

                    <div
                      className={`text-base font-bold text-indigo-600 dark:text-indigo-400 ${
                        !showTranslation ? "translation-blur" : ""
                      }`}
                    >
                      {w.ar}
                    </div>

                    {/* Example Sentence */}
                    <div className="flex items-center justify-between gap-2.5 rounded-xl border border-slate-200/70 bg-slate-50/90 px-3.5 py-2.5 dark:border-slate-800 dark:bg-slate-900/70">
                      <div className="flex flex-1 flex-col gap-1">
                        <p
                          dir="ltr"
                          onClick={() => playSingle(`ex-${idx}`, w.example)}
                          title="اضغط لسماع المثال كامل"
                          className="cursor-pointer text-xs font-medium leading-relaxed text-slate-700 transition hover:text-indigo-600 dark:text-slate-200 dark:hover:text-indigo-300 sm:text-sm"
                        >
                          {w.example}
                        </p>
                        <p
                          className={`text-[11px] text-slate-500 dark:text-slate-400 ${
                            !showTranslation ? "translation-blur" : ""
                          }`}
                        >
                          {w.exampleAr}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => playSingle(`ex-${idx}`, w.example)}
                        title="استمع للمثال كامل"
                        className={`grid h-7 w-7 shrink-0 place-items-center rounded-lg transition cursor-pointer ${
                          isSpeakingEx
                            ? "bg-indigo-600 text-white"
                            : "bg-white text-slate-500 shadow-xs hover:text-indigo-600 dark:bg-slate-800 dark:text-slate-400 dark:hover:text-indigo-300"
                        }`}
                      >
                        <Volume2 className="h-3.5 w-3.5" />
                      </button>
                    </div>

                    <div className="mt-auto flex items-center justify-between border-t border-slate-100 pt-3 dark:border-slate-800/80">
                      <button
                        type="button"
                        onClick={() => onToggleLearned(key)}
                        className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-bold transition cursor-pointer ${
                          isLearned
                            ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
                            : "text-slate-500 hover:bg-slate-100 hover:text-slate-800 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-200"
                        }`}
                      >
                        {isLearned ? (
                          <>
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            <span>تم الحفظ</span>
                          </>
                        ) : (
                          <>
                            <Check className="h-3.5 w-3.5 opacity-60" />
                            <span>تحديد كمحفوظة</span>
                          </>
                        )}
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </>
      )}

      {/* Daily Sentences List with Mic Check */}
      {subtab === "sentences" && (
        <div className="flex flex-col gap-3">
          {topic.sentences.map((s, idx) => {
            const key = `${topic.id}:s:${idx}`;
            const isLearned = learnedItems.has(key);
            const isSpeaking = activeSpeakId === `sent-${idx}`;
            const isListening = listeningSentIdx === idx;
            const pronResult = sentPronResults[idx];

            return (
              <article
                key={key}
                className={`flex flex-col gap-3 rounded-2xl border bg-white p-4 transition-all dark:bg-[#0d1324] sm:p-5 ${
                  isSpeaking || isListening
                    ? "border-indigo-500 ring-2 ring-indigo-500/20"
                    : isLearned
                    ? "border-emerald-500/40 border-r-4 border-r-emerald-500"
                    : "border-slate-200/90 hover:border-indigo-400/50 dark:border-slate-800/90"
                }`}
              >
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex flex-1 flex-col gap-1.5">
                    <div className="flex items-center gap-2">
                      <span
                        dir="ltr"
                        className="rounded-md bg-indigo-500/10 px-2 py-0.5 font-mono text-[10px] font-extrabold text-indigo-600 dark:text-indigo-400"
                      >
                        {String(idx + 1).padStart(2, "0")}
                      </span>
                      <span className="rounded-md bg-slate-100 px-2.5 py-0.5 text-[11px] font-bold text-slate-600 dark:bg-slate-800 dark:text-slate-400">
                        {s.tag}
                      </span>
                    </div>
                    <div
                      dir="ltr"
                      onClick={() => playSingle(`sent-${idx}`, s.en)}
                      title="اضغط لسماع الجملة كاملة"
                      className="cursor-pointer text-base font-bold text-slate-900 transition hover:text-indigo-600 dark:text-white dark:hover:text-indigo-300 sm:text-lg"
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

                  <div className="flex flex-wrap items-center justify-end gap-2 border-t border-slate-100 pt-2.5 dark:border-slate-800/80 sm:border-t-0 sm:pt-0">
                    <button
                      type="button"
                      onClick={() => handleMicCheckSentence(idx, s.en)}
                      title="جرّب تنطق الجملة بالميكروفون"
                      className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-bold transition cursor-pointer ${
                        isListening
                          ? "animate-pulse bg-rose-600 text-white shadow-md shadow-rose-500/30"
                          : "border border-slate-200 bg-slate-50 text-slate-700 hover:border-indigo-400 hover:text-indigo-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200"
                      }`}
                    >
                      <Mic className="h-3.5 w-3.5" />
                      <span>{isListening ? "تكلم الآن..." : "انطقها"}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => playSingle(`sent-${idx}`, s.en)}
                      title="استمع للجملة كاملة"
                      className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition cursor-pointer ${
                        isSpeaking
                          ? "bg-indigo-600 text-white shadow-md shadow-indigo-500/25"
                          : "bg-indigo-500/10 text-indigo-600 hover:bg-indigo-600 hover:text-white dark:text-indigo-300"
                      }`}
                    >
                      {isSpeaking ? (
                        <span className="sound-wave" aria-hidden="true">
                          <span />
                          <span />
                          <span />
                        </span>
                      ) : (
                        <Volume2 className="h-4 w-4" />
                      )}
                      <span>{isSpeaking ? "جاري النطق" : "استمع"}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => onToggleLearned(key)}
                      className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-bold transition cursor-pointer ${
                        isLearned
                          ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
                          : "border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300"
                      }`}
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      <span>{isLearned ? "محفوظة" : "حفظ"}</span>
                    </button>
                  </div>
                </div>

                {/* Mic Pronunciation Feedback */}
                {pronResult && (
                  <div className="animate-pop-in flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200/80 bg-slate-50 px-3.5 py-2.5 text-xs dark:border-slate-800 dark:bg-slate-900/70">
                    <div dir="ltr" className="flex flex-wrap gap-1.5 font-bold">
                      {pronResult.words.map((wr, wi) => (
                        <span
                          key={wi}
                          className={
                            wr.matched
                              ? "text-emerald-600 dark:text-emerald-400"
                              : "text-rose-500 underline decoration-wavy"
                          }
                        >
                          {wr.word}
                        </span>
                      ))}
                    </div>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-extrabold ${
                        pronResult.accuracy >= 75
                          ? "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400"
                          : "bg-amber-500/15 text-amber-600 dark:text-amber-400"
                      }`}
                    >
                      دقة النطق: {pronResult.accuracy}%
                    </span>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}

      {/* Flashcards Studio */}
      {subtab === "flashcards" && currentCard && (
        <div className="mx-auto my-2 flex w-full max-w-xl flex-col gap-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-xs font-bold text-slate-500 dark:text-slate-400">
              <span>
                بطاقة {fcIndex + 1} من {topic.words.length}
              </span>
            </div>
            <button
              type="button"
              onClick={handleShuffle}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-slate-600 transition hover:border-indigo-400 hover:text-indigo-600 dark:border-slate-800 dark:bg-[#0d1324] dark:text-slate-300 cursor-pointer"
            >
              <Shuffle className="h-3.5 w-3.5" />
              <span>خلط البطاقات</span>
            </button>
          </div>

          <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
            <div
              className="h-full rounded-full bg-indigo-600 transition-all duration-300"
              style={{
                width: `${((fcIndex + 1) / topic.words.length) * 100}%`,
              }}
            />
          </div>

          {/* 3D Flip Flashcard */}
          <div className="perspective-1000">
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
              className={`preserve-3d relative min-h-[320px] w-full cursor-pointer rounded-3xl outline-none transition-transform duration-500 focus-visible:ring-2 focus-visible:ring-indigo-500 ${
                fcFlipped ? "rotate-y-180" : ""
              }`}
            >
              {/* Front Face */}
              <div className="backface-hidden pro-card absolute inset-0 flex flex-col items-center justify-center gap-3.5 rounded-3xl p-8 text-center">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-3 py-1 text-[11px] font-bold text-slate-500 dark:bg-slate-800 dark:text-slate-400">
                  <RotateCw className="h-3 w-3" />
                  <span>اضغط لقلب البطاقة</span>
                </span>
                <div
                  dir="ltr"
                  className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-4xl"
                >
                  {currentCard.en}
                </div>
                <div className="rounded-lg bg-slate-100 px-3.5 py-1 text-sm font-bold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                  النطق: {currentCard.ipa}
                </div>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    playSingle("fc-word", currentCard.en);
                  }}
                  className="mt-1 inline-flex items-center gap-2 rounded-xl bg-indigo-500/10 px-4 py-2 text-xs font-bold text-indigo-600 transition hover:bg-indigo-600 hover:text-white dark:text-indigo-300 cursor-pointer"
                >
                  <Volume2 className="h-4 w-4" />
                  <span>استمع للنطق</span>
                </button>
              </div>

              {/* Back Face */}
              <div className="backface-hidden rotate-y-180 pro-card absolute inset-0 flex flex-col items-center justify-center gap-4 rounded-3xl p-8 text-center">
                <span className="rounded-full bg-indigo-500/10 px-3 py-1 text-[11px] font-bold text-indigo-600 dark:text-indigo-300">
                  المعنى بالعربية
                </span>
                <div className="text-2xl font-extrabold text-indigo-600 dark:text-indigo-400 sm:text-3xl">
                  {currentCard.ar}
                </div>
                <div className="w-full rounded-2xl border border-slate-200/80 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-900/70">
                  <div className="mb-1 text-[11px] font-bold text-slate-400">
                    مثال في جملة:
                  </div>
                  <div
                    dir="ltr"
                    className="text-base font-semibold text-slate-800 dark:text-slate-100"
                  >
                    {currentCard.example}
                  </div>
                  <div className="mt-1.5 border-t border-dashed border-slate-200 pt-1.5 text-sm font-medium text-slate-600 dark:border-slate-700 dark:text-slate-300">
                    {currentCard.exampleAr}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    playSingle("fc-ex", currentCard.example);
                  }}
                  className="inline-flex items-center gap-2 rounded-xl bg-indigo-500/10 px-4 py-2 text-xs font-bold text-indigo-600 transition hover:bg-indigo-600 hover:text-white dark:text-indigo-300 cursor-pointer"
                >
                  <Volume2 className="h-4 w-4" />
                  <span>استمع للمثال</span>
                </button>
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
              className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-bold text-slate-700 hover:bg-slate-50 dark:border-slate-800 dark:bg-[#0d1324] dark:text-slate-200 cursor-pointer"
            >
              <ChevronRight className="h-4 w-4" />
              <span>السابق</span>
            </button>

            <button
              type="button"
              onClick={() => onToggleLearned(currentCardKey)}
              className={`col-span-2 order-last inline-flex items-center justify-center gap-1.5 rounded-xl px-4 py-2.5 text-xs font-bold transition sm:order-none sm:col-span-1 cursor-pointer ${
                isCurrentCardLearned
                  ? "bg-emerald-500/15 text-emerald-600 ring-1 ring-emerald-500/30 dark:text-emerald-400"
                  : "bg-emerald-600 text-white hover:bg-emerald-500"
              }`}
            >
              <CheckCircle2 className="h-4 w-4" />
              <span>{isCurrentCardLearned ? "محفوظة بالفعل" : "حفظت الكلمة"}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setFcIndex((i) => (i + 1) % topic.words.length);
                setFcFlipped(false);
              }}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2.5 text-xs font-bold text-white hover:bg-indigo-500 cursor-pointer"
            >
              <span>التالي</span>
              <ChevronLeft className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

      {/* Interactive Quiz & Sentence Builder */}
      {subtab === "quiz" && (
        <QuizPanel
          topic={topic}
          speechRate={speechRate}
          accent={accent}
          onQuizComplete={(score, total) => {
            onActivityCompleted(2);
            onToast(`أكملت الاختبار بنتيجة ${score}/${total} 🏆`);
          }}
        />
      )}
    </div>
  );
}
