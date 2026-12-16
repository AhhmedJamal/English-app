"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  BookOpen,
  Eye,
  EyeOff,
  Menu,
  MessageSquare,
  Moon,
  Plus,
  Search,
  Sun,
  X,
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
import { ScenarioIcon } from "./ScenarioIcon";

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
  const [theme, setTheme] = useState<"light" | "dark">("light");
  const [learnedItems, setLearnedItems] = useState<Set<string>>(new Set());
  const [favoriteItems, setFavoriteItems] = useState<Set<string>>(new Set());
  const [streakCount, setStreakCount] = useState(1);
  const [lastActiveDate, setLastActiveDate] = useState("");
  const [todayPoints, setTodayPoints] = useState(0);
  const [xp, setXp] = useState(0);
  const [toast, setToast] = useState<string | null>(null);
  const [hydrated, setHydrated] = useState(false);

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [customModalOpen, setCustomModalOpen] = useState(false);
  const [searchModalOpen, setSearchModalOpen] = useState(false);

  const allScenarios = useMemo(
    () => [...customScenarios, ...SCENARIOS],
    [customScenarios]
  );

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
    const t = setTimeout(() => setToast(null), 2400);
    return () => clearTimeout(t);
  }, [toast]);

  const recordActivity = (points = 1, xpGain = 10) => {
    setXp((prev) => prev + xpGain);
    setTodayPoints((prev) => {
      const next = prev + points;
      if (prev < DAILY_GOAL_TARGET && next >= DAILY_GOAL_TARGET) {
        showToast("أكملت هدفك اليومي");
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
        showToast("تم الحفظ");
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
        showToast("تمت الإضافة للمفضلة");
      }
      return next;
    });
  };

  const handleAddCustomScenario = (newScenario: Scenario) => {
    setCustomScenarios((prev) => [newScenario, ...prev]);
    setTopicId(newScenario.id);
    setView("chat");
    recordActivity(1, 25);
    showToast(`تمت إضافة "${newScenario.titleAr}"`);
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
    showToast(next.titleAr);
  };

  const navItems: { id: AppView; label: string; badge?: number }[] = [
    { id: "explore", label: "المواقف" },
    { id: "study", label: "الدراسة" },
    { id: "chat", label: "المحادثة" },
    {
      id: "favorites",
      label: "المفضلة",
      badge: favoriteItems.size > 0 ? favoriteItems.size : undefined,
    },
  ];

  const renderScenarioList = () => (
    <div className="flex flex-1 flex-col gap-2 overflow-hidden">
      <div className="flex items-center justify-between px-2 pb-1">
        <span className="text-[11px] font-semibold text-neutral-400">
          المواقف ({allScenarios.length})
        </span>
        <button
          type="button"
          onClick={() => {
            setMobileMenuOpen(false);
            setCustomModalOpen(true);
          }}
          className="inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-[11px] font-medium text-neutral-500 hover:bg-neutral-100 hover:text-neutral-900 dark:hover:bg-neutral-800 dark:hover:text-neutral-100 cursor-pointer"
        >
          <Plus className="h-3 w-3" />
          <span>جديد</span>
        </button>
      </div>

      <div className="flex flex-1 flex-col gap-0.5 overflow-y-auto">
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
              className={`flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-right text-xs transition cursor-pointer ${
                active
                  ? "bg-neutral-100 font-semibold text-neutral-900 dark:bg-neutral-800/90 dark:text-neutral-50"
                  : "text-neutral-600 hover:bg-neutral-100/60 hover:text-neutral-900 dark:text-neutral-400 dark:hover:bg-neutral-900 dark:hover:text-neutral-200"
              }`}
            >
              <ScenarioIcon
                id={t.id}
                className={`h-4 w-4 shrink-0 ${
                  active ? "text-blue-600 dark:text-blue-400" : "text-neutral-400"
                }`}
              />
              <span className="flex-1 truncate">{t.titleAr}</span>
              {prog.pct > 0 && (
                <span className="text-[10px] text-neutral-400">{prog.pct}%</span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#f8f9fb] text-slate-900 dark:bg-[#0b0d11] dark:text-slate-50">
      {/* Crisp 56px Minimal Topbar */}
      <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/90 backdrop-blur-md dark:border-slate-800/80 dark:bg-[#0b0d11]/90">
        <div className="mx-auto flex h-14 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6">
          {/* Right: Brand + Desktop Links */}
          <div className="flex items-center gap-6">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setMobileMenuOpen(true)}
                aria-label="القائمة"
                className="grid h-8 w-8 place-items-center rounded-md text-neutral-600 hover:bg-neutral-100 dark:text-neutral-300 dark:hover:bg-neutral-800 lg:hidden cursor-pointer"
              >
                <Menu className="h-4 w-4" />
              </button>

              <button
                type="button"
                onClick={() => setView("explore")}
                className="flex items-center gap-2 text-sm font-bold tracking-tight text-neutral-900 dark:text-neutral-50 cursor-pointer"
              >
                <span className="h-2 w-2 rounded-full bg-blue-600" />
                <span>SpeakDaily</span>
              </button>
            </div>

            <nav
              role="tablist"
              aria-label="أقسام المنصة"
              className="hidden items-center gap-1 md:flex"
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
                    className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition cursor-pointer ${
                      active
                        ? "bg-neutral-100 text-neutral-900 dark:bg-neutral-800 dark:text-neutral-50"
                        : "text-neutral-500 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-neutral-100"
                    }`}
                  >
                    <span>{item.label}</span>
                    {item.badge !== undefined && (
                      <span className="rounded bg-neutral-200 px-1.5 py-0.2 text-[10px] font-semibold text-neutral-700 dark:bg-neutral-700 dark:text-neutral-200">
                        {item.badge}
                      </span>
                    )}
                  </button>
                );
              })}
            </nav>
          </div>

          {/* Left: Quiet Utility Controls */}
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setSearchModalOpen(true)}
              aria-label="بحث"
              className="inline-flex h-8 items-center gap-2 rounded-lg border border-neutral-200 bg-neutral-50 px-2.5 text-xs text-neutral-500 transition hover:border-neutral-300 hover:text-neutral-800 dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-400 dark:hover:text-neutral-200 cursor-pointer"
            >
              <Search className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">بحث</span>
              <kbd className="hidden rounded border border-neutral-200 bg-white px-1 font-mono text-[10px] text-neutral-400 dark:border-neutral-700 dark:bg-neutral-800 lg:inline">
                ⌘K
              </kbd>
            </button>

            <button
              type="button"
              onClick={() => {
                const next: AccentType = accent === "en-US" ? "en-GB" : "en-US";
                setAccent(next);
                showToast(next === "en-US" ? "النطق الأمريكي" : "النطق البريطاني");
              }}
              title="اللكنة"
              className="h-8 rounded-lg border border-neutral-200 bg-white px-2.5 font-mono text-[11px] font-semibold text-neutral-600 transition hover:bg-neutral-50 dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-300 cursor-pointer"
            >
              {accent === "en-US" ? "US" : "UK"}
            </button>

            <select
              value={speechRate}
              onChange={(e) => {
                const val = parseFloat(e.target.value);
                setSpeechRate(val);
                showToast(`السرعة ${val}x`);
              }}
              aria-label="سرعة النطق"
              className="hidden h-8 rounded-lg border border-neutral-200 bg-white px-2 text-[11px] font-semibold text-neutral-600 outline-none dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-300 sm:block cursor-pointer"
            >
              <option value={0.75} className="bg-white text-neutral-900 dark:bg-neutral-900 dark:text-white">
                0.75x
              </option>
              <option value={0.95} className="bg-white text-neutral-900 dark:bg-neutral-900 dark:text-white">
                1.0x
              </option>
              <option value={1.15} className="bg-white text-neutral-900 dark:bg-neutral-900 dark:text-white">
                1.2x
              </option>
            </select>

            <button
              type="button"
              onClick={() => setShowTranslation((v) => !v)}
              title={showTranslation ? "إخفاء الترجمة" : "إظهار الترجمة"}
              className={`grid h-8 w-8 place-items-center rounded-lg border transition cursor-pointer ${
                showTranslation
                  ? "border-neutral-200 bg-white text-neutral-700 hover:bg-neutral-50 dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-200"
                  : "border-neutral-200 bg-neutral-100 text-neutral-400 dark:border-neutral-800 dark:bg-neutral-900"
              }`}
            >
              {showTranslation ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
            </button>

            <button
              type="button"
              onClick={() => setTheme((t) => (t === "dark" ? "light" : "dark"))}
              aria-label="تغيير المظهر"
              className="grid h-8 w-8 place-items-center rounded-lg border border-neutral-200 bg-white text-neutral-600 transition hover:bg-neutral-50 dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-300 cursor-pointer"
            >
              {theme === "dark" ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
            </button>
          </div>
        </div>

        {/* Mobile Bottom Sub-bar in Header */}
        <div className="grid grid-cols-4 border-t border-neutral-100 px-2 py-1 dark:border-neutral-800/80 md:hidden">
          {navItems.map((item) => {
            const active = view === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  stopSpeech();
                  setView(item.id);
                }}
                className={`rounded-md py-1.5 text-center text-xs font-medium transition cursor-pointer ${
                  active
                    ? "bg-neutral-100 font-semibold text-neutral-900 dark:bg-neutral-800 dark:text-neutral-50"
                    : "text-neutral-500 dark:text-neutral-400"
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>
      </header>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            onClick={() => setMobileMenuOpen(false)}
            className="fixed inset-0 bg-black/50 backdrop-blur-[2px]"
          />
          <aside className="relative z-10 flex h-full w-[82%] max-w-[300px] flex-col gap-3 border-l border-neutral-200 bg-white p-4 shadow-2xl dark:border-neutral-800 dark:bg-[#141414]">
            <div className="flex items-center justify-between border-b border-neutral-200 pb-3 dark:border-neutral-800">
              <span className="text-sm font-bold">SpeakDaily</span>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                className="grid h-7 w-7 place-items-center rounded-md text-neutral-400 hover:bg-neutral-100 dark:hover:bg-neutral-800 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            {renderScenarioList()}
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div
        className={`mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-8 ${
          view === "study" || view === "chat"
            ? "grid grid-cols-1 items-start gap-8 lg:grid-cols-[240px_1fr]"
            : ""
        }`}
      >
        {(view === "study" || view === "chat") && (
          <aside className="hidden flex-col lg:sticky lg:top-20 lg:flex lg:max-h-[calc(100vh-104px)]">
            {renderScenarioList()}
          </aside>
        )}

        <main className="flex min-w-0 flex-col gap-6">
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
              {/* Refined Scenario Header with Color-Coded Icon & Progress */}
              <div className="card-surface flex flex-col justify-between gap-4 rounded-2xl p-5 sm:flex-row sm:items-center">
                <div className="flex items-start gap-3.5 sm:items-center">
                  <div
                    className="grid h-12 w-12 shrink-0 place-items-center rounded-xl border"
                    style={{
                      backgroundColor: `${topic.color}14`,
                      borderColor: `${topic.color}30`,
                      color: topic.color,
                    }}
                  >
                    <ScenarioIcon id={topic.id} className="h-5 w-5" />
                  </div>
                  <div>
                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
                      <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[11px] font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                        {topic.level}
                      </span>
                      <span dir="ltr" className="font-medium">
                        {topic.titleEn}
                      </span>
                      <span>·</span>
                      <span className="font-semibold text-blue-600 dark:text-blue-400">
                        {topicProg.pct}% مكتمل
                      </span>
                    </div>
                    <h1 className="mt-1 text-xl font-extrabold tracking-tight text-slate-900 dark:text-slate-50 sm:text-2xl">
                      {topic.titleAr}
                    </h1>
                    <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                      {topic.descriptionAr}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    stopSpeech();
                    setView(view === "study" ? "chat" : "study");
                  }}
                  className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2.5 text-xs font-bold text-white shadow-xs shadow-blue-600/20 transition hover:bg-blue-700 cursor-pointer"
                >
                  {view === "study" ? (
                    <>
                      <MessageSquare className="h-3.5 w-3.5" />
                      <span>افتح المحادثة</span>
                    </>
                  ) : (
                    <>
                      <BookOpen className="h-3.5 w-3.5" />
                      <span>الكلمات والجمل</span>
                    </>
                  )}
                </button>
              </div>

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

      {/* Minimal Toast */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="animate-fade-up fixed bottom-5 left-1/2 z-50 -translate-x-1/2 rounded-lg border border-neutral-800 bg-neutral-900 px-4 py-2 text-xs font-medium text-white shadow-lg dark:border-neutral-700 dark:bg-neutral-800"
        >
          {toast}
        </div>
      )}
    </div>
  );
}
