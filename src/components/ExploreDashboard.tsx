"use client";

import React, { useMemo, useState } from "react";
import {
  ArrowUpLeft,
  BookOpen,
  Flame,
  MessageSquare,
  Plus,
  Search,
  Volume2,
  Zap,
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

  const levelDotColor = (lvl: string) => {
    if (lvl === "مبتدئ") return "bg-emerald-500";
    if (lvl === "متوسط") return "bg-amber-500";
    return "bg-violet-500";
  };

  const dailyPct = Math.min(100, Math.round((todayPoints / dailyGoalTarget) * 100));

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-7">
      {/* Editorial Header + Tactile Progress Summary */}
      <div className="flex flex-col justify-between gap-5 border-b border-slate-200/80 pb-6 dark:border-slate-800/80 lg:flex-row lg:items-end">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 dark:text-slate-50 sm:text-3xl">
            المواقف اليومية
          </h1>
          <p className="mt-1.5 text-sm text-slate-500 dark:text-slate-400">
            اختر موقفاً حقيقياً، راجع كلماته وجمله، ثم تدرّب على المحادثة بصوتك.
          </p>
        </div>

        {/* Refined Metric Cards Row */}
        <div className="grid grid-cols-3 gap-2.5 sm:flex sm:items-center sm:gap-3">
          <div className="card-surface flex items-center gap-2.5 rounded-xl px-3.5 py-2.5">
            <div className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-amber-50 text-amber-600 dark:bg-amber-500/15 dark:text-amber-400">
              <Flame className="h-4 w-4" />
            </div>
            <div>
              <div className="text-[10px] font-medium text-slate-400">السلسلة</div>
              <div className="text-xs font-bold text-slate-900 dark:text-slate-100 sm:text-sm">
                {streakCount} يوم
              </div>
            </div>
          </div>

          <div className="card-surface flex items-center gap-2.5 rounded-xl px-3.5 py-2.5">
            <div className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-blue-50 text-blue-600 dark:bg-blue-500/15 dark:text-blue-400">
              <Zap className="h-4 w-4" />
            </div>
            <div>
              <div className="text-[10px] font-medium text-slate-400">{rank.title}</div>
              <div className="text-xs font-bold text-slate-900 dark:text-slate-100 sm:text-sm">
                {xp} XP
              </div>
            </div>
          </div>

          <div className="card-surface flex min-w-[115px] flex-col justify-center gap-1.5 rounded-xl px-3.5 py-2.5 sm:min-w-[140px]">
            <div className="flex items-center justify-between text-[10px] font-semibold">
              <span className="text-slate-400">هدف اليوم</span>
              <span className="text-slate-700 dark:text-slate-200">
                {Math.min(todayPoints, dailyGoalTarget)}/{dailyGoalTarget}
              </span>
            </div>
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
              <div
                className="h-full rounded-full bg-blue-600 transition-all duration-500"
                style={{ width: `${dailyPct}%` }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Word of the Day — Crafted Editorial Strip with Crisp Accent Border */}
      <div className="card-surface flex flex-col justify-between gap-4 rounded-2xl border-r-[3px] border-r-blue-600 p-5 md:flex-row md:items-center">
        <div className="flex flex-col gap-1.5">
          <div className="flex items-center gap-2">
            <span className="rounded-md bg-blue-50 px-2 py-0.5 text-[11px] font-bold text-blue-700 dark:bg-blue-500/15 dark:text-blue-400">
              كلمة اليوم
            </span>
            <span className="text-xs text-slate-400">·</span>
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
              {wotd.scenario.titleAr}
            </span>
          </div>

          <div className="mt-0.5 flex flex-wrap items-baseline gap-2.5">
            <span
              dir="ltr"
              className="text-xl font-extrabold tracking-tight text-slate-900 dark:text-slate-50"
            >
              {wotd.word.en}
            </span>
            <span className="rounded bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-500 dark:bg-slate-800 dark:text-slate-300">
              {wotd.word.ipa}
            </span>
            <span className="text-sm font-bold text-blue-600 dark:text-blue-400">
              {wotd.word.ar}
            </span>
          </div>

          <div className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs">
            <span dir="ltr" className="font-medium text-slate-700 dark:text-slate-300">
              {wotd.word.example}
            </span>
            <span className="text-slate-300 dark:text-slate-700">—</span>
            <span className="text-slate-500 dark:text-slate-400">
              {wotd.word.exampleAr}
            </span>
          </div>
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
            className="inline-flex items-center gap-1.5 rounded-xl bg-blue-50 px-3.5 py-2 text-xs font-bold text-blue-700 transition hover:bg-blue-600 hover:text-white dark:bg-blue-500/15 dark:text-blue-300 dark:hover:bg-blue-600 dark:hover:text-white cursor-pointer"
          >
            <Volume2 className="h-3.5 w-3.5" />
            <span>استمع للنطق</span>
          </button>
          <button
            type="button"
            onClick={() => onOpenScenario(wotd.scenario.id, "study")}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-bold text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800 cursor-pointer"
          >
            <span>افتح الموقف</span>
            <ArrowUpLeft className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="flex flex-col gap-3">
        <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative flex-1 sm:max-w-xs">
            <Search className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="ابحث عن موقف..."
              className="w-full rounded-xl border border-slate-200/90 bg-white py-2 pr-9 pl-3 text-xs font-medium shadow-2xs outline-none transition focus:border-blue-500 dark:border-slate-800 dark:bg-[#13161c] dark:focus:border-blue-500"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex rounded-xl border border-slate-200/90 bg-white p-0.5 shadow-2xs dark:border-slate-800 dark:bg-[#13161c]">
              {(["الكل", "مبتدئ", "متوسط", "متقدم"] as const).map((lvl) => (
                <button
                  key={lvl}
                  type="button"
                  onClick={() => setLevel(lvl)}
                  className={`rounded-lg px-2.5 py-1.5 text-xs font-semibold transition cursor-pointer ${
                    level === lvl
                      ? "bg-slate-900 text-white shadow-2xs dark:bg-slate-100 dark:text-slate-900"
                      : "text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100"
                  }`}
                >
                  {lvl}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={onOpenCustomModal}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-bold text-slate-700 shadow-2xs transition hover:border-blue-500 hover:text-blue-600 dark:border-slate-800 dark:bg-[#13161c] dark:text-slate-200 dark:hover:border-blue-500 cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>محادثة جديدة</span>
            </button>
          </div>
        </div>

        {/* Category Underline Tabs */}
        <div className="flex flex-nowrap gap-1 overflow-x-auto border-b border-slate-200/80 dark:border-slate-800">
          {CATEGORIES.map((cat) => {
            const active = category === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`shrink-0 border-b-2 px-3.5 py-2 text-xs font-bold transition cursor-pointer ${
                  active
                    ? "border-blue-600 text-blue-600 dark:border-blue-400 dark:text-blue-400"
                    : "border-transparent text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200"
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>
      </div>

      {/* Crafted Scenarios Grid */}
      {filtered.length === 0 ? (
        <div className="card-surface rounded-2xl py-14 text-center text-sm text-slate-500">
          لا توجد مواقف مطابقة للبحث.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((s) => {
            const prog = getProgress(s);
            return (
              <article
                key={s.id}
                className="card-surface card-interactive flex flex-col justify-between gap-4 rounded-2xl p-5"
              >
                <div className="flex flex-col gap-3.5">
                  <div className="flex items-center justify-between">
                    {/* Refined Color-Tinted Vector Icon Badge */}
                    <div
                      className="grid h-10 w-10 place-items-center rounded-xl border"
                      style={{
                        backgroundColor: `${s.color}12`,
                        borderColor: `${s.color}28`,
                        color: s.color,
                      }}
                    >
                      <ScenarioIcon id={s.id} className="h-5 w-5" />
                    </div>

                    {/* Crisp Level Pill with Status Dot */}
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200/80 bg-slate-50 px-2.5 py-1 text-[11px] font-semibold text-slate-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300">
                      <span className={`h-1.5 w-1.5 rounded-full ${levelDotColor(s.level)}`} />
                      <span>{s.level}</span>
                    </span>
                  </div>

                  <div>
                    <h3 className="text-base font-bold text-slate-900 dark:text-slate-50">
                      {s.titleAr}
                    </h3>
                    <div
                      dir="ltr"
                      className="mt-0.5 text-xs font-medium text-slate-400"
                    >
                      {s.titleEn}
                    </div>
                    <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                      {s.descriptionAr}
                    </p>
                  </div>
                </div>

                <div className="flex flex-col gap-3.5 pt-1">
                  {/* Subtle Progress Track */}
                  <div className="flex flex-col gap-1.5">
                    <div className="flex items-center justify-between text-[11px] font-medium text-slate-400">
                      <span>
                        {s.words.length} كلمة · {s.dialogue.length} رسالة
                      </span>
                      <span className="font-bold text-slate-600 dark:text-slate-300">
                        {prog.pct}%
                      </span>
                    </div>
                    <div className="h-1 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                      <div
                        className="h-full rounded-full transition-all duration-500"
                        style={{
                          width: `${prog.pct}%`,
                          backgroundColor: s.color,
                        }}
                      />
                    </div>
                  </div>

                  {/* Clean Action Pair */}
                  <div className="grid grid-cols-2 gap-2 border-t border-slate-100 pt-3.5 dark:border-slate-800/80">
                    <button
                      type="button"
                      onClick={() => onOpenScenario(s.id, "study")}
                      className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50/70 py-2 text-xs font-bold text-slate-700 transition hover:border-slate-300 hover:bg-slate-100 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800 cursor-pointer"
                    >
                      <BookOpen className="h-3.5 w-3.5" />
                      <span>الكلمات</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onOpenScenario(s.id, "chat")}
                      className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-blue-600 py-2 text-xs font-bold text-white shadow-xs shadow-blue-600/20 transition hover:bg-blue-700 cursor-pointer"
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
