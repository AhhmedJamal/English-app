"use client";

import React, { useMemo, useRef, useState } from "react";
import { ArrowUpLeft, Play, Square, Star, Volume2 } from "lucide-react";
import { Scenario } from "@/data/scenarios";
import { AccentType, speakText, stopSpeech } from "@/lib/speech";

interface FavoritesVaultProps {
  scenarios: Scenario[];
  favoriteItems: Set<string>;
  speechRate: number;
  accent: AccentType;
  onToggleFavorite: (key: string) => void;
  onOpenScenario: (id: string, tab: "study" | "chat") => void;
}

export function FavoritesVault({
  scenarios,
  favoriteItems,
  speechRate,
  accent,
  onToggleFavorite,
  onOpenScenario,
}: FavoritesVaultProps) {
  const [playingAll, setPlayingAll] = useState(false);
  const [activeKey, setActiveKey] = useState<string | null>(null);
  const playingRef = useRef(false);

  const favWords = useMemo(() => {
    const list: {
      key: string;
      scenario: Scenario;
      en: string;
      ipa: string;
      ar: string;
      example: string;
      exampleAr: string;
    }[] = [];

    for (const s of scenarios) {
      s.words.forEach((w, idx) => {
        const key = `${s.id}:w:${idx}`;
        if (favoriteItems.has(key)) {
          list.push({
            key,
            scenario: s,
            en: w.en,
            ipa: w.ipa,
            ar: w.ar,
            example: w.example,
            exampleAr: w.exampleAr,
          });
        }
      });
    }
    return list;
  }, [scenarios, favoriteItems]);

  const stopAll = () => {
    playingRef.current = false;
    setPlayingAll(false);
    setActiveKey(null);
    stopSpeech();
  };

  const handlePlayAll = () => {
    if (playingAll) {
      stopAll();
      return;
    }
    if (favWords.length === 0) return;
    playingRef.current = true;
    setPlayingAll(true);

    let i = 0;
    const next = () => {
      if (!playingRef.current || i >= favWords.length) {
        stopAll();
        return;
      }
      const item = favWords[i];
      setActiveKey(item.key);
      speakText(`${item.en}. ${item.example}`, {
        rate: speechRate,
        accent,
        onEnd: () => {
          i++;
          if (playingRef.current) setTimeout(next, 500);
        },
      });
    };
    next();
  };

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-6">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-neutral-200 pb-5 dark:border-neutral-800">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">المفضلة</h1>
          <p className="mt-1 text-sm text-neutral-500 dark:text-neutral-400">
            الكلمات المحفوظة للمراجعة السريعة ({favWords.length})
          </p>
        </div>

        {favWords.length > 0 && (
          <button
            type="button"
            onClick={handlePlayAll}
            className="inline-flex items-center gap-2 rounded-lg bg-neutral-900 px-3.5 py-2 text-xs font-medium text-white hover:bg-neutral-800 dark:bg-neutral-100 dark:text-neutral-900 dark:hover:bg-neutral-200 cursor-pointer"
          >
            {playingAll ? (
              <>
                <Square className="h-3.5 w-3.5 fill-current" />
                <span>إيقاف</span>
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

      {favWords.length === 0 ? (
        <div className="rounded-xl border border-neutral-200 bg-white px-6 py-16 text-center dark:border-neutral-800 dark:bg-[#141414]">
          <p className="text-sm font-medium text-neutral-700 dark:text-neutral-300">
            لا توجد كلمات في المفضلة بعد
          </p>
          <p className="mt-1 text-xs text-neutral-400">
            اضغط على أيقونة النجمة بجانب أي كلمة أثناء المذاكرة لحفظها هنا.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
          {favWords.map((item) => {
            const isSpeaking = activeKey === item.key;
            return (
              <article
                key={item.key}
                className={`flex flex-col gap-3 rounded-xl border bg-white p-5 transition dark:bg-[#141414] ${
                  isSpeaking
                    ? "border-blue-500"
                    : "border-neutral-200 dark:border-neutral-800"
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div dir="ltr" className="text-base font-bold">
                      {item.en}
                    </div>
                    <div className="text-xs text-neutral-400">{item.ipa}</div>
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => onToggleFavorite(item.key)}
                      title="إزالة من المفضلة"
                      className="grid h-8 w-8 place-items-center rounded-md text-amber-500 hover:bg-neutral-100 dark:hover:bg-neutral-800 cursor-pointer"
                    >
                      <Star className="h-4 w-4 fill-current" />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        stopAll();
                        setActiveKey(item.key);
                        speakText(item.en, {
                          rate: speechRate,
                          accent,
                          onEnd: () => setActiveKey(null),
                        });
                      }}
                      className="grid h-8 w-8 place-items-center rounded-md text-neutral-500 hover:bg-neutral-100 hover:text-neutral-900 dark:hover:bg-neutral-800 dark:hover:text-neutral-100 cursor-pointer"
                    >
                      <Volume2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                <div className="text-sm font-semibold text-neutral-800 dark:text-neutral-200">
                  {item.ar}
                </div>

                <div className="rounded-lg bg-neutral-50 p-3 dark:bg-neutral-900">
                  <p dir="ltr" className="text-xs font-medium text-neutral-800 dark:text-neutral-200">
                    {item.example}
                  </p>
                  <p className="mt-1 text-[11px] text-neutral-500">{item.exampleAr}</p>
                </div>

                <button
                  type="button"
                  onClick={() => onOpenScenario(item.scenario.id, "study")}
                  className="mt-auto inline-flex items-center justify-between border-t border-neutral-100 pt-2.5 text-xs text-neutral-500 hover:text-neutral-900 dark:border-neutral-800 dark:hover:text-neutral-200 cursor-pointer"
                >
                  <span>{item.scenario.titleAr}</span>
                  <ArrowUpLeft className="h-3.5 w-3.5" />
                </button>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
