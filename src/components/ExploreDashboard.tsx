"use client";

import React, { useMemo, useState } from "react";
import {
  ArrowUpLeft,
  BookOpen,
  MessageSquare,
  Plus,
  Search,
  Volume2,
} from "lucide-react";
import { Scenario } from "@/data/scenarios";
import {
  CATEGORIES,
  FluencyRank,
  getScenarioCategory,
  getWordOfTheDay,
  ScenarioCategory,
} from "@/lib/gamification";
import { AccentType, speakText } from "@/lib/speech";
import { ScenarioIcon } from "./ScenarioIcon";

interface ExploreDashboardProps {
  scenarios: Scenario[];
  learnedItems: Set<string>;
  xp: number;
  rank: FluencyRank;
  streakCount: number;
  todayPoints: number;
  dailyGoalTarget: number;
  speechRate: number;
  accent: AccentType;
  onOpenScenario: (id: string, tab: "study" | "chat") => void;
  onOpenCustomModal: () => void;
}

export function ExploreDashboard({
  scenarios,
  learnedItems,
  xp,
  rank,
  streakCount,
  todayPoints,
  dailyGoalTarget,
  speechRate,
  accent,
  onOpenScenario,
  onOpenCustomModal,
}: ExploreDashboardProps) {
  const [category, setCategory] = useState<ScenarioCategory>("الكل");
  const [level, setLevel] = useState<"الكل" | "مبتدئ" | "متوسط" | "متقدم">("الكل");
  const [query, setQuery] = useState("");

  const wotd = useMemo(() => getWordOfTheDay(scenarios), [scenarios]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return scenarios.filter((s) => {
      if (category !== "الكل" && getScenarioCategory(s.id) !== category) return false;
      if (level !== "الكل" && s.level !== level) return false;
      if (!q) return true;
      return (
        s.titleAr.toLowerCase().includes(q) ||
        s.titleEn.toLowerCase().includes(q) ||
        s.descriptionAr.toLowerCase().includes(q)
      );
    });
  }, [scenarios, category, level, query]);

  const getProgress = (t: Scenario) => {
    const total = t.words.length + t.sentences.length;
    let done = 0;
    t.words.forEach((_, i) => {
      if (learnedItems.has(`${t.id}:w:${i}`)) done++;
    });
    t.sentences.forEach((_, i) => {
      if (learnedItems.has(`${t.id}:s:${i}`)) done++;
    });
    return { done, total, pct: total ? Math.round((done / total) * 100) : 0 };
  };

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-8">
      {/* Clean Editorial Header + Quiet Stats Strip */}
      <div className="flex flex-col justify-between gap-6 border-b border-neutral-200 pb-6 dark:border-neutral-800 md:flex-row md:items-end">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-neutral-900 dark:text-neutral-50 sm:text-3xl">
            المواقف اليومية
          </h1>
          <p className="mt-1.5 text-sm text-neutral-500 dark:text-neutral-400">
            تعلّم الجمل الأساسية وتدرّب على المحادثة بصوتك أو مع صديق.
          </p>
        </div>

        {/* Minimal inline metrics — no heavy cards */}
        <div className="flex flex-wrap items-center gap-6 text-sm">
          <div>
            <div className="text-[11px] font-medium text-neutral-500 dark:text-neutral-400">
              المستوى
            </div>
            <div className="mt-0.5 font-semibold text-neutral-900 dark:text-neutral-100">
              {rank.title}
            </div>
          </div>
          <div className="h-7 w-px bg-neutral-200 dark:bg-neutral-800" />
          <div>
            <div className="text-[11px] font-medium text-neutral-500 dark:text-neutral-400">
              السلسلة
            </div>
            <div className="mt-0.5 font-semibold text-neutral-900 dark:text-neutral-100">
              {streakCount} يوم
            </div>
          </div>
          <div className="h-7 w-px bg-neutral-200 dark:bg-neutral-800" />
          <div>
            <div className="text-[11px] font-medium text-neutral-500 dark:text-neutral-400">
              هدف اليوم
            </div>
            <div className="mt-0.5 font-semibold text-neutral-900 dark:text-neutral-100">
              {Math.min(todayPoints, dailyGoalTarget)} / {dailyGoalTarget}
            </div>
          </div>
          <div className="h-7 w-px bg-neutral-200 dark:bg-neutral-800" />
          <div>
            <div className="text-[11px] font-medium text-neutral-500 dark:text-neutral-400">
              النقاط
            </div>
            <div className="mt-0.5 font-semibold text-blue-600 dark:text-blue-400">
              {xp} XP
            </div>
          </div>
        </div>
      </div>

      {/* Word of the Day — Refined Horizontal Editorial Strip */}
      <div className="flex flex-col justify-between gap-4 rounded-xl border border-neutral-200 bg-white p-5 dark:border-neutral-800 dark:bg-[#141414] md:flex-row md:items-center">
        <div className="flex flex-col gap-1">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-neutral-400">
            كلمة اليوم
          </span>
          <div className="flex flex-wrap items-baseline gap-3">
            <span
              dir="ltr"
              className="text-xl font-bold text-neutral-900 dark:text-neutral-50"
            >
              {wotd.word.en}
            </span>
            <span className="text-xs text-neutral-400">({wotd.word.ipa})</span>
            <span className="text-sm font-semibold text-neutral-700 dark:text-neutral-300">
              — {wotd.word.ar}
            </span>
          </div>
          <p dir="ltr" className="mt-0.5 text-xs text-neutral-500 dark:text-neutral-400">
            {wotd.word.example}
          </p>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={() =>
              speakText(`${wotd.word.en}. ${wotd.word.example}`, {
                rate: speechRate,
                accent,
              })
            }
            className="inline-flex items-center gap-1.5 rounded-lg border border-neutral-200 bg-neutral-50 px-3 py-2 text-xs font-medium text-neutral-700 transition hover:bg-neutral-100 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-200 dark:hover:bg-neutral-800 cursor-pointer"
          >
            <Volume2 className="h-3.5 w-3.5" />
            <span>استمع</span>
          </button>
          <button
            type="button"
            onClick={() => onOpenScenario(wotd.scenario.id, "study")}
            className="inline-flex items-center gap-1.5 rounded-lg bg-neutral-900 px-3.5 py-2 text-xs font-medium text-white transition hover:bg-neutral-800 dark:bg-neutral-100 dark:text-neutral-900 dark:hover:bg-neutral-200 cursor-pointer"
          >
            <span>{wotd.scenario.titleAr}</span>
            <ArrowUpLeft className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Clean Filter & Search Toolbar */}
      <div className="flex flex-col gap-3">
        <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative flex-1 sm:max-w-xs">
            <Search className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="ابحث عن موقف..."
              className="w-full rounded-lg border border-neutral-200 bg-white py-2 pr-9 pl-3 text-xs outline-none transition focus:border-neutral-400 dark:border-neutral-800 dark:bg-[#141414] dark:focus:border-neutral-600"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex rounded-lg border border-neutral-200 bg-white p-0.5 dark:border-neutral-800 dark:bg-[#141414]">
              {(["الكل", "مبتدئ", "متوسط", "متقدم"] as const).map((lvl) => (
                <button
                  key={lvl}
                  type="button"
                  onClick={() => setLevel(lvl)}
                  className={`rounded-md px-2.5 py-1 text-xs font-medium transition cursor-pointer ${
                    level === lvl
                      ? "bg-neutral-900 text-white dark:bg-neutral-100 dark:text-neutral-900"
                      : "text-neutral-600 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-neutral-100"
                  }`}
                >
                  {lvl}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={onOpenCustomModal}
              className="inline-flex items-center gap-1.5 rounded-lg border border-neutral-200 bg-white px-3 py-1.5 text-xs font-medium text-neutral-700 transition hover:bg-neutral-50 dark:border-neutral-800 dark:bg-[#141414] dark:text-neutral-200 dark:hover:bg-neutral-900 cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>محادثة جديدة</span>
            </button>
          </div>
        </div>

        {/* Category Underline Tabs */}
        <div className="flex flex-nowrap gap-1 overflow-x-auto border-b border-neutral-200 dark:border-neutral-800">
          {CATEGORIES.map((cat) => {
            const active = category === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`shrink-0 border-b-2 px-3 py-2 text-xs font-medium transition cursor-pointer ${
                  active
                    ? "border-blue-600 text-blue-600 dark:border-blue-400 dark:text-blue-400"
                    : "border-transparent text-neutral-500 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-neutral-200"
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>
      </div>

      {/* Crisp Scenarios Grid */}
      {filtered.length === 0 ? (
        <div className="rounded-xl border border-neutral-200 bg-white py-14 text-center text-sm text-neutral-500 dark:border-neutral-800 dark:bg-[#141414]">
          لا توجد مواقف مطابقة للبحث.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((s) => {
            const prog = getProgress(s);
            return (
              <article
                key={s.id}
                className="group flex flex-col justify-between gap-4 rounded-xl border border-neutral-200 bg-white p-5 transition hover:border-neutral-300 dark:border-neutral-800 dark:bg-[#141414] dark:hover:border-neutral-700"
              >
                <div className="flex flex-col gap-3">
                  <div className="flex items-center justify-between">
                    <div className="grid h-9 w-9 place-items-center rounded-lg border border-neutral-200/80 bg-neutral-50 text-neutral-700 dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-200">
                      <ScenarioIcon id={s.id} className="h-4 w-4" />
                    </div>
                    <span className="text-[11px] font-medium text-neutral-400">
                      {s.level}
                    </span>
                  </div>

                  <div>
                    <h3 className="text-base font-bold text-neutral-900 dark:text-neutral-50">
                      {s.titleAr}
                    </h3>
                    <div
                      dir="ltr"
                      className="text-xs font-medium text-neutral-400"
                    >
                      {s.titleEn}
                    </div>
                    <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-neutral-500 dark:text-neutral-400">
                      {s.descriptionAr}
                    </p>
                  </div>
                </div>

                <div className="flex flex-col gap-3 pt-1">
                  <div className="flex items-center justify-between text-[11px] text-neutral-400">
                    <span>
                      {s.words.length} كلمة · {s.dialogue.length} رسالة
                    </span>
                    {prog.pct > 0 && (
                      <span className="font-semibold text-neutral-700 dark:text-neutral-300">
                        {prog.pct}%
                      </span>
                    )}
                  </div>

                  <div className="grid grid-cols-2 gap-2 border-t border-neutral-100 pt-3 dark:border-neutral-800/80">
                    <button
                      type="button"
                      onClick={() => onOpenScenario(s.id, "study")}
                      className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-neutral-200 bg-white py-2 text-xs font-medium text-neutral-700 transition hover:bg-neutral-50 dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-200 dark:hover:bg-neutral-800 cursor-pointer"
                    >
                      <BookOpen className="h-3.5 w-3.5" />
                      <span>الكلمات</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onOpenScenario(s.id, "chat")}
                      className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-blue-600 py-2 text-xs font-medium text-white transition hover:bg-blue-700 cursor-pointer"
                    >
                      <MessageSquare className="h-3.5 w-3.5" />
                      <span>المحادثة</span>
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
