"use client";

import React, { useMemo, useState } from "react";
import {
  ArrowLeft,
  BookOpen,
  Flame,
  MessagesSquare,
  Plus,
  Search,
  Sparkles,
  Trophy,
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

  const levelBadge = (lvl: string) => {
    if (lvl === "مبتدئ")
      return "bg-emerald-500/10 text-emerald-700 ring-emerald-500/20 dark:text-emerald-400";
    if (lvl === "متوسط")
      return "bg-amber-500/10 text-amber-700 ring-amber-500/20 dark:text-amber-400";
    return "bg-violet-500/10 text-violet-700 ring-violet-500/20 dark:text-violet-400";
  };

  const dailyPct = Math.min(100, Math.round((todayPoints / dailyGoalTarget) * 100));

  return (
    <div className="flex flex-col gap-6">
      {/* Top Spotlight Grid: Rank & Daily Goal + Word of the Day */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        {/* Fluency Rank & Streak Card */}
        <div className="pro-card relative overflow-hidden rounded-3xl p-5 sm:p-6 lg:col-span-7">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-20 -left-16 h-52 w-52 rounded-full bg-emerald-500/15 blur-3xl dark:bg-emerald-500/20"
          />
          <div className="relative flex h-full flex-col justify-between gap-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <div className="mb-1.5 inline-flex items-center gap-1.5 rounded-full bg-emerald-500/10 px-3 py-1 text-[11px] font-extrabold text-emerald-700 dark:text-emerald-400">
                  <span>{rank.badge}</span>
                  <span>المستوى: {rank.title}</span>
                </div>
                <h2 className="text-xl font-extrabold tracking-tight text-zinc-900 dark:text-white sm:text-2xl">
                  جاهز تتكلم إنجليزي النهارده؟
                </h2>
                <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400 sm:text-sm">
                  اختار أي موقف يومي واتدرب على الكلمات والجمل، وبعدها طبّق في الشات بصوتك.
                </p>
              </div>

              <div className="flex items-center gap-2">
                <div className="flex items-center gap-1.5 rounded-2xl border border-amber-500/25 bg-amber-500/10 px-3 py-2 text-xs font-extrabold text-amber-700 dark:text-amber-400">
                  <Flame className="h-4 w-4 fill-current" />
                  <span>{streakCount} يوم</span>
                </div>
                <div className="flex items-center gap-1.5 rounded-2xl border border-emerald-500/25 bg-emerald-500/10 px-3 py-2 text-xs font-extrabold text-emerald-700 dark:text-emerald-400">
                  <Zap className="h-4 w-4 fill-current" />
                  <span>{xp} XP</span>
                </div>
              </div>
            </div>

            {/* Dual Progress Bars */}
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="rounded-2xl border border-zinc-200/80 bg-zinc-50/80 p-3.5 dark:border-zinc-800 dark:bg-zinc-900/70">
                <div className="mb-2 flex items-center justify-between text-xs font-bold">
                  <span className="flex items-center gap-1.5 text-zinc-700 dark:text-zinc-200">
                    <Trophy className="h-3.5 w-3.5 text-amber-500" />
                    <span>هدف اليوم</span>
                  </span>
                  <span className="text-emerald-600 dark:text-emerald-400">
                    {Math.min(todayPoints, dailyGoalTarget)}/{dailyGoalTarget}
                  </span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-zinc-200 dark:bg-zinc-800">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-teal-400 transition-all duration-500"
                    style={{ width: `${dailyPct}%` }}
                  />
                </div>
              </div>

              <div className="rounded-2xl border border-zinc-200/80 bg-zinc-50/80 p-3.5 dark:border-zinc-800 dark:bg-zinc-900/70">
                <div className="mb-2 flex items-center justify-between text-xs font-bold">
                  <span className="flex items-center gap-1.5 text-zinc-700 dark:text-zinc-200">
                    <Sparkles className="h-3.5 w-3.5 text-emerald-500" />
                    <span>الترقية القادمة</span>
                  </span>
                  <span className="text-zinc-500 dark:text-zinc-400">
                    {xp}/{rank.nextXp} XP
                  </span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-zinc-200 dark:bg-zinc-800">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-amber-500 to-emerald-500 transition-all duration-500"
                    style={{ width: `${rank.pct}%` }}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Word of the Day Spotlight */}
        <div className="pro-card relative overflow-hidden rounded-3xl p-5 sm:p-6 lg:col-span-5">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-16 -right-16 h-48 w-48 rounded-full bg-amber-500/10 blur-3xl dark:bg-amber-500/15"
          />
          <div className="relative flex h-full flex-col justify-between gap-3.5">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-500/10 px-3 py-1 text-[11px] font-extrabold text-amber-700 dark:text-amber-400">
                <Sparkles className="h-3.5 w-3.5" />
                <span>كلمة اليوم</span>
              </span>
              <button
                type="button"
                onClick={() =>
                  speakText(`${wotd.word.en}. ${wotd.word.example}`, {
                    rate: speechRate,
                    accent,
                  })
                }
                className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3 py-1.5 text-xs font-bold text-white shadow-xs transition hover:bg-emerald-500 cursor-pointer"
              >
                <Volume2 className="h-3.5 w-3.5" />
                <span>استمع</span>
              </button>
            </div>

            <div>
              <div className="flex flex-wrap items-baseline gap-2.5">
                <h3
                  dir="ltr"
                  className="text-2xl font-extrabold tracking-tight text-zinc-900 dark:text-white"
                >
                  {wotd.word.en}
                </h3>
                <span className="rounded-md bg-zinc-100 px-2 py-0.5 text-xs font-bold text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300">
                  {wotd.word.ipa}
                </span>
              </div>
              <p className="mt-1 text-base font-bold text-emerald-600 dark:text-emerald-400">
                {wotd.word.ar}
              </p>
            </div>

            <div className="rounded-2xl border border-zinc-200/80 bg-zinc-50/90 p-3 dark:border-zinc-800 dark:bg-zinc-900/70">
              <p dir="ltr" className="text-xs font-semibold text-zinc-800 dark:text-zinc-200">
                {wotd.word.example}
              </p>
              <p className="mt-1 text-[11px] text-zinc-500 dark:text-zinc-400">
                {wotd.word.exampleAr}
              </p>
            </div>

            <button
              type="button"
              onClick={() => onOpenScenario(wotd.scenario.id, "study")}
              className="inline-flex items-center justify-between rounded-xl border border-zinc-200/80 bg-white px-3.5 py-2 text-xs font-bold text-zinc-700 transition hover:border-emerald-500 hover:text-emerald-600 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-200 cursor-pointer"
            >
              <span>
                من موقف: {wotd.scenario.icon} {wotd.scenario.titleAr}
              </span>
              <ArrowLeft className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Filters & Search Bar */}
      <div className="flex flex-col gap-3">
        <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative flex-1 sm:max-w-sm">
            <Search className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="ابحث عن موقف يومي..."
              className="w-full rounded-2xl border border-zinc-200 bg-white py-2.5 pr-10 pl-4 text-xs font-semibold outline-none transition focus:border-emerald-500 dark:border-zinc-800 dark:bg-[#121216]"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex rounded-xl border border-zinc-200 bg-white p-1 dark:border-zinc-800 dark:bg-[#121216]">
              {(["الكل", "مبتدئ", "متوسط", "متقدم"] as const).map((lvl) => (
                <button
                  key={lvl}
                  type="button"
                  onClick={() => setLevel(lvl)}
                  className={`rounded-lg px-3 py-1 text-xs font-bold transition cursor-pointer ${
                    level === lvl
                      ? "bg-emerald-600 text-white"
                      : "text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-white"
                  }`}
                >
                  {lvl}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={onOpenCustomModal}
              className="inline-flex items-center gap-1.5 rounded-xl bg-zinc-900 px-3.5 py-2 text-xs font-bold text-white transition hover:bg-zinc-800 dark:bg-white dark:text-zinc-900 dark:hover:bg-zinc-200 cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>أضف محادثة</span>
            </button>
          </div>
        </div>

        {/* Category Pills */}
        <div className="flex flex-nowrap gap-2 overflow-x-auto pb-1 sm:flex-wrap sm:overflow-visible sm:pb-0">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`shrink-0 rounded-full border px-3.5 py-1.5 text-xs font-bold transition cursor-pointer ${
                category === cat
                  ? "border-emerald-600 bg-emerald-600 text-white shadow-xs"
                  : "border-zinc-200 bg-white text-zinc-600 hover:border-emerald-400 dark:border-zinc-800 dark:bg-[#121216] dark:text-zinc-300"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Scenarios Visual Grid */}
      {filtered.length === 0 ? (
        <div className="pro-card rounded-3xl p-10 text-center text-sm text-zinc-500">
          لا توجد مواقف مطابقة للبحث الحالي.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {filtered.map((s) => {
            const prog = getProgress(s);
            return (
              <article
                key={s.id}
                className="pro-card group relative flex flex-col justify-between gap-4 overflow-hidden rounded-3xl p-5 transition-all hover:-translate-y-0.5 hover:border-emerald-500/40"
              >
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -top-12 -left-12 h-28 w-28 rounded-full opacity-12 blur-2xl transition-opacity group-hover:opacity-25"
                  style={{ backgroundColor: s.color }}
                />

                <div className="relative flex flex-col gap-3">
                  <div className="flex items-start justify-between gap-3">
                    <div
                      className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl border text-2xl"
                      style={{
                        backgroundColor: `${s.color}16`,
                        borderColor: `${s.color}35`,
                      }}
                    >
                      {s.icon}
                    </div>
                    <span
                      className={`rounded-lg px-2.5 py-1 text-[11px] font-bold ring-1 ring-inset ${levelBadge(
                        s.level
                      )}`}
                    >
                      {s.level}
                    </span>
                  </div>

                  <div>
                    <h3 className="text-base font-extrabold text-zinc-900 dark:text-white">
                      {s.titleAr}
                    </h3>
                    <p
                      dir="ltr"
                      className="text-xs font-bold text-zinc-400"
                    >
                      {s.titleEn}
                    </p>
                    <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-zinc-500 dark:text-zinc-400">
                      {s.descriptionAr}
                    </p>
                  </div>
                </div>

                <div className="relative flex flex-col gap-3">
                  {/* Mini Progress */}
                  <div>
                    <div className="mb-1 flex items-center justify-between text-[11px] font-bold text-zinc-500 dark:text-zinc-400">
                      <span>
                        {s.words.length} كلمة • {s.dialogue.length} رسالة
                      </span>
                      <span className="text-emerald-600 dark:text-emerald-400">
                        {prog.pct}%
                      </span>
                    </div>
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-zinc-100 dark:bg-zinc-800">
                      <div
                        className="h-full rounded-full transition-all duration-500"
                        style={{
                          width: `${prog.pct}%`,
                          backgroundColor: s.color,
                        }}
                      />
                    </div>
                  </div>

                  {/* Direct Entry Actions */}
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => onOpenScenario(s.id, "study")}
                      className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-zinc-200 bg-zinc-50 py-2 text-xs font-bold text-zinc-700 transition hover:border-emerald-500 hover:bg-emerald-50 hover:text-emerald-700 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:border-emerald-500/50 cursor-pointer"
                    >
                      <BookOpen className="h-3.5 w-3.5" />
                      <span>الكلمات والجمل</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onOpenScenario(s.id, "chat")}
                      className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-emerald-600 py-2 text-xs font-bold text-white transition hover:bg-emerald-500 cursor-pointer"
                    >
                      <MessagesSquare className="h-3.5 w-3.5" />
                      <span>افتح الشات</span>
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
