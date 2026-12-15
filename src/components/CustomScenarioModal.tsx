"use client";

import React, { useState } from "react";
import { Plus, Trash2, X } from "lucide-react";
import { Scenario } from "@/data/scenarios";

interface CustomScenarioModalProps {
  onClose: () => void;
  onSave: (scenario: Scenario) => void;
}

export function CustomScenarioModal({
  onClose,
  onSave,
}: CustomScenarioModalProps) {
  const [titleAr, setTitleAr] = useState("");
  const [titleEn, setTitleEn] = useState("");
  const [roleAAr, setRoleAAr] = useState("الشخص الأول");
  const [roleBAr, setRoleBAr] = useState("الشخص الثاني");
  const [lines, setLines] = useState<
    { speaker: "A" | "B"; en: string; ar: string }[]
  >([
    { speaker: "A", en: "Hello! How are you doing today?", ar: "أهلاً! عامل إيه النهارده؟" },
    { speaker: "B", en: "I'm doing great, thank you!", ar: "أنا بخير جداً، شكراً لك!" },
  ]);

  const addLine = () => {
    const nextSpeaker: "A" | "B" =
      lines.length % 2 === 0 ? "A" : "B";
    setLines((prev) => [...prev, { speaker: nextSpeaker, en: "", ar: "" }]);
  };

  const updateLine = (
    idx: number,
    field: "speaker" | "en" | "ar",
    val: string
  ) => {
    setLines((prev) =>
      prev.map((l, i) => (i === idx ? { ...l, [field]: val } : l))
    );
  };

  const removeLine = (idx: number) => {
    if (lines.length <= 2) return;
    setLines((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const validLines = lines.filter((l) => l.en.trim().length > 0);
    if (!titleAr.trim() || validLines.length === 0) return;

    const scenario: Scenario = {
      id: `custom-${Date.now()}`,
      icon: "✨",
      titleAr: titleAr.trim(),
      titleEn: titleEn.trim() || "Custom Conversation",
      level: "مبتدئ",
      levelEn: "Custom",
      descriptionAr: "محادثة مخصصة من إضافتك الخاصة.",
      color: "#6366f1",
      words: validLines.slice(0, 4).map((l) => ({
        en: l.en.trim().split(/\s+/).slice(0, 3).join(" "),
        ipa: "جملة مخصصة",
        ar: l.ar.trim() || "ترجمة مخصصة",
        example: l.en.trim(),
        exampleAr: l.ar.trim() || "ترجمة مخصصة",
      })),
      sentences: validLines.map((l) => ({
        en: l.en.trim(),
        ar: l.ar.trim() || "—",
        tag: "مخصص",
      })),
      roles: {
        A: { name: "Role A", nameAr: roleAAr.trim() || "الشخص 1", avatar: "🧑‍💼", color: "#4f46e5" },
        B: { name: "Role B", nameAr: roleBAr.trim() || "الشخص 2", avatar: "🙋", color: "#10b981" },
      },
      dialogue: validLines.map((l) => ({
        speaker: l.speaker,
        en: l.en.trim(),
        ar: l.ar.trim() || "—",
      })),
    };

    onSave(scenario);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        onClick={onClose}
        className="fixed inset-0 bg-slate-950/65 backdrop-blur-xs"
      />
      <form
        onSubmit={handleSubmit}
        className="pro-card animate-pop-in relative z-10 flex max-h-[88vh] w-full max-w-xl flex-col gap-4 overflow-hidden rounded-3xl p-5 sm:p-6"
      >
        <div className="flex items-center justify-between border-b border-slate-200/80 pb-3 dark:border-slate-800">
          <h3 className="text-base font-extrabold">✨ أضف محادثتك الخاصة</h3>
          <button
            type="button"
            onClick={onClose}
            className="grid h-8 w-8 place-items-center rounded-lg bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-300 cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex flex-1 flex-col gap-3.5 overflow-y-auto pl-1">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-500">
                اسم الموقف بالعربي *
              </label>
              <input
                type="text"
                required
                value={titleAr}
                onChange={(e) => setTitleAr(e.target.value)}
                placeholder="مثلاً: مكالمة مع عميل"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm font-bold outline-none focus:border-indigo-500 dark:border-slate-700 dark:bg-slate-900"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-500">
                الاسم بالإنجليزي
              </label>
              <input
                type="text"
                dir="ltr"
                value={titleEn}
                onChange={(e) => setTitleEn(e.target.value)}
                placeholder="Client Call"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm font-bold outline-none focus:border-indigo-500 dark:border-slate-700 dark:bg-slate-900"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-500">
                الشخصية الأولى (A)
              </label>
              <input
                type="text"
                value={roleAAr}
                onChange={(e) => setRoleAAr(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-bold outline-none focus:border-indigo-500 dark:border-slate-700 dark:bg-slate-900"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-500">
                الشخصية الثانية (B)
              </label>
              <input
                type="text"
                value={roleBAr}
                onChange={(e) => setRoleBAr(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-bold outline-none focus:border-indigo-500 dark:border-slate-700 dark:bg-slate-900"
              />
            </div>
          </div>

          <div className="flex flex-col gap-2.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-extrabold text-slate-600 dark:text-slate-300">
                رسائل المحادثة
              </span>
              <button
                type="button"
                onClick={addLine}
                className="inline-flex items-center gap-1 rounded-lg bg-indigo-500/10 px-2.5 py-1 text-xs font-bold text-indigo-600 hover:bg-indigo-600 hover:text-white dark:text-indigo-300 cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>إضافة رسالة</span>
              </button>
            </div>

            {lines.map((line, i) => (
              <div
                key={i}
                className="flex flex-col gap-2 rounded-xl border border-slate-200/80 bg-slate-50/70 p-3 dark:border-slate-800 dark:bg-slate-900/60"
              >
                <div className="flex items-center justify-between gap-2">
                  <select
                    value={line.speaker}
                    onChange={(e) =>
                      updateLine(i, "speaker", e.target.value as "A" | "B")
                    }
                    className="rounded-lg border border-slate-200 bg-white px-2 py-1 text-xs font-bold dark:border-slate-700 dark:bg-slate-800"
                  >
                    <option value="A">{roleAAr || "A"}</option>
                    <option value="B">{roleBAr || "B"}</option>
                  </select>
                  {lines.length > 2 && (
                    <button
                      type="button"
                      onClick={() => removeLine(i)}
                      className="text-rose-500 hover:text-rose-600 cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
                <input
                  type="text"
                  dir="ltr"
                  required
                  value={line.en}
                  onChange={(e) => updateLine(i, "en", e.target.value)}
                  placeholder="English sentence..."
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-sm font-semibold outline-none focus:border-indigo-500 dark:border-slate-700 dark:bg-slate-950"
                />
                <input
                  type="text"
                  value={line.ar}
                  onChange={(e) => updateLine(i, "ar", e.target.value)}
                  placeholder="الترجمة بالعربي..."
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs outline-none focus:border-indigo-500 dark:border-slate-700 dark:bg-slate-950"
                />
              </div>
            ))}
          </div>
        </div>

        <div className="flex items-center justify-end gap-2 border-t border-slate-200/80 pt-3 dark:border-slate-800">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-bold text-slate-600 dark:border-slate-700 dark:text-slate-300 cursor-pointer"
          >
            إلغاء
          </button>
          <button
            type="submit"
            className="rounded-xl bg-indigo-600 px-5 py-2 text-xs font-bold text-white hover:bg-indigo-500 cursor-pointer"
          >
            حفظ وإضافة المحادثة
          </button>
        </div>
      </form>
    </div>
  );
}
