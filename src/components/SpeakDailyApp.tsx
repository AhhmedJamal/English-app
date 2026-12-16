"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  BookOpen,
  CheckCircle2,
  Compass,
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
  Star,
  Sun,
  Volume2,
  X,
  Zap,
} from "lucide-react";
import { SCENARIOS, Scenario } from "@/data/scenarios";
import { getFluencyRank } from "@/lib/gamification";
import { AccentType, stopSpeech } from "@/lib/speech";
import { StudySection } from "./StudySection";
import { ChatRoleplaySection } from "./ChatRoleplaySection";
import { CustomScenarioModal } from "./CustomScenarioModal";
import { ExploreDashboard } from "./ExploreDashboard";
import { GlobalSearchModal } from "./GlobalSearchModal";
import { FavoritesVault } from "./FavoritesVault";

const STORAGE_KEY = "speakdaily_next_v3";
const DAILY_GOAL_TARGET = 5;

type AppView = "explore" | "study" | "chat" | "favorites";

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
  xp?: number;
}

function getTodayStr(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(
    d.getDate()
  ).padStart(2, "0")}`;
}

export function SpeakDailyApp() {
  const [customScenarios, setCustomScenarios] = useState<Scenario[]>([]);
  const [topicId, setTopicId] = useState<string>(SCENARIOS[0].id);
  const [view, setView] = useState<AppView>("explore");
  const [showTranslation, setShowTranslation] = useState(true);
  const [speechRate, setSpeechRate] = useState(0.95);
  const [accent, setAccent] = useState<AccentType>("en-US");
  const [theme, setTheme] = useState<"light" | "dark">("dark");
  const [learnedItems, setLearnedItems] = useState<Set<string>>(new Set());
  const [favoriteItems, setFavoriteItems] = useState<Set<string>>(new Set());
  const [streakCount, setStreakCount] = useState(1);
  const [lastActiveDate, setLastActiveDate] = useState("");
  const [todayPoints, setTodayPoints] = useState(0);
  const [xp, setXp] = useState(20);
  const [toast, setToast] = useState<string | null>(null);
  const [hydrated, setHydrated] = useState(false);

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [customModalOpen, setCustomModalOpen] = useState(false);
  const [searchModalOpen, setSearchModalOpen] = useState(false);

  const allScenarios = useMemo(
    () => [...customScenarios, ...SCENARIOS],
    [customScenarios]
  );

  // Hydrate saved state
  useEffect(() => {
    const today = getTodayStr();
    try {
      const raw =
        localStorage.getItem(STORAGE_KEY) ||
        localStorage.getItem("speakdaily_next_v2") ||
        localStorage.getItem("speakdaily_next_v1");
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
        if (typeof parsed.xp === "number") setXp(parsed.xp);

        const savedDate = parsed.lastActiveDate || "";
        if (savedDate === today) {
          setStreakCount(parsed.streakCount || 1);
          setTodayPoints(parsed.todayPoints || 0);
        } else {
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

      const params = new URLSearchParams(window.location.search);
      if (params.get("room")) {
        setView("chat");
      }
    } catch {
      setLastActiveDate(today);
    }
    setHydrated(true);
  }, []);

  // Persist state & theme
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
          xp,
        })
      );
    } catch {
      // ignore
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
    xp,
  ]);

  // Ctrl+K shortcut for Global Search
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSearchModalOpen((v) => !v);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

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

  const recordActivity = (points = 1, xpGain = 10) => {
    setXp((prev) => prev + xpGain);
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

  const rank = useMemo(() => getFluencyRank(xp), [xp]);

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

  const topicProg = getTopicProgress(topic);

  const handleToggleLearned = (key: string) => {
    setLearnedItems((prev) => {
      const next = new Set(prev);
      if (next.has(key)) {
        next.delete(key);
      } else {
        next.add(key);
        recordActivity(1, 10);
        showToast("تم الحفظ (+10 XP) ✅");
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
        showToast("تمت الإضافة لبنك المفضلة ⭐");
      }
      return next;
    });
  };

  const handleAddCustomScenario = (newScenario: Scenario) => {
    setCustomScenarios((prev) => [newScenario, ...prev]);
    setTopicId(newScenario.id);
    setView("chat");
    recordActivity(1, 25);
    showToast(`تمت إضافة محادثة "${newScenario.titleAr}" (+25 XP) ✨`);
  };

  const handleOpenScenario = (id: string, targetTab: "study" | "chat") => {
    stopSpeech();
    setTopicId(id);
    setView(targetTab);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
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
      return "bg-emerald-500/10 text-emerald-700 ring-emerald-500/20 dark:text-emerald-400";
    if (level === "متوسط")
      return "bg-amber-500/10 text-amber-700 ring-amber-500/20 dark:text-amber-400";
    return "bg-violet-500/10 text-violet-700 ring-violet-500/20 dark:text-violet-400";
  };

  const navItems: { id: AppView; label: string; icon: React.ReactNode; badge?: number }[] = [
    { id: "explore", label: "استكشف", icon: <Compass className="h-4 w-4" /> },
    { id: "study", label: "الكلمات والجمل", icon: <BookOpen className="h-4 w-4" /> },
    { id: "chat", label: "استوديو الشات", icon: <MessagesSquare className="h-4 w-4" /> },
    {
      id: "favorites",
      label: "المفضلة",
      icon: <Star className="h-4 w-4" />,
      badge: favoriteItems.size > 0 ? favoriteItems.size : undefined,
    },
  ];

  const renderScenarioListSidebar = () => (
    <div className="flex flex-1 flex-col gap-2 overflow-hidden">
      <div className="flex items-center justify-between px-1">
        <span className="text-[11px] font-extrabold text-zinc-400">
          المواقف ({allScenarios.length})
        </span>
        <button
          type="button"
          onClick={() => {
            setMobileMenuOpen(false);
            setCustomModalOpen(true);
          }}
          className="inline-flex items-center gap-1 rounded-lg bg-emerald-500/10 px-2 py-1 text-[11px] font-bold text-emerald-700 hover:bg-emerald-600 hover:text-white dark:text-emerald-400 cursor-pointer"
        >
          <Plus className="h-3 w-3" />
          <span>جديد</span>
        </button>
      </div>

      <div className="flex flex-1 flex-col gap-1 overflow-y-auto pl-0.5">
        {allScenarios.map((t) => {
          const prog = getTopicProgress(t);
          const active = t.id === topic.id && (view === "study" || view === "chat");
          return (
            <button
              key={t.id}
              type="button"
              onClick={() =>
                handleOpenScenario(t.id, view === "chat" ? "chat" : "study")
              }
              className={`group flex w-full items-center gap-2.5 rounded-xl border px-2.5 py-2 text-right transition-all cursor-pointer ${
                active
                  ? "border-emerald-500/50 bg-emerald-500/10 text-emerald-800 dark:text-emerald-300"
                  : "border-transparent hover:bg-zinc-100/80 dark:hover:bg-zinc-900"
              }`}
            >
              <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-zinc-100 text-base dark:bg-zinc-800">
                {t.icon}
              </span>
              <div className="min-w-0 flex-1">
                <div className="truncate text-xs font-bold">{t.titleAr}</div>
                <div className="flex items-center justify-between gap-2 text-[10px] text-zinc-400">
                  <span dir="ltr" className="truncate">
                    {t.titleEn}
                  </span>
                  <span className="shrink-0 font-bold text-emerald-600 dark:text-emerald-400">
                    {prog.pct}%
                  </span>
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );

  return (
    <div className="editorial-bg min-h-screen text-zinc-900 dark:text-zinc-50">
      {/* Crisp Editorial Glass Header */}
      <header className="sticky top-0 z-40 border-b border-zinc-200/80 bg-white/85 backdrop-blur-xl dark:border-zinc-800/80 dark:bg-[#09090b]/85">
        <div className="mx-auto flex max-w-[1440px] flex-col gap-2.5 px-3 py-2.5 sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:py-3">
          {/* Row 1: Brand + Mobile Controls */}
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => setMobileMenuOpen(true)}
                aria-label="فتح القائمة"
                className="grid h-9 w-9 place-items-center rounded-xl border border-zinc-200 bg-zinc-50 text-zinc-700 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-200 lg:hidden cursor-pointer"
              >
                <Menu className="h-4 w-4" />
              </button>

              <button
                type="button"
                onClick={() => setView("explore")}
                className="flex items-center gap-2.5 text-right cursor-pointer"
              >
                <div className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-emerald-600 to-teal-500 text-white shadow-md shadow-emerald-600/20 sm:h-10 sm:w-10">
                  <MessageSquareText className="h-4 w-4 sm:h-5 sm:w-5" />
                </div>
                <div>
                  <div className="flex items-center gap-1.5">
                    <span className="text-sm font-extrabold tracking-tight sm:text-base">
                      SpeakDaily
                    </span>
                    <span className="rounded-md bg-emerald-500/10 px-1.5 py-0.5 text-[10px] font-extrabold text-emerald-700 dark:text-emerald-400">
                      2.0
                    </span>
                  </div>
                  <p className="hidden text-[11px] font-medium text-zinc-500 dark:text-zinc-400 sm:block">
                    إنجليزي يومي بطلاقة
                  </p>
                </div>
              </button>
            </div>

            {/* Mobile Controls */}
            <div className="flex items-center gap-1.5 lg:hidden">
              <button
                type="button"
                onClick={() => setSearchModalOpen(true)}
                aria-label="بحث سريع"
                className="grid h-9 w-9 place-items-center rounded-xl border border-zinc-200 bg-white text-zinc-600 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300 cursor-pointer"
              >
                <Search className="h-4 w-4" />
              </button>

              <button
                type="button"
                onClick={() => {
                  const next: AccentType = accent === "en-US" ? "en-GB" : "en-US";
                  setAccent(next);
                  showToast(next === "en-US" ? "اللكنة الأمريكية 🇺🇸" : "اللكنة البريطانية 🇬🇧");
                }}
                className="grid h-9 place-items-center rounded-xl border border-zinc-200 bg-white px-2 text-xs font-bold dark:border-zinc-800 dark:bg-zinc-900 cursor-pointer"
              >
                {accent === "en-US" ? "🇺🇸" : "🇬🇧"}
              </button>

              <button
                type="button"
                onClick={() => setShowTranslation((v) => !v)}
                aria-label="الترجمة"
                className={`grid h-9 w-9 place-items-center rounded-xl border transition cursor-pointer ${
                  showTranslation
                    ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
                    : "border-zinc-200 bg-white text-zinc-500 dark:border-zinc-800 dark:bg-zinc-900"
                }`}
              >
                {showTranslation ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}
              </button>

              <button
                type="button"
                onClick={() => setTheme((t) => (t === "dark" ? "light" : "dark"))}
                aria-label="تغيير المظهر"
                className="grid h-9 w-9 place-items-center rounded-xl border border-zinc-200 bg-white text-zinc-600 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300 cursor-pointer"
              >
                {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
              </button>
            </div>
          </div>

          {/* 4-Tab Primary App Navigation */}
          <nav
            role="tablist"
            aria-label="أقسام المنصة"
            className="grid w-full grid-cols-4 gap-1 rounded-xl border border-zinc-200/90 bg-zinc-100/80 p-1 dark:border-zinc-800 dark:bg-zinc-900/90 lg:flex lg:w-auto"
          >
            {navItems.map((item) => {
              const active = view === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => {
                    stopSpeech();
                    setView(item.id);
                  }}
                  className={`inline-flex items-center justify-center gap-1.5 rounded-lg px-2 py-2 text-[11px] font-bold transition-all cursor-pointer sm:px-3.5 sm:text-xs ${
                    active
                      ? "bg-white text-emerald-700 shadow-xs ring-1 ring-zinc-200/70 dark:bg-emerald-600 dark:text-white dark:ring-emerald-500"
                      : "text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-white"
                  }`}
                >
                  <span className="hidden xs:inline sm:inline">{item.icon}</span>
                  <span className="truncate">{item.label}</span>
                  {item.badge !== undefined && (
                    <span
                      className={`rounded-full px-1.5 py-0.5 text-[10px] font-extrabold ${
                        active
                          ? "bg-emerald-500/15 text-emerald-700 dark:bg-white/20 dark:text-white"
                          : "bg-amber-500/15 text-amber-600 dark:text-amber-400"
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          {/* Desktop Controls */}
          <div className="hidden items-center gap-2 lg:flex">
            {/* Global Search Trigger */}
            <button
              type="button"
              onClick={() => setSearchModalOpen(true)}
              className="inline-flex items-center gap-2 rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-1.5 text-xs font-semibold text-zinc-500 transition hover:border-emerald-500 hover:text-zinc-800 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400 dark:hover:text-white cursor-pointer"
            >
              <Search className="h-3.5 w-3.5" />
              <span>بحث سريع...</span>
              <kbd className="rounded bg-white px-1.5 py-0.5 font-mono text-[10px] font-bold text-zinc-400 shadow-2xs dark:bg-zinc-800">
                Ctrl K
              </kbd>
            </button>

            {/* XP Pill */}
            <div className="inline-flex items-center gap-1.5 rounded-xl border border-amber-500/25 bg-amber-500/10 px-2.5 py-1.5 text-xs font-extrabold text-amber-700 dark:text-amber-400">
              <Flame className="h-3.5 w-3.5 fill-current" />
              <span>{streakCount}</span>
              <span className="opacity-40">|</span>
              <Zap className="h-3.5 w-3.5 fill-current text-emerald-600 dark:text-emerald-400" />
              <span className="text-emerald-700 dark:text-emerald-400">{xp}</span>
            </div>

            <button
              type="button"
              onClick={() => {
                const next: AccentType = accent === "en-US" ? "en-GB" : "en-US";
                setAccent(next);
                showToast(
                  next === "en-US" ? "اللكنة الأمريكية 🇺🇸" : "اللكنة البريطانية 🇬🇧"
                );
              }}
              className="inline-flex items-center gap-1 rounded-xl border border-zinc-200 bg-white px-2.5 py-1.5 text-xs font-bold text-zinc-700 transition hover:border-emerald-500 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-200 cursor-pointer"
            >
              <span>{accent === "en-US" ? "🇺🇸 US" : "🇬🇧 UK"}</span>
            </button>

            <button
              type="button"
              onClick={() => setShowTranslation((v) => !v)}
              title="إظهار / إخفاء الترجمة"
              className={`grid h-9 w-9 place-items-center rounded-xl border transition cursor-pointer ${
                showTranslation
                  ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400"
                  : "border-zinc-200 bg-white text-zinc-500 dark:border-zinc-800 dark:bg-zinc-900"
              }`}
            >
              {showTranslation ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}
            </button>

            <div className="flex h-9 items-center gap-1 rounded-xl border border-zinc-200 bg-white px-2 text-xs dark:border-zinc-800 dark:bg-zinc-900">
              <Gauge className="h-3.5 w-3.5 text-emerald-500" />
              <select
                value={speechRate}
                onChange={(e) => {
                  const val = parseFloat(e.target.value);
                  setSpeechRate(val);
                  showToast(`سرعة النطق: ${val}x`);
                }}
                aria-label="سرعة النطق"
                className="bg-transparent text-xs font-bold outline-none cursor-pointer"
              >
                <option value={0.75} className="bg-white text-zinc-900 dark:bg-zinc-900 dark:text-white">
                  0.75x
                </option>
                <option value={0.95} className="bg-white text-zinc-900 dark:bg-zinc-900 dark:text-white">
                  1.0x
                </option>
                <option value={1.15} className="bg-white text-zinc-900 dark:bg-zinc-900 dark:text-white">
                  1.2x
                </option>
              </select>
            </div>

            <button
              type="button"
              onClick={() => setTheme((t) => (t === "dark" ? "light" : "dark"))}
              aria-label="تغيير المظهر"
              className="grid h-9 w-9 place-items-center rounded-xl border border-zinc-200 bg-white text-zinc-600 transition hover:border-emerald-500 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300 cursor-pointer"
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
            className="fixed inset-0 bg-zinc-950/60 backdrop-blur-xs"
          />
          <aside className="relative z-10 flex h-full w-[85%] max-w-[320px] flex-col gap-3.5 border-l border-zinc-200 bg-white p-4 shadow-2xl dark:border-zinc-800 dark:bg-[#121216]">
            <div className="flex items-center justify-between border-b border-zinc-200 pb-3 dark:border-zinc-800">
              <div className="flex items-center gap-2">
                <MessageSquareText className="h-4 w-4 text-emerald-500" />
                <span className="text-sm font-extrabold">المواقف اليومية</span>
              </div>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                className="grid h-8 w-8 place-items-center rounded-lg bg-zinc-100 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            {renderScenarioListSidebar()}
          </aside>
        </div>
      )}

      {/* Main Container */}
      <div
        className={`mx-auto max-w-[1440px] px-3 py-5 sm:px-6 sm:py-6 ${
          view === "study" || view === "chat"
            ? "grid grid-cols-1 items-start gap-6 lg:grid-cols-[280px_1fr]"
            : ""
        }`}
      >
        {/* Focused Sidebar ONLY inside Study / Chat views on desktop */}
        {(view === "study" || view === "chat") && (
          <aside className="pro-card hidden flex-col gap-3 rounded-3xl p-4 lg:sticky lg:top-20 lg:flex lg:max-h-[calc(100vh-100px)]">
            {renderScenarioListSidebar()}
          </aside>
        )}

        {/* Active View Content */}
        <main className="flex min-w-0 flex-col gap-5">
          {view === "explore" && (
            <ExploreDashboard
              scenarios={allScenarios}
              learnedItems={learnedItems}
              xp={xp}
              rank={rank}
              streakCount={streakCount}
              todayPoints={todayPoints}
              dailyGoalTarget={DAILY_GOAL_TARGET}
              speechRate={speechRate}
              accent={accent}
              onOpenScenario={handleOpenScenario}
              onOpenCustomModal={() => setCustomModalOpen(true)}
            />
          )}

          {view === "favorites" && (
            <FavoritesVault
              scenarios={allScenarios}
              favoriteItems={favoriteItems}
              speechRate={speechRate}
              accent={accent}
              onToggleFavorite={handleToggleFavorite}
              onOpenScenario={handleOpenScenario}
            />
          )}

          {(view === "study" || view === "chat") && (
            <>
              {/* Mobile Quick Topic Strip */}
              <div className="flex items-center gap-1.5 overflow-x-auto pb-1 lg:hidden">
                {allScenarios.map((t) => {
                  const active = t.id === topic.id;
                  return (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => handleOpenScenario(t.id, view)}
                      className={`inline-flex shrink-0 items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-bold transition cursor-pointer ${
                        active
                          ? "border-emerald-600 bg-emerald-600 text-white shadow-xs"
                          : "border-zinc-200 bg-white text-zinc-700 dark:border-zinc-800 dark:bg-[#121216] dark:text-zinc-300"
                      }`}
                    >
                      <span>{t.icon}</span>
                      <span>{t.titleAr}</span>
                    </button>
                  );
                })}
              </div>

              {/* Refined Scenario Hero Banner */}
              <section className="pro-card relative overflow-hidden rounded-3xl p-4 sm:p-6">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -top-20 -left-20 h-56 w-56 rounded-full opacity-15 blur-3xl dark:opacity-25"
                  style={{ backgroundColor: topic.color }}
                />

                <div className="relative flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
                  <div className="flex items-start gap-3.5 sm:items-center sm:gap-4">
                    <div
                      className="grid h-13 w-13 shrink-0 place-items-center rounded-2xl border text-2xl shadow-sm sm:h-16 sm:w-16 sm:text-3xl"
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
                          className="text-xs font-bold tracking-wide text-zinc-500 dark:text-zinc-400"
                        >
                          {topic.titleEn}
                        </span>
                      </div>
                      <h2 className="text-lg font-extrabold tracking-tight text-zinc-900 dark:text-white sm:text-2xl">
                        {topic.titleAr}
                      </h2>
                      <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400 sm:text-sm">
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
                            className="text-zinc-200 dark:text-zinc-800"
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
                        <span className="absolute text-[10px] font-extrabold">
                          {topicProg.pct}%
                        </span>
                      </div>

                      <div className="grid grid-cols-3 gap-1.5 text-[11px] font-semibold sm:flex sm:gap-2 sm:text-xs">
                        <div className="flex items-center justify-center gap-1 rounded-xl border border-zinc-200/80 bg-zinc-50 px-2.5 py-1.5 text-zinc-600 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300">
                          <BookOpen className="h-3.5 w-3.5 text-emerald-500" />
                          <span>{topic.words.length}</span>
                        </div>
                        <div className="flex items-center justify-center gap-1 rounded-xl border border-zinc-200/80 bg-zinc-50 px-2.5 py-1.5 text-zinc-600 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300">
                          <Volume2 className="h-3.5 w-3.5 text-teal-500" />
                          <span>{topic.sentences.length}</span>
                        </div>
                        <div className="flex items-center justify-center gap-1 rounded-xl border border-zinc-200/80 bg-zinc-50 px-2.5 py-1.5 text-zinc-600 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300">
                          <MessagesSquare className="h-3.5 w-3.5 text-amber-500" />
                          <span>{topic.dialogue.length}</span>
                        </div>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        stopSpeech();
                        setView(view === "study" ? "chat" : "study");
                      }}
                      className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-bold text-white shadow-lg shadow-emerald-600/20 transition hover:bg-emerald-500 active:scale-[0.98] sm:w-auto cursor-pointer"
                    >
                      {view === "study" ? (
                        <>
                          <Sparkles className="h-4 w-4" />
                          <span>افتح استوديو الشات</span>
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

              {view === "study" ? (
                <StudySection
                  topic={topic}
                  showTranslation={showTranslation}
                  speechRate={speechRate}
                  accent={accent}
                  learnedItems={learnedItems}
                  favoriteItems={favoriteItems}
                  onToggleLearned={handleToggleLearned}
                  onToggleFavorite={handleToggleFavorite}
                  onActivityCompleted={(pts) => recordActivity(pts, (pts || 1) * 15)}
                  onToast={showToast}
                />
              ) : (
                <ChatRoleplaySection
                  topic={topic}
                  showTranslation={showTranslation}
                  speechRate={speechRate}
                  accent={accent}
                  onSelectTopic={(id) => handleOpenScenario(id, "chat")}
                  onNextTopic={handleNextTopic}
                  onActivityCompleted={recordActivity}
                  onToast={showToast}
                />
              )}
            </>
          )}
        </main>
      </div>

      {/* Modals */}
      {customModalOpen && (
        <CustomScenarioModal
          onClose={() => setCustomModalOpen(false)}
          onSave={handleAddCustomScenario}
        />
      )}

      {searchModalOpen && (
        <GlobalSearchModal
          scenarios={allScenarios}
          speechRate={speechRate}
          accent={accent}
          onClose={() => setSearchModalOpen(false)}
          onSelectScenario={handleOpenScenario}
        />
      )}

      {/* Pro Toast */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="animate-pop-in fixed bottom-5 left-1/2 z-50 flex w-[max-content] max-w-[90vw] -translate-x-1/2 items-center gap-2 rounded-xl border border-zinc-700/60 bg-zinc-900/95 px-4 py-2.5 text-xs font-bold text-white shadow-xl backdrop-blur dark:border-emerald-500/30 dark:bg-emerald-600"
        >
          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400 dark:text-white" />
          <span>{toast}</span>
        </div>
      )}
    </div>
  );
}
