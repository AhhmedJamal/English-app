"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { ArrowLeft, BookOpen, MessagesSquare, Search, Volume2, X } from "lucide-react";
import { Scenario } from "@/data/scenarios";
import { AccentType, speakText } from "@/lib/speech";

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
        scenarios: scenarios.slice(0, 5),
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
        className="fixed inset-0 bg-zinc-950/65 backdrop-blur-xs"
      />
      <div className="pro-card animate-pop-in relative z-10 flex max-h-[75vh] w-full max-w-2xl flex-col overflow-hidden rounded-3xl">
        {/* Search Input */}
        <div className="flex items-center gap-3 border-b border-zinc-200 px-4 py-3.5 dark:border-zinc-800">
          <Search className="h-5 w-5 shrink-0 text-emerald-500" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="ابحث عن أي كلمة إنجليزية أو عربية أو موقف..."
            className="flex-1 bg-transparent text-sm font-semibold outline-none placeholder:text-zinc-400"
          />
          <button
            type="button"
            onClick={onClose}
            className="grid h-8 w-8 place-items-center rounded-lg bg-zinc-100 text-zinc-500 dark:bg-zinc-800 dark:text-zinc-300 cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Results */}
        <div className="flex flex-1 flex-col gap-4 overflow-y-auto p-4">
          {results.scenarios.length > 0 && (
            <div>
              <div className="mb-2 text-[11px] font-extrabold text-zinc-400">
                المواقف ({results.scenarios.length})
              </div>
              <div className="flex flex-col gap-1.5">
                {results.scenarios.map((s) => (
                  <div
                    key={s.id}
                    className="flex items-center justify-between gap-2 rounded-xl border border-zinc-200/70 bg-zinc-50/70 px-3 py-2.5 dark:border-zinc-800 dark:bg-zinc-900/70"
                  >
                    <div className="flex items-center gap-2.5">
                      <span className="text-xl">{s.icon}</span>
                      <div>
                        <div className="text-xs font-extrabold">{s.titleAr}</div>
                        <div dir="ltr" className="text-[11px] text-zinc-400">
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
                        className="inline-flex items-center gap-1 rounded-lg bg-white px-2.5 py-1 text-[11px] font-bold text-zinc-700 shadow-xs hover:text-emerald-600 dark:bg-zinc-800 dark:text-zinc-200 cursor-pointer"
                      >
                        <BookOpen className="h-3 w-3" />
                        <span>كلمات</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          onSelectScenario(s.id, "chat");
                          onClose();
                        }}
                        className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-2.5 py-1 text-[11px] font-bold text-white hover:bg-emerald-500 cursor-pointer"
                      >
                        <MessagesSquare className="h-3 w-3" />
                        <span>شات</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {results.words.length > 0 && (
            <div>
              <div className="mb-2 text-[11px] font-extrabold text-zinc-400">
                كلمات مطابقة
              </div>
              <div className="flex flex-col gap-1.5">
                {results.words.map((w, idx) => (
                  <div
                    key={`${w.scenario.id}-${w.en}-${idx}`}
                    className="flex items-center justify-between gap-3 rounded-xl border border-zinc-200/70 bg-white px-3 py-2 dark:border-zinc-800 dark:bg-zinc-900/50"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span dir="ltr" className="text-sm font-extrabold">
                          {w.en}
                        </span>
                        <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400">
                          {w.ar}
                        </span>
                      </div>
                      <div className="text-[11px] text-zinc-400">
                        {w.scenario.icon} {w.scenario.titleAr} • النطق: {w.ipa}
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => speakText(w.en, { rate: speechRate, accent })}
                        className="grid h-8 w-8 place-items-center rounded-lg bg-emerald-500/10 text-emerald-600 hover:bg-emerald-600 hover:text-white dark:text-emerald-400 cursor-pointer"
                      >
                        <Volume2 className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          onSelectScenario(w.scenario.id, "study");
                          onClose();
                        }}
                        className="grid h-8 w-8 place-items-center rounded-lg bg-zinc-100 text-zinc-600 hover:text-emerald-600 dark:bg-zinc-800 dark:text-zinc-300 cursor-pointer"
                      >
                        <ArrowLeft className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {results.sentences.length > 0 && (
            <div>
              <div className="mb-2 text-[11px] font-extrabold text-zinc-400">
                جمل يومية مطابقة
              </div>
              <div className="flex flex-col gap-1.5">
                {results.sentences.map((s, idx) => (
                  <div
                    key={`${s.scenario.id}-s-${idx}`}
                    className="flex items-center justify-between gap-3 rounded-xl border border-zinc-200/70 bg-white px-3 py-2.5 dark:border-zinc-800 dark:bg-zinc-900/50"
                  >
                    <div>
                      <div dir="ltr" className="text-xs font-bold text-zinc-900 dark:text-zinc-100">
                        {s.en}
                      </div>
                      <div className="text-[11px] text-zinc-500">{s.ar}</div>
                    </div>
                    <button
                      type="button"
                      onClick={() => speakText(s.en, { rate: speechRate, accent })}
                      className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-emerald-500/10 text-emerald-600 hover:bg-emerald-600 hover:text-white dark:text-emerald-400 cursor-pointer"
                    >
                      <Volume2 className="h-4 w-4" />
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
              <div className="py-10 text-center text-sm text-zinc-500">
                مفيش نتائج لكلمة &quot;{query}&quot; — جرب كلمة تانية.
              </div>
            )}
        </div>
      </div>
    </div>
  );
}
