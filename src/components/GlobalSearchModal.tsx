"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { ArrowUpLeft, Search, Volume2, X } from "lucide-react";
import { Scenario } from "@/data/scenarios";
import { AccentType, speakText } from "@/lib/speech";
import { ScenarioIcon } from "./ScenarioIcon";

interface GlobalSearchModalProps {
  scenarios: Scenario[];
  speechRate: number;
  accent: AccentType;
  onClose: () => void;
  onSelectScenario: (id: string, tab: "study" | "chat") => void;
}

export function GlobalSearchModal({
  scenarios,
  speechRate,
  accent,
  onClose,
  onSelectScenario,
}: GlobalSearchModalProps) {
  const [query, setQuery] = useState("");
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    inputRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) {
      return {
        scenarios: scenarios.slice(0, 6),
        words: [] as { scenario: Scenario; en: string; ar: string; ipa: string }[],
        sentences: [] as { scenario: Scenario; en: string; ar: string }[],
      };
    }

    const matchedScenarios = scenarios
      .filter(
        (s) =>
          s.titleAr.toLowerCase().includes(q) ||
          s.titleEn.toLowerCase().includes(q) ||
          s.descriptionAr.toLowerCase().includes(q)
      )
      .slice(0, 4);

    const matchedWords: { scenario: Scenario; en: string; ar: string; ipa: string }[] = [];
    const matchedSentences: { scenario: Scenario; en: string; ar: string }[] = [];

    for (const s of scenarios) {
      for (const w of s.words) {
        if (
          w.en.toLowerCase().includes(q) ||
          w.ar.toLowerCase().includes(q) ||
          w.ipa.toLowerCase().includes(q)
        ) {
          matchedWords.push({ scenario: s, en: w.en, ar: w.ar, ipa: w.ipa });
        }
      }
      for (const sent of s.sentences) {
        if (
          sent.en.toLowerCase().includes(q) ||
          sent.ar.toLowerCase().includes(q)
        ) {
          matchedSentences.push({ scenario: s, en: sent.en, ar: sent.ar });
        }
      }
    }

    return {
      scenarios: matchedScenarios,
      words: matchedWords.slice(0, 6),
      sentences: matchedSentences.slice(0, 5),
    };
  }, [query, scenarios]);

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center p-4 pt-16 sm:pt-24">
      <div
        onClick={onClose}
        className="fixed inset-0 bg-black/50 backdrop-blur-[2px]"
      />
      <div className="animate-fade-up relative z-10 flex max-h-[75vh] w-full max-w-xl flex-col overflow-hidden rounded-xl border border-neutral-200 bg-white shadow-2xl dark:border-neutral-800 dark:bg-[#141414]">
        <div className="flex items-center gap-3 border-b border-neutral-200 px-4 py-3 dark:border-neutral-800">
          <Search className="h-4 w-4 shrink-0 text-neutral-400" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="ابحث عن كلمة أو جملة أو موقف..."
            className="flex-1 bg-transparent text-sm outline-none placeholder:text-neutral-400"
          />
          <button
            type="button"
            onClick={onClose}
            className="grid h-7 w-7 place-items-center rounded-md text-neutral-400 hover:bg-neutral-100 hover:text-neutral-700 dark:hover:bg-neutral-800 cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex flex-1 flex-col gap-5 overflow-y-auto p-4">
          {results.scenarios.length > 0 && (
            <div>
              <div className="mb-2 text-[11px] font-semibold text-neutral-400">
                المواقف
              </div>
              <div className="flex flex-col divide-y divide-neutral-100 dark:divide-neutral-800/80">
                {results.scenarios.map((s) => (
                  <div
                    key={s.id}
                    className="flex items-center justify-between gap-2 py-2.5"
                  >
                    <div className="flex items-center gap-2.5">
                      <div className="grid h-8 w-8 place-items-center rounded-md bg-neutral-100 text-neutral-600 dark:bg-neutral-800 dark:text-neutral-300">
                        <ScenarioIcon id={s.id} className="h-4 w-4" />
                      </div>
                      <div>
                        <div className="text-xs font-semibold">{s.titleAr}</div>
                        <div dir="ltr" className="text-[11px] text-neutral-400">
                          {s.titleEn}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => {
                          onSelectScenario(s.id, "study");
                          onClose();
                        }}
                        className="rounded-md border border-neutral-200 px-2.5 py-1 text-[11px] font-medium text-neutral-600 hover:bg-neutral-50 dark:border-neutral-700 dark:text-neutral-300 dark:hover:bg-neutral-800 cursor-pointer"
                      >
                        الكلمات
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          onSelectScenario(s.id, "chat");
                          onClose();
                        }}
                        className="rounded-md bg-blue-600 px-2.5 py-1 text-[11px] font-medium text-white hover:bg-blue-700 cursor-pointer"
                      >
                        المحادثة
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {results.words.length > 0 && (
            <div>
              <div className="mb-2 text-[11px] font-semibold text-neutral-400">
                الكلمات
              </div>
              <div className="flex flex-col divide-y divide-neutral-100 dark:divide-neutral-800/80">
                {results.words.map((w, idx) => (
                  <div
                    key={`${w.scenario.id}-${w.en}-${idx}`}
                    className="flex items-center justify-between gap-3 py-2.5"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span dir="ltr" className="text-sm font-semibold">
                          {w.en}
                        </span>
                        <span className="text-xs text-neutral-500">
                          {w.ar}
                        </span>
                      </div>
                      <div className="text-[11px] text-neutral-400">
                        {w.scenario.titleAr} · {w.ipa}
                      </div>
                    </div>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => speakText(w.en, { rate: speechRate, accent })}
                        className="grid h-7 w-7 place-items-center rounded-md text-neutral-500 hover:bg-neutral-100 hover:text-neutral-900 dark:hover:bg-neutral-800 dark:hover:text-neutral-100 cursor-pointer"
                      >
                        <Volume2 className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          onSelectScenario(w.scenario.id, "study");
                          onClose();
                        }}
                        className="grid h-7 w-7 place-items-center rounded-md text-neutral-500 hover:bg-neutral-100 hover:text-neutral-900 dark:hover:bg-neutral-800 dark:hover:text-neutral-100 cursor-pointer"
                      >
                        <ArrowUpLeft className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {results.sentences.length > 0 && (
            <div>
              <div className="mb-2 text-[11px] font-semibold text-neutral-400">
                الجمل
              </div>
              <div className="flex flex-col divide-y divide-neutral-100 dark:divide-neutral-800/80">
                {results.sentences.map((s, idx) => (
                  <div
                    key={`${s.scenario.id}-s-${idx}`}
                    className="flex items-center justify-between gap-3 py-2.5"
                  >
                    <div>
                      <div dir="ltr" className="text-xs font-semibold">
                        {s.en}
                      </div>
                      <div className="text-[11px] text-neutral-500">{s.ar}</div>
                    </div>
                    <button
                      type="button"
                      onClick={() => speakText(s.en, { rate: speechRate, accent })}
                      className="grid h-7 w-7 shrink-0 place-items-center rounded-md text-neutral-500 hover:bg-neutral-100 dark:hover:bg-neutral-800 cursor-pointer"
                    >
                      <Volume2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {query.trim() &&
            results.scenarios.length === 0 &&
            results.words.length === 0 &&
            results.sentences.length === 0 && (
              <div className="py-10 text-center text-sm text-neutral-400">
                لا توجد نتائج مطابقة لـ &quot;{query}&quot;
              </div>
            )}
        </div>
      </div>
    </div>
  );
}
