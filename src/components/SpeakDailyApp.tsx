"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  BookOpen,
  CheckCircle2,
  Eye,
  EyeOff,
  Flame,
  Gauge,
  Menu,
  MessageSquareText,
  MessagesSquare,
  Moon,
  Plus,
  Search,
  Sparkles,
  Sun,
  Trophy,
  Volume2,
  X,
} from "lucide-react";
import { SCENARIOS, Scenario } from "@/data/scenarios";
import { AccentType, stopSpeech } from "@/lib/speech";
import { StudySection } from "./StudySection";
import { ChatRoleplaySection } from "./ChatRoleplaySection";
import { CustomScenarioModal } from "./CustomScenarioModal";

const STORAGE_KEY = "speakdaily_next_v2";
const DAILY_GOAL_TARGET = 5;

interface SavedPrefs {
  showTranslation?: boolean;
  speechRate?: number;
  accent?: AccentType;
  theme?: "light" | "dark";
  learnedItems?: string[];
  favoriteItems?: string[];
  customScenarios?: Scenario[];
  streakCount?: number;
  lastActiveDate?: string;
  todayPoints?: number;
}

type LevelFilter = "الكل" | "مبتدئ" | "متوسط" | "متقدم";

function getTodayStr(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(
    d.getDate()
  ).padStart(2, "0")}`;
}

export function SpeakDailyApp() {
  const [customScenarios, setCustomScenarios] = useState<Scenario[]>([]);
  const [topicId, setTopicId] = useState<string>(SCENARIOS[0].id);
  const [section, setSection] = useState<"study" | "chat">("study");
  const [showTranslation, setShowTranslation] = useState(true);
  const [speechRate, setSpeechRate] = useState(0.95);
  const [accent, setAccent] = useState<AccentType>("en-US");
  const [theme, setTheme] = useState<"light" | "dark">("dark");
  const [searchQuery, setSearchQuery] = useState("");
  const [levelFilter, setLevelFilter] = useState<LevelFilter>("الكل");
  const [learnedItems, setLearnedItems] = useState<Set<string>>(new Set());
  const [favoriteItems, setFavoriteItems] = useState<Set<string>>(new Set());
  const [streakCount, setStreakCount] = useState(1);
  const [lastActiveDate, setLastActiveDate] = useState("");
  const [todayPoints, setTodayPoints] = useState(0);
  const [toast, setToast] = useState<string | null>(null);
  const [hydrated, setHydrated] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [customModalOpen, setCustomModalOpen] = useState(false);

  const allScenarios = useMemo(
    () => [...customScenarios, ...SCENARIOS],
    [customScenarios]
  );

  useEffect(() => {
    const today = getTodayStr();
    try {
      const raw = localStorage.getItem(STORAGE_KEY) || localStorage.getItem("speakdaily_next_v1");
      if (raw) {
        const parsed: SavedPrefs = JSON.parse(raw);
        if (typeof parsed.showTranslation === "boolean")
          setShowTranslation(parsed.showTranslation);
        if (typeof parsed.speechRate === "number")
          setSpeechRate(parsed.speechRate);
        if (parsed.accent === "en-US" || parsed.accent === "en-GB")
          setAccent(parsed.accent);
        if (parsed.theme === "dark" || parsed.theme === "light")
          setTheme(parsed.theme);
        if (Array.isArray(parsed.learnedItems))
          setLearnedItems(new Set(parsed.learnedItems));
        if (Array.isArray(parsed.favoriteItems))
          setFavoriteItems(new Set(parsed.favoriteItems));
        if (Array.isArray(parsed.customScenarios))
          setCustomScenarios(parsed.customScenarios);

        const savedDate = parsed.lastActiveDate || "";
        if (savedDate === today) {
          setStreakCount(parsed.streakCount || 1);
          setTodayPoints(parsed.todayPoints || 0);
        } else {
          // Check if yesterday
          const yesterday = new Date();
          yesterday.setDate(yesterday.getDate() - 1);
          const yStr = `${yesterday.getFullYear()}-${String(
            yesterday.getMonth() + 1
          ).padStart(2, "0")}-${String(yesterday.getDate()).padStart(2, "0")}`;
          setStreakCount(savedDate === yStr ? (parsed.streakCount || 1) + 1 : 1);
          setTodayPoints(0);
        }
        setLastActiveDate(today);
      } else {
        setLastActiveDate(today);
      }

      // If URL has ?room=, open chat tab automatically
      const params = new URLSearchParams(window.location.search);
      if (params.get("room")) {
        setSection("chat");
      }
    } catch {
      setLastActiveDate(today);
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    document.documentElement.classList.toggle("dark", theme === "dark");
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          showTranslation,
          speechRate,
          accent,
          theme,
          learnedItems: Array.from(learnedItems),
          favoriteItems: Array.from(favoriteItems),
          customScenarios,
          streakCount,
          lastActiveDate: lastActiveDate || getTodayStr(),
          todayPoints,
        })
      );
    } catch {
      // ignore storage errors
    }
  }, [
    hydrated,
    showTranslation,
    speechRate,
    accent,
    theme,
    learnedItems,
    favoriteItems,
    customScenarios,
    streakCount,
    lastActiveDate,
    todayPoints,
  ]);

  useEffect(() => {
    document.body.style.overflow = mobileMenuOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileMenuOpen]);

  const showToast = (msg: string) => setToast(msg);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 2600);
    return () => clearTimeout(t);
  }, [toast]);

  const recordActivity = (points = 1) => {
    setTodayPoints((prev) => {
      const next = prev + points;
      if (prev < DAILY_GOAL_TARGET && next >= DAILY_GOAL_TARGET) {
        showToast("🔥 مبروك! حققت هدفك اليومي بالكامل!");
      }
      return next;
    });
  };

  const topic = useMemo(
    () => allScenarios.find((s) => s.id === topicId) || allScenarios[0],
    [topicId, allScenarios]
  );

  const filteredScenarios = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return allScenarios.filter((t) => {
      if (levelFilter !== "الكل" && t.level !== levelFilter) return false;
      if (!q) return true;
      const inMeta =
        t.titleAr.toLowerCase().includes(q) ||
        t.titleEn.toLowerCase().includes(q) ||
        t.descriptionAr.toLowerCase().includes(q);
      const inWords = t.words.some(
        (w) =>
          w.en.toLowerCase().includes(q) || w.ar.toLowerCase().includes(q)
      );
      const inSentences = t.sentences.some(
        (s) =>
          s.en.toLowerCase().includes(q) || s.ar.toLowerCase().includes(q)
      );
      return inMeta || inWords || inSentences;
    });
  }, [searchQuery, levelFilter, allScenarios]);

  const getTopicProgress = (t: Scenario) => {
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

  const overallStats = useMemo(() => {
    let total = 0;
    let done = 0;
    allScenarios.forEach((t) => {
      const p = getTopicProgress(t);
      total += p.total;
      done += p.done;
    });
    return {
      done,
      total,
      pct: total ? Math.round((done / total) * 100) : 0,
    };
  }, [learnedItems, allScenarios]);

  const topicProg = getTopicProgress(topic);
  const dailyGoalPct = Math.min(
    100,
    Math.round((todayPoints / DAILY_GOAL_TARGET) * 100)
  );

  const handleToggleLearned = (key: string) => {
    setLearnedItems((prev) => {
      const next = new Set(prev);
      if (next.has(key)) {
        next.delete(key);
      } else {
        next.add(key);
        recordActivity(1);
        showToast("أحسنت! تم حفظها في تقدمك");
      }
      return next;
    });
  };

  const handleToggleFavorite = (key: string) => {
    setFavoriteItems((prev) => {
      const next = new Set(prev);
      if (next.has(key)) {
        next.delete(key);
        showToast("تمت الإزالة من المفضلة");
      } else {
        next.add(key);
        showToast("تمت الإضافة للمفضلة ⭐");
      }
      return next;
    });
  };

  const handleAddCustomScenario = (newScenario: Scenario) => {
    setCustomScenarios((prev) => [newScenario, ...prev]);
    setTopicId(newScenario.id);
    setSection("chat");
    showToast(`تمت إضافة محادثة "${newScenario.titleAr}" بنجاح ✨`);
  };

  const handleSelectTopic = (id: string) => {
    stopSpeech();
    setTopicId(id);
    setMobileMenuOpen(false);
  };

  const handleNextTopic = () => {
    stopSpeech();
    const idx = allScenarios.findIndex((s) => s.id === topicId);
    const next = allScenarios[(idx + 1) % allScenarios.length];
    setTopicId(next.id);
    showToast(`انتقلت إلى: ${next.titleAr}`);
  };

  const levelBadgeColor = (level: string) => {
    if (level === "مبتدئ")
      return "bg-emerald-500/10 text-emerald-600 ring-emerald-500/20 dark:text-emerald-400";
    if (level === "متوسط")
      return "bg-amber-500/10 text-amber-600 ring-amber-500/20 dark:text-amber-400";
    return "bg-violet-500/10 text-violet-600 ring-violet-500/20 dark:text-violet-400";
  };

  const renderSidebarContent = () => (
    <>
      {/* Streak + Daily Goal Card */}
      <div className="rounded-xl border border-slate-200/80 bg-slate-50/80 p-3 dark:border-slate-800 dark:bg-slate-900/70">
        <div className="mb-2 flex items-center justify-between">
          <div className="inline-flex items-center gap-1.5 rounded-lg bg-amber-500/15 px-2 py-0.5 text-[11px] font-extrabold text-amber-600 dark:text-amber-400">
            <Flame className="h-3.5 w-3.5 fill-current" />
            <span>{streakCount} يوم متتالي</span>
          </div>
          <div className="flex items-center gap-1 text-[11px] font-bold text-slate-600 dark:text-slate-300">
            <Trophy className="h-3.5 w-3.5 text-indigo-500" />
            <span>
              هدف اليوم: {Math.min(todayPoints, DAILY_GOAL_TARGET)}/{DAILY_GOAL_TARGET}
            </span>
          </div>
        </div>
        <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
          <div
            className="h-full rounded-full bg-gradient-to-r from-amber-500 via-indigo-500 to-emerald-500 transition-all duration-500"
            style={{ width: `${dailyGoalPct}%` }}
          />
        </div>
        <div className="mt-2 flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
          <span>التقدم الكلي: {overallStats.pct}%</span>
          <span>
            {overallStats.done} / {overallStats.total}
          </span>
        </div>
      </div>

      {/* Add Custom Conversation CTA */}
      <button
        type="button"
        onClick={() => {
          setMobileMenuOpen(false);
          setCustomModalOpen(true);
        }}
        className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-dashed border-indigo-400/70 bg-indigo-500/5 py-2 text-xs font-extrabold text-indigo-600 transition hover:bg-indigo-500/15 dark:text-indigo-300 cursor-pointer"
      >
        <Plus className="h-4 w-4" />
        <span>أضف محادثة خاصة بك</span>
      </button>

      {/* Search */}
      <div className="relative flex items-center">
        <Search className="pointer-events-none absolute right-3 h-4 w-4 text-slate-400" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="ابحث عن موقف أو كلمة..."
          className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 pr-9 pl-3 text-xs font-medium outline-none transition focus:border-indigo-500 focus:bg-white dark:border-slate-800 dark:bg-slate-900 dark:focus:border-indigo-500"
        />
      </div>

      {/* Level Filter Pills */}
      <div className="grid grid-cols-4 gap-1.5">
        {(["الكل", "مبتدئ", "متوسط", "متقدم"] as LevelFilter[]).map((lvl) => (
          <button
            key={lvl}
            type="button"
            onClick={() => setLevelFilter(lvl)}
            className={`rounded-lg py-1.5 text-[11px] font-bold transition cursor-pointer ${
              levelFilter === lvl
                ? "bg-indigo-600 text-white"
                : "bg-slate-100 text-slate-600 hover:bg-slate-200/70 dark:bg-slate-800/80 dark:text-slate-400 dark:hover:bg-slate-800"
            }`}
          >
            {lvl}
          </button>
        ))}
      </div>

      {/* Scenarios List */}
      <div className="flex flex-1 flex-col gap-1.5 overflow-y-auto pl-0.5">
        {filteredScenarios.length === 0 ? (
          <div className="py-6 text-center text-xs text-slate-500">
            لا توجد مواقف مطابقة للبحث.
          </div>
        ) : (
          filteredScenarios.map((t) => {
            const prog = getTopicProgress(t);
            const active = t.id === topic.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => handleSelectTopic(t.id)}
                className={`group flex w-full items-center gap-3 rounded-xl border p-2.5 text-right transition-all cursor-pointer ${
                  active
                    ? "border-indigo-500/60 bg-indigo-50/80 shadow-xs dark:border-indigo-500/50 dark:bg-indigo-500/15"
                    : "border-transparent bg-transparent hover:bg-slate-50 dark:hover:bg-slate-800/50"
                }`}
              >
                <div
                  className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl text-lg transition ${
                    active
                      ? "bg-white shadow-xs ring-1 ring-indigo-500/20 dark:bg-slate-900"
                      : "bg-slate-100 dark:bg-slate-800/90"
                  }`}
                >
                  {t.icon}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-1">
                    <span
                      className={`truncate text-xs font-bold ${
                        active
                          ? "text-indigo-700 dark:text-indigo-300"
                          : "text-slate-800 dark:text-slate-200"
                      }`}
                    >
                      {t.titleAr}
                    </span>
                  </div>
                  <div className="mt-0.5 flex items-center justify-between gap-2 text-[11px] text-slate-500 dark:text-slate-400">
                    <span dir="ltr" className="truncate">
                      {t.titleEn}
                    </span>
                    <span className="shrink-0 font-bold text-slate-400">
                      {prog.pct}%
                    </span>
                  </div>
                  <div className="mt-1.5 h-1 w-full overflow-hidden rounded-full bg-slate-200/80 dark:bg-slate-800">
                    <div
                      className="h-full rounded-full bg-indigo-500 transition-all"
                      style={{ width: `${prog.pct}%` }}
                    />
                  </div>
                </div>
              </button>
            );
          })
        )}
      </div>
    </>
  );

  return (
    <div className="page-ambient min-h-screen bg-[#f6f8fc] text-slate-900 dark:bg-[#050811] dark:text-slate-100">
      {/* Pro Responsive Sticky Topbar */}
      <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/85 backdrop-blur-xl dark:border-slate-800/80 dark:bg-[#0b1020]/90">
        <div className="mx-auto flex max-w-[1440px] flex-col gap-2.5 px-3 py-2.5 sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:py-3">
          {/* Row 1 on Mobile */}
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => setMobileMenuOpen(true)}
                aria-label="فتح قائمة المواقف"
                className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-2.5 text-xs font-bold text-slate-700 transition hover:border-indigo-400 hover:text-indigo-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200 lg:hidden cursor-pointer"
              >
                <Menu className="h-4 w-4" />
              </button>

              <div className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-indigo-600 via-indigo-500 to-cyan-500 text-white shadow-md shadow-indigo-500/25 sm:h-10 sm:w-10">
                <MessageSquareText className="h-4 w-4 sm:h-5 sm:w-5" />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <h1 className="text-sm font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-base">
                    SpeakDaily
                  </h1>
                  <span className="rounded-md bg-indigo-500/10 px-1.5 py-0.5 text-[10px] font-bold text-indigo-600 ring-1 ring-inset ring-indigo-500/20 dark:text-indigo-300">
                    PRO
                  </span>
                </div>
                <p className="hidden text-[11px] font-medium text-slate-500 dark:text-slate-400 sm:block">
                  منصة المحادثات اليومية بالإنجليزية
                </p>
              </div>
            </div>

            {/* Mobile Utility Controls */}
            <div className="flex items-center gap-1.5 lg:hidden">
              <button
                type="button"
                onClick={() => {
                  const next: AccentType = accent === "en-US" ? "en-GB" : "en-US";
                  setAccent(next);
                  showToast(next === "en-US" ? "اللكنة الأمريكية 🇺🇸" : "اللكنة البريطانية 🇬🇧");
                }}
                title="تبديل اللكنة (أمريكي / بريطاني)"
                className="grid h-9 place-items-center rounded-xl border border-slate-200 bg-white px-2 text-xs font-bold dark:border-slate-800 dark:bg-slate-900 cursor-pointer"
              >
                {accent === "en-US" ? "🇺🇸" : "🇬🇧"}
              </button>

              <button
                type="button"
                onClick={() => setShowTranslation((v) => !v)}
                aria-label="إظهار أو إخفاء الترجمة"
                className={`grid h-9 w-9 place-items-center rounded-xl border transition cursor-pointer ${
                  showTranslation
                    ? "border-indigo-500/30 bg-indigo-500/10 text-indigo-600 dark:text-indigo-300"
                    : "border-slate-200 bg-white text-slate-500 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400"
                }`}
              >
                {showTranslation ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}
              </button>

              <button
                type="button"
                onClick={() => setTheme((t) => (t === "dark" ? "light" : "dark"))}
                aria-label="تغيير المظهر"
                className="grid h-9 w-9 place-items-center rounded-xl border border-slate-200 bg-white text-slate-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 cursor-pointer"
              >
                {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
              </button>
            </div>
          </div>

          {/* Segmented Main Navigation */}
          <nav
            role="tablist"
            aria-label="أقسام المنصة"
            className="grid w-full grid-cols-2 gap-1 rounded-xl border border-slate-200/90 bg-slate-100/80 p-1 dark:border-slate-800 dark:bg-slate-900/90 lg:flex lg:w-auto"
          >
            <button
              type="button"
              role="tab"
              aria-selected={section === "study"}
              onClick={() => {
                stopSpeech();
                setSection("study");
              }}
              className={`inline-flex items-center justify-center gap-2 rounded-lg px-3 py-2 text-xs font-bold transition-all cursor-pointer sm:px-4 sm:text-sm ${
                section === "study"
                  ? "bg-white text-indigo-600 shadow-xs ring-1 ring-slate-200/60 dark:bg-indigo-600 dark:text-white dark:ring-indigo-500"
                  : "text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
              }`}
            >
              <BookOpen className="h-4 w-4" />
              <span>الكلمات والجمل</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={section === "chat"}
              onClick={() => {
                stopSpeech();
                setSection("chat");
              }}
              className={`inline-flex items-center justify-center gap-2 rounded-lg px-3 py-2 text-xs font-bold transition-all cursor-pointer sm:px-4 sm:text-sm ${
                section === "chat"
                  ? "bg-white text-indigo-600 shadow-xs ring-1 ring-slate-200/60 dark:bg-indigo-600 dark:text-white dark:ring-indigo-500"
                  : "text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
              }`}
            >
              <MessagesSquare className="h-4 w-4" />
              <span>محادثات الشات</span>
            </button>
          </nav>

          {/* Desktop Utility Controls */}
          <div className="hidden items-center gap-2 lg:flex">
            {/* US / UK Accent Switcher */}
            <button
              type="button"
              onClick={() => {
                const next: AccentType = accent === "en-US" ? "en-GB" : "en-US";
                setAccent(next);
                showToast(
                  next === "en-US" ? "تم التبديل للكنة الأمريكية 🇺🇸" : "تم التبديل للكنة البريطانية 🇬🇧"
                );
              }}
              title="تبديل اللكنة (أمريكي / بريطاني)"
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-slate-700 transition hover:border-indigo-400 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200 cursor-pointer"
            >
              <span>{accent === "en-US" ? "🇺🇸 US" : "🇬🇧 UK"}</span>
            </button>

            <button
              type="button"
              onClick={() => setShowTranslation((v) => !v)}
              className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-bold transition cursor-pointer ${
                showTranslation
                  ? "border-indigo-500/30 bg-indigo-500/10 text-indigo-600 dark:text-indigo-300"
                  : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400"
              }`}
            >
              {showTranslation ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
              <span>{showTranslation ? "الترجمة ظاهرة" : "الترجمة مخفية"}</span>
            </button>

            <div className="flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-xs dark:border-slate-800 dark:bg-slate-900">
              <Gauge className="h-3.5 w-3.5 text-indigo-500" />
              <select
                value={speechRate}
                onChange={(e) => {
                  const val = parseFloat(e.target.value);
                  setSpeechRate(val);
                  showToast(`سرعة النطق: ${val}x`);
                }}
                aria-label="سرعة النطق"
                className="bg-transparent font-bold text-slate-700 outline-none dark:text-slate-200 cursor-pointer"
              >
                <option value={0.75} className="bg-white text-slate-900 dark:bg-slate-900 dark:text-white">
                  0.75x بطيء
                </option>
                <option value={0.95} className="bg-white text-slate-900 dark:bg-slate-900 dark:text-white">
                  1.0x عادي
                </option>
                <option value={1.15} className="bg-white text-slate-900 dark:bg-slate-900 dark:text-white">
                  1.2x سريع
                </option>
              </select>
            </div>

            <button
              type="button"
              onClick={() => setTheme((t) => (t === "dark" ? "light" : "dark"))}
              aria-label="تغيير المظهر"
              className="grid h-9 w-9 place-items-center rounded-xl border border-slate-200 bg-white text-slate-600 transition hover:border-indigo-400 hover:text-indigo-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:text-amber-300 cursor-pointer"
            >
              {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Slide-Over Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            onClick={() => setMobileMenuOpen(false)}
            className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs"
          />
          <aside className="relative z-10 flex h-full w-[85%] max-w-[330px] flex-col gap-3.5 border-l border-slate-200 bg-white p-4 shadow-2xl dark:border-slate-800 dark:bg-[#0d1324]">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3 dark:border-slate-800">
              <div className="flex items-center gap-2">
                <MessageSquareText className="h-4 w-4 text-indigo-500" />
                <h2 className="text-sm font-extrabold">
                  المواقف اليومية ({allScenarios.length})
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                aria-label="إغلاق القائمة"
                className="grid h-8 w-8 place-items-center rounded-lg bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            {renderSidebarContent()}
          </aside>
        </div>
      )}

      {/* Main Layout */}
      <div className="mx-auto grid max-w-[1440px] grid-cols-1 items-start gap-5 px-3 py-4 sm:px-6 sm:py-6 lg:grid-cols-[310px_1fr] lg:gap-6">
        {/* Desktop Sticky Sidebar */}
        <aside className="pro-card hidden flex-col gap-3.5 rounded-2xl p-4 lg:sticky lg:top-20 lg:flex lg:max-h-[calc(100vh-100px)]">
          {renderSidebarContent()}
        </aside>

        {/* Main Workspace */}
        <main className="flex min-w-0 flex-col gap-4 sm:gap-5">
          {/* Mobile Quick Topic Strip */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 lg:hidden">
            {allScenarios.map((t) => {
              const active = t.id === topic.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => handleSelectTopic(t.id)}
                  className={`inline-flex shrink-0 items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-bold transition cursor-pointer ${
                    active
                      ? "border-indigo-600 bg-indigo-600 text-white shadow-xs"
                      : "border-slate-200 bg-white text-slate-700 dark:border-slate-800 dark:bg-[#0d1324] dark:text-slate-300"
                  }`}
                >
                  <span>{t.icon}</span>
                  <span>{t.titleAr}</span>
                </button>
              );
            })}
          </div>

          {/* Pro Hero Banner */}
          <section className="pro-card relative overflow-hidden rounded-2xl p-4 sm:p-6">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-20 -left-20 h-56 w-56 rounded-full opacity-15 blur-3xl dark:opacity-25"
              style={{ backgroundColor: topic.color }}
            />

            <div className="relative flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
              <div className="flex items-start gap-3.5 sm:items-center sm:gap-4">
                <div
                  className="grid h-13 w-13 shrink-0 place-items-center rounded-2xl border text-2xl shadow-md sm:h-16 sm:w-16 sm:text-3xl"
                  style={{
                    backgroundColor: `${topic.color}18`,
                    borderColor: `${topic.color}40`,
                  }}
                >
                  {topic.icon}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="mb-1 flex flex-wrap items-center gap-2">
                    <span
                      className={`inline-flex items-center rounded-md px-2 py-0.5 text-[11px] font-bold ring-1 ring-inset ${levelBadgeColor(
                        topic.level
                      )}`}
                    >
                      {topic.level}
                    </span>
                    <span
                      dir="ltr"
                      className="text-xs font-bold tracking-wide text-slate-500 dark:text-slate-400"
                    >
                      {topic.titleEn}
                    </span>
                  </div>
                  <h2 className="text-lg font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-2xl">
                    {topic.titleAr}
                  </h2>
                  <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400 sm:text-sm">
                    {topic.descriptionAr}
                  </p>
                </div>
              </div>

              <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between xl:justify-end">
                <div className="flex items-center gap-3">
                  <div className="relative grid h-12 w-12 shrink-0 place-items-center">
                    <svg className="h-12 w-12 -rotate-90" viewBox="0 0 44 44">
                      <circle
                        cx="22"
                        cy="22"
                        r="18"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="4"
                        className="text-slate-200 dark:text-slate-800"
                      />
                      <circle
                        cx="22"
                        cy="22"
                        r="18"
                        fill="none"
                        stroke={topic.color}
                        strokeWidth="4"
                        strokeLinecap="round"
                        strokeDasharray={113.1}
                        strokeDashoffset={113.1 - (113.1 * topicProg.pct) / 100}
                        className="transition-all duration-500"
                      />
                    </svg>
                    <span className="absolute text-[10px] font-extrabold text-slate-700 dark:text-slate-200">
                      {topicProg.pct}%
                    </span>
                  </div>

                  <div className="grid grid-cols-3 gap-1.5 text-[11px] font-semibold sm:flex sm:gap-2 sm:text-xs">
                    <div className="flex items-center justify-center gap-1 rounded-xl border border-slate-200/80 bg-slate-50/90 px-2.5 py-1.5 text-slate-600 dark:border-slate-800 dark:bg-slate-900/80 dark:text-slate-300">
                      <BookOpen className="h-3.5 w-3.5 text-indigo-500" />
                      <span>{topic.words.length}</span>
                    </div>
                    <div className="flex items-center justify-center gap-1 rounded-xl border border-slate-200/80 bg-slate-50/90 px-2.5 py-1.5 text-slate-600 dark:border-slate-800 dark:bg-slate-900/80 dark:text-slate-300">
                      <Volume2 className="h-3.5 w-3.5 text-cyan-500" />
                      <span>{topic.sentences.length}</span>
                    </div>
                    <div className="flex items-center justify-center gap-1 rounded-xl border border-slate-200/80 bg-slate-50/90 px-2.5 py-1.5 text-slate-600 dark:border-slate-800 dark:bg-slate-900/80 dark:text-slate-300">
                      <MessagesSquare className="h-3.5 w-3.5 text-emerald-500" />
                      <span>{topic.dialogue.length}</span>
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    stopSpeech();
                    setSection(section === "study" ? "chat" : "study");
                  }}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-indigo-500 px-5 py-2.5 text-sm font-bold text-white shadow-lg shadow-indigo-600/25 transition hover:from-indigo-500 hover:to-indigo-400 active:scale-[0.98] sm:w-auto cursor-pointer"
                >
                  {section === "study" ? (
                    <>
                      <Sparkles className="h-4 w-4" />
                      <span>افتح الشات الآن</span>
                    </>
                  ) : (
                    <>
                      <BookOpen className="h-4 w-4" />
                      <span>راجع الكلمات والجمل</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </section>

          {/* Active Section */}
          {section === "study" ? (
            <StudySection
              topic={topic}
              showTranslation={showTranslation}
              speechRate={speechRate}
              accent={accent}
              learnedItems={learnedItems}
              favoriteItems={favoriteItems}
              onToggleLearned={handleToggleLearned}
              onToggleFavorite={handleToggleFavorite}
              onActivityCompleted={recordActivity}
              onToast={showToast}
            />
          ) : (
            <ChatRoleplaySection
              topic={topic}
              showTranslation={showTranslation}
              speechRate={speechRate}
              accent={accent}
              onSelectTopic={handleSelectTopic}
              onNextTopic={handleNextTopic}
              onActivityCompleted={recordActivity}
              onToast={showToast}
            />
          )}
        </main>
      </div>

      {/* Custom Scenario Modal */}
      {customModalOpen && (
        <CustomScenarioModal
          onClose={() => setCustomModalOpen(false)}
          onSave={handleAddCustomScenario}
        />
      )}

      {/* Pro Toast */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="animate-pop-in fixed bottom-5 left-1/2 z-50 flex w-[max-content] max-w-[90vw] -translate-x-1/2 items-center gap-2 rounded-xl border border-slate-700/60 bg-slate-900/95 px-4 py-2.5 text-xs font-bold text-white shadow-xl backdrop-blur dark:border-indigo-500/30 dark:bg-indigo-600"
        >
          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400 dark:text-white" />
          <span>{toast}</span>
        </div>
      )}
    </div>
  );
}
