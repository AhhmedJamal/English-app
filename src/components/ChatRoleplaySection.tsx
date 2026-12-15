"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  ArrowLeft,
  Play,
  Square,
  Volume2,
} from "lucide-react";
import { Scenario } from "@/data/scenarios";
import { speakText, stopSpeech, SpeakerRole } from "@/lib/speech";

interface ChatRoleplaySectionProps {
  topic: Scenario;
  showTranslation: boolean;
  speechRate: number;
  onNextTopic: () => void;
}

export function ChatRoleplaySection({
  topic,
  showTranslation,
  speechRate,
  onNextTopic,
}: ChatRoleplaySectionProps) {
  const [isAutoPlaying, setIsAutoPlaying] = useState(false);
  const [speakingMsgIdx, setSpeakingMsgIdx] = useState<number | null>(null);

  const autoPlayRef = useRef(false);
  const feedRef = useRef<HTMLDivElement | null>(null);

  const stopAutoPlay = () => {
    autoPlayRef.current = false;
    setIsAutoPlaying(false);
    setSpeakingMsgIdx(null);
    stopSpeech();
  };

  useEffect(() => {
    stopAutoPlay();
  }, [topic.id]);

  const playMessage = (idx: number, text: string, speaker: SpeakerRole) => {
    stopAutoPlay();
    setSpeakingMsgIdx(idx);
    speakText(text, {
      speaker,
      rate: speechRate,
      onEnd: () => {
        setSpeakingMsgIdx((curr) => (curr === idx ? null : curr));
      },
    });
  };

  const handleAutoPlayFull = () => {
    if (isAutoPlaying) {
      stopAutoPlay();
      return;
    }
    autoPlayRef.current = true;
    setIsAutoPlaying(true);

    let idx = 0;
    const playNext = () => {
      if (!autoPlayRef.current) return;
      if (idx >= topic.dialogue.length) {
        autoPlayRef.current = false;
        setIsAutoPlaying(false);
        setSpeakingMsgIdx(null);
        return;
      }
      const current = idx;
      setSpeakingMsgIdx(current);
      const msg = topic.dialogue[current];
      idx++;
      speakText(msg.en, {
        speaker: msg.speaker,
        rate: speechRate,
        onEnd: () => {
          if (autoPlayRef.current) {
            setTimeout(playNext, 420);
          } else {
            setSpeakingMsgIdx(null);
          }
        },
      });
    };
    playNext();
  };

  const total = topic.dialogue.length;

  return (
    <div className="flex flex-col gap-4">
      {/* Pro Messaging Studio Shell */}
      <div className="pro-card overflow-hidden rounded-2xl">
        {/* Chat Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200/80 px-4 py-3.5 dark:border-slate-800 sm:px-5">
          <div className="flex items-center gap-3">
            <div className="flex items-center -space-x-2 space-x-reverse">
              <div className="grid h-9 w-9 place-items-center rounded-full border-2 border-white bg-indigo-50 text-base shadow-xs dark:border-[#0d1324] dark:bg-slate-800">
                {topic.roles.A.avatar}
              </div>
              <div className="grid h-9 w-9 place-items-center rounded-full border-2 border-white bg-emerald-50 text-base shadow-xs dark:border-[#0d1324] dark:bg-slate-800">
                {topic.roles.B.avatar}
              </div>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h4 className="text-sm font-extrabold text-slate-900 dark:text-white">
                  {topic.titleAr}
                </h4>
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/10 px-2 py-0.5 text-[10px] font-bold text-emerald-600 dark:text-emerald-400">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                  <span>جاهز</span>
                </span>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {total} رسائل • {topic.roles.A.nameAr} و{topic.roles.B.nameAr}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleAutoPlayFull}
              className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition cursor-pointer ${
                isAutoPlaying
                  ? "bg-rose-500/10 text-rose-600 ring-1 ring-rose-500/30 dark:text-rose-400"
                  : "bg-indigo-600 text-white shadow-xs hover:bg-indigo-500"
              }`}
            >
              {isAutoPlaying ? (
                <>
                  <Square className="h-3.5 w-3.5 fill-current" />
                  <span>إيقاف الاستماع</span>
                </>
              ) : (
                <>
                  <Play className="h-3.5 w-3.5 fill-current" />
                  <span>استمع للمحادثة كاملة</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Messages Canvas */}
        <div
          ref={feedRef}
          className="chat-canvas flex max-h-[65vh] min-h-[360px] flex-col gap-3.5 overflow-y-auto p-3.5 sm:max-h-[620px] sm:min-h-[420px] sm:gap-4 sm:p-6"
        >
          {topic.dialogue.map((msg, i) => {
            const role = topic.roles[msg.speaker];
            const isSpeaking = speakingMsgIdx === i;

            return (
              <div
                key={`${topic.id}-msg-${i}`}
                className={`animate-pop-in flex max-w-[94%] items-end gap-2 sm:max-w-[78%] sm:gap-3 ${
                  msg.speaker === "A"
                    ? "self-start flex-row"
                    : "self-end flex-row-reverse"
                }`}
              >
                <div
                  title={role.nameAr}
                  className="grid h-7 w-7 shrink-0 place-items-center rounded-full border border-slate-200 bg-white text-sm shadow-xs dark:border-slate-700 dark:bg-slate-800 sm:h-9 sm:w-9 sm:text-base"
                >
                  {role.avatar}
                </div>

                <div
                  className={`flex flex-col gap-1.5 rounded-2xl border px-3.5 py-3 transition-all sm:gap-2 sm:px-4 sm:py-3.5 ${
                    msg.speaker === "A"
                      ? "rounded-br-sm border-slate-200/90 bg-white shadow-xs dark:border-slate-800 dark:bg-[#131b31]"
                      : "rounded-bl-sm border-emerald-200/80 bg-emerald-50/90 shadow-xs dark:border-emerald-500/25 dark:bg-emerald-950/50"
                  } ${
                    isSpeaking
                      ? "ring-2 ring-indigo-500 shadow-md shadow-indigo-500/15"
                      : ""
                  }`}
                >
                  <div className="flex items-center justify-between gap-4">
                    <div className="flex items-center gap-1.5">
                      <span
                        className={`text-[11px] font-extrabold ${
                          msg.speaker === "A"
                            ? "text-indigo-600 dark:text-indigo-400"
                            : "text-emerald-700 dark:text-emerald-400"
                        }`}
                      >
                        {role.nameAr}
                      </span>
                      <span
                        dir="ltr"
                        className="text-[10px] font-semibold text-slate-400"
                      >
                        ({role.name})
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() => playMessage(i, msg.en, msg.speaker)}
                      className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-[11px] font-bold transition cursor-pointer ${
                        isSpeaking
                          ? "bg-indigo-600 text-white shadow-sm shadow-indigo-500/30"
                          : "bg-slate-100 text-slate-600 hover:bg-indigo-600 hover:text-white dark:bg-slate-800/90 dark:text-slate-300 dark:hover:bg-indigo-600"
                      }`}
                    >
                      {isSpeaking ? (
                        <span className="sound-wave" aria-hidden="true">
                          <span />
                          <span />
                          <span />
                        </span>
                      ) : (
                        <Volume2 className="h-3.5 w-3.5" />
                      )}
                      <span>{isSpeaking ? "جاري النطق" : "استمع"}</span>
                    </button>
                  </div>

                  <p
                    dir="ltr"
                    onClick={() => playMessage(i, msg.en, msg.speaker)}
                    title="اضغط لسماع الجملة كاملة"
                    className="cursor-pointer text-[1.03rem] font-bold leading-relaxed text-slate-900 transition hover:text-indigo-600 dark:text-slate-100 dark:hover:text-indigo-300"
                  >
                    {msg.en}
                  </p>

                  <p
                    className={`border-t border-dashed border-slate-200/90 pt-2 text-sm text-slate-500 dark:border-slate-700/70 dark:text-slate-400 ${
                      !showTranslation ? "translation-blur" : ""
                    }`}
                  >
                    {msg.ar}
                  </p>
                </div>
              </div>
            );
          })}
        </div>

        {/* Bottom Dock */}
        <div className="flex items-center justify-between gap-3 border-t border-slate-200/80 bg-white px-4 py-3 dark:border-slate-800 dark:bg-[#0d1324] sm:px-5 sm:py-3.5">
          <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
            كل شخص يختار شخصية ({topic.roles.A.nameAr} أو {topic.roles.B.nameAr}) ويقرأ دوره
          </span>
          <button
            type="button"
            onClick={onNextTopic}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-bold text-white shadow-sm transition hover:bg-indigo-500 cursor-pointer"
          >
            <span>المحادثة التالية</span>
            <ArrowLeft className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}
