"use client";

import React, { useMemo, useRef, useState } from "react";
import { ArrowLeft, Play, Square, Star, Volume2 } from "lucide-react";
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
    <div className="flex flex-col gap-5">
      <div className="pro-card flex flex-wrap items-center justify-between gap-4 rounded-3xl p-5 sm:p-6">
        <div className="flex items-center gap-3.5">
          <div className="grid h-12 w-12 place-items-center rounded-2xl bg-amber-500/15 text-amber-500">
            <Star className="h-6 w-6 fill-current" />
          </div>
          <div>
            <h2 className="text-lg font-extrabold sm:text-xl">
              بنك المفضلة والمراجعة ({favWords.length} كلمة)
            </h2>
            <p className="text-xs text-zinc-500 dark:text-zinc-400">
              كل الكلمات اللي علّمت عليها بنجمة ⭐ من جميع المواقف مجمّعة هنا في مكان واحد.
            </p>
          </div>
        </div>

        {favWords.length > 0 && (
          <button
            type="button"
            onClick={handlePlayAll}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold transition cursor-pointer ${
              playingAll
                ? "bg-rose-500/15 text-rose-600 dark:text-rose-400"
                : "bg-emerald-600 text-white hover:bg-emerald-500"
            }`}
          >
            {playingAll ? (
              <>
                <Square className="h-3.5 w-3.5 fill-current" />
                <span>إيقاف المراجعة الصوتية</span>
              </>
            ) : (
              <>
                <Play className="h-3.5 w-3.5 fill-current" />
                <span>استمع لكل المفضلة</span>
              </>
            )}
          </button>
        )}
      </div>

      {favWords.length === 0 ? (
        <div className="pro-card flex flex-col items-center gap-3 rounded-3xl p-12 text-center">
          <div className="grid h-14 w-14 place-items-center rounded-2xl bg-zinc-100 text-zinc-400 dark:bg-zinc-900">
            <Star className="h-7 w-7" />
          </div>
          <h3 className="text-base font-extrabold">بنك المفضلة فاضي حالياً</h3>
          <p className="max-w-md text-xs text-zinc-500 dark:text-zinc-400">
            وأنت بتذاكر أي موقف، اضغط على أيقونة النجمة ⭐ فوق أي كلمة صعبة أو مهمة، وهتتجمع كلها هنا للمراجعة السريعة!
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {favWords.map((item) => {
            const isSpeaking = activeKey === item.key;
            return (
              <article
                key={item.key}
                className={`pro-card flex flex-col gap-3 rounded-2xl p-5 transition-all ${
                  isSpeaking ? "ring-2 ring-emerald-500" : ""
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div dir="ltr" className="text-lg font-extrabold">
                      {item.en}
                    </div>
                    <span className="mt-1 inline-block rounded-md bg-zinc-100 px-2 py-0.5 text-xs font-semibold text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300">
                      النطق: {item.ipa}
                    </span>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => onToggleFavorite(item.key)}
                      title="إزالة من المفضلة"
                      className="grid h-9 w-9 place-items-center rounded-xl bg-amber-500/15 text-amber-500 cursor-pointer"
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
                      className="grid h-9 w-9 place-items-center rounded-xl bg-emerald-500/10 text-emerald-600 hover:bg-emerald-600 hover:text-white dark:text-emerald-400 cursor-pointer"
                    >
                      <Volume2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                <div className="text-base font-bold text-emerald-600 dark:text-emerald-400">
                  {item.ar}
                </div>

                <div className="rounded-xl border border-zinc-200/70 bg-zinc-50 p-3 dark:border-zinc-800 dark:bg-zinc-900/70">
                  <p dir="ltr" className="text-xs font-semibold text-zinc-800 dark:text-zinc-200">
                    {item.example}
                  </p>
                  <p className="mt-1 text-[11px] text-zinc-500">{item.exampleAr}</p>
                </div>

                <button
                  type="button"
                  onClick={() => onOpenScenario(item.scenario.id, "study")}
                  className="mt-auto inline-flex items-center justify-between border-t border-zinc-100 pt-2.5 text-xs font-bold text-zinc-500 hover:text-emerald-600 dark:border-zinc-800 dark:text-zinc-400 cursor-pointer"
                >
                  <span>
                    {item.scenario.icon} {item.scenario.titleAr}
                  </span>
                  <ArrowLeft className="h-3.5 w-3.5" />
                </button>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
