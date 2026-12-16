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
  const [roleAAr, setRoleAAr] = useState("المتحدث الأول");
  const [roleBAr, setRoleBAr] = useState("المتحدث الثاني");
  const [lines, setLines] = useState<
    { speaker: "A" | "B"; en: string; ar: string }[]
  >([
    { speaker: "A", en: "Hello! How are you doing today?", ar: "أهلاً! كيف حالك اليوم؟" },
    { speaker: "B", en: "I'm doing great, thank you!", ar: "أنا بخير جداً، شكراً لك!" },
  ]);

  const addLine = () => {
    const nextSpeaker: "A" | "B" = lines.length % 2 === 0 ? "A" : "B";
    setLines((prev) => [...prev, { speaker: nextSpeaker, en: "", ar: "" }]);
  };

  const updateLine = (idx: number, field: "speaker" | "en" | "ar", val: string) => {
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
      icon: "",
      titleAr: titleAr.trim(),
      titleEn: titleEn.trim() || "Custom Conversation",
      level: "مبتدئ",
      levelEn: "Custom",
      descriptionAr: "محادثة مخصصة.",
      color: "#2563eb",
      words: validLines.slice(0, 4).map((l) => ({
        en: l.en.trim().split(/\s+/).slice(0, 3).join(" "),
        ipa: "نطق مخصص",
        ar: l.ar.trim() || "—",
        example: l.en.trim(),
        exampleAr: l.ar.trim() || "—",
      })),
      sentences: validLines.map((l) => ({
        en: l.en.trim(),
        ar: l.ar.trim() || "—",
        tag: "مخصص",
      })),
      roles: {
        A: { name: "Speaker A", nameAr: roleAAr.trim() || "المتحدث 1", avatar: "A", color: "#171717" },
        B: { name: "Speaker B", nameAr: roleBAr.trim() || "المتحدث 2", avatar: "B", color: "#2563eb" },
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
        className="fixed inset-0 bg-black/50 backdrop-blur-[2px]"
      />
      <form
        onSubmit={handleSubmit}
        className="animate-fade-up relative z-10 flex max-h-[86vh] w-full max-w-lg flex-col gap-4 overflow-hidden rounded-xl border border-neutral-200 bg-white p-5 shadow-2xl dark:border-neutral-800 dark:bg-[#141414]"
      >
        <div className="flex items-center justify-between border-b border-neutral-200 pb-3 dark:border-neutral-800">
          <h3 className="text-sm font-bold">إضافة محادثة جديدة</h3>
          <button
            type="button"
            onClick={onClose}
            className="grid h-7 w-7 place-items-center rounded-md text-neutral-400 hover:bg-neutral-100 dark:hover:bg-neutral-800 cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex flex-1 flex-col gap-3.5 overflow-y-auto pl-1">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium text-neutral-500">
                اسم الموقف بالعربي *
              </label>
              <input
                type="text"
                required
                value={titleAr}
                onChange={(e) => setTitleAr(e.target.value)}
                placeholder="مكالمة مع عميل"
                className="w-full rounded-lg border border-neutral-200 bg-white px-3 py-2 text-sm outline-none focus:border-neutral-400 dark:border-neutral-800 dark:bg-neutral-900"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-neutral-500">
                الاسم بالإنجليزي
              </label>
              <input
                type="text"
                dir="ltr"
                value={titleEn}
                onChange={(e) => setTitleEn(e.target.value)}
                placeholder="Client Call"
                className="w-full rounded-lg border border-neutral-200 bg-white px-3 py-2 text-sm outline-none focus:border-neutral-400 dark:border-neutral-800 dark:bg-neutral-900"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-medium text-neutral-500">
                الشخصية الأولى
              </label>
              <input
                type="text"
                value={roleAAr}
                onChange={(e) => setRoleAAr(e.target.value)}
                className="w-full rounded-lg border border-neutral-200 bg-white px-3 py-1.5 text-xs outline-none focus:border-neutral-400 dark:border-neutral-800 dark:bg-neutral-900"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-neutral-500">
                الشخصية الثانية
              </label>
              <input
                type="text"
                value={roleBAr}
                onChange={(e) => setRoleBAr(e.target.value)}
                className="w-full rounded-lg border border-neutral-200 bg-white px-3 py-1.5 text-xs outline-none focus:border-neutral-400 dark:border-neutral-800 dark:bg-neutral-900"
              />
            </div>
          </div>

          <div className="flex flex-col gap-2.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-neutral-600 dark:text-neutral-300">
                الرسائل
              </span>
              <button
                type="button"
                onClick={addLine}
                className="inline-flex items-center gap-1 rounded-md border border-neutral-200 px-2.5 py-1 text-xs font-medium text-neutral-700 hover:bg-neutral-50 dark:border-neutral-700 dark:text-neutral-200 dark:hover:bg-neutral-800 cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>إضافة سطر</span>
              </button>
            </div>

            {lines.map((line, i) => (
              <div
                key={i}
                className="flex flex-col gap-2 rounded-lg border border-neutral-200 bg-neutral-50/70 p-3 dark:border-neutral-800 dark:bg-neutral-900/60"
              >
                <div className="flex items-center justify-between">
                  <select
                    value={line.speaker}
                    onChange={(e) => updateLine(i, "speaker", e.target.value as "A" | "B")}
                    className="rounded-md border border-neutral-200 bg-white px-2 py-1 text-xs font-medium dark:border-neutral-700 dark:bg-neutral-800"
                  >
                    <option value="A">{roleAAr || "A"}</option>
                    <option value="B">{roleBAr || "B"}</option>
                  </select>
                  {lines.length > 2 && (
                    <button
                      type="button"
                      onClick={() => removeLine(i)}
                      className="text-neutral-400 hover:text-red-500 cursor-pointer"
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
                  className="w-full rounded-md border border-neutral-200 bg-white px-2.5 py-1.5 text-sm outline-none focus:border-neutral-400 dark:border-neutral-700 dark:bg-neutral-950"
                />
                <input
                  type="text"
                  value={line.ar}
                  onChange={(e) => updateLine(i, "ar", e.target.value)}
                  placeholder="الترجمة بالعربي..."
                  className="w-full rounded-md border border-neutral-200 bg-white px-2.5 py-1.5 text-xs outline-none focus:border-neutral-400 dark:border-neutral-700 dark:bg-neutral-950"
                />
              </div>
            ))}
          </div>
        </div>

        <div className="flex items-center justify-end gap-2 border-t border-neutral-200 pt-3 dark:border-neutral-800">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-neutral-200 px-3.5 py-2 text-xs font-medium text-neutral-600 dark:border-neutral-700 dark:text-neutral-300 cursor-pointer"
          >
            إلغاء
          </button>
          <button
            type="submit"
            className="rounded-lg bg-blue-600 px-4 py-2 text-xs font-medium text-white hover:bg-blue-700 cursor-pointer"
          >
            حفظ المحادثة
          </button>
        </div>
      </form>
    </div>
  );
}
