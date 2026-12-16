"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  ArrowLeft,
  Check,
  Copy,
  Eye,
  EyeOff,
  Headphones,
  Mic,
  Play,
  Radio,
  Square,
  Users,
  Volume2,
  X,
} from "lucide-react";
import { Scenario } from "@/data/scenarios";
import {
  AccentType,
  PronunciationResult,
  speakText,
  SpeakerRole,
  startPronunciationCheck,
  stopSpeech,
} from "@/lib/speech";

interface RoomData {
  code: string;
  topicId: string;
  activeIndex: number;
  players: { A?: string; B?: string };
}

interface ChatRoleplaySectionProps {
  topic: Scenario;
  showTranslation: boolean;
  speechRate: number;
  accent: AccentType;
  onSelectTopic: (id: string) => void;
  onNextTopic: () => void;
  onActivityCompleted: (points?: number, xp?: number) => void;
  onToast: (msg: string) => void;
}

export function ChatRoleplaySection({
  topic,
  showTranslation,
  speechRate,
  accent,
  onSelectTopic,
  onNextTopic,
  onActivityCompleted,
  onToast,
}: ChatRoleplaySectionProps) {
  const [isAutoPlaying, setIsAutoPlaying] = useState(false);
  const [speakingMsgIdx, setSpeakingMsgIdx] = useState<number | null>(null);

  // Compact Role Focus & Shadowing Peek Mode
  const [focusRole, setFocusRole] = useState<"ALL" | SpeakerRole>("ALL");
  const [hideFocusEnglish, setHideFocusEnglish] = useState(false);
  const [peekedIndices, setPeekedIndices] = useState<Set<number>>(new Set());

  // Mic Pronunciation Checker per message
  const [listeningIdx, setListeningIdx] = useState<number | null>(null);
  const [pronResults, setPronResults] = useState<
    Record<number, PronunciationResult>
  >({});
  const stopMicRef = useRef<(() => void) | null>(null);

  // Voice Shadowing Recorder (Record & Listen to yourself!)
  const [recordingIdx, setRecordingIdx] = useState<number | null>(null);
  const [recordedAudioUrls, setRecordedAudioUrls] = useState<Record<number, string>>({});
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);

  // Online Room Modal & Sync State
  const [roomModalOpen, setRoomModalOpen] = useState(false);
  const [room, setRoom] = useState<RoomData | null>(null);
  const [myRole, setMyRole] = useState<SpeakerRole>("A");
  const [joinCodeInput, setJoinCodeInput] = useState("");
  const [myNameInput, setMyNameInput] = useState("أحمد");
  const [copied, setCopied] = useState(false);

  const autoPlayRef = useRef(false);
  const feedRef = useRef<HTMLDivElement | null>(null);

  const stopAutoPlay = () => {
    autoPlayRef.current = false;
    setIsAutoPlaying(false);
    setSpeakingMsgIdx(null);
    stopSpeech();
  };

  const stopVoiceRecording = () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== "inactive") {
      mediaRecorderRef.current.stop();
    }
    setRecordingIdx(null);
  };

  useEffect(() => {
    stopAutoPlay();
    stopVoiceRecording();
    setListeningIdx(null);
    setPronResults({});
    setPeekedIndices(new Set());
    setRecordedAudioUrls({});
    stopMicRef.current?.();
  }, [topic.id]);

  // Check URL ?room=SD-XXXX on mount
  useEffect(() => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    const code = params.get("room");
    if (code) {
      setJoinCodeInput(code.toUpperCase());
      setRoomModalOpen(true);
    }
  }, []);

  // Poll active online room every 2 seconds
  useEffect(() => {
    if (!room) return;
    const interval = setInterval(async () => {
      try {
        const res = await fetch(`/api/rooms?code=${encodeURIComponent(room.code)}`);
        if (!res.ok) return;
        const data = await res.json();
        if (data.room) {
          setRoom(data.room);
          if (data.room.topicId && data.room.topicId !== topic.id) {
            onSelectTopic(data.room.topicId);
          }
        }
      } catch {
        // ignore
      }
    }, 2000);
    return () => clearInterval(interval);
  }, [room?.code, topic.id]);

  const handleToggleVoiceRecord = async (idx: number) => {
    stopAutoPlay();
    if (recordingIdx === idx) {
      stopVoiceRecording();
      return;
    }
    stopVoiceRecording();

    if (typeof navigator === "undefined" || !navigator.mediaDevices?.getUserMedia) {
      onToast("المتصفح لا يدعم تسجيل الصوت.");
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      audioChunksRef.current = [];

      recorder.ondataavailable = (ev) => {
        if (ev.data.size > 0) audioChunksRef.current.push(ev.data);
      };

      recorder.onstop = () => {
        const blob = new Blob(audioChunksRef.current, { type: "audio/webm" });
        const url = URL.createObjectURL(blob);
        setRecordedAudioUrls((prev) => ({ ...prev, [idx]: url }));
        stream.getTracks().forEach((t) => t.stop());
        setRecordingIdx(null);
        onActivityCompleted(1, 10);
        onToast("تم حفظ تسجيلك — اضغط «اسمع صوتك» للمقارنة! 🎧");
      };

      mediaRecorderRef.current = recorder;
      recorder.start();
      setRecordingIdx(idx);
    } catch {
      onToast("يرجى السماح بصلاحية الميكروفون لتسجيل صوتك.");
    }
  };

  const playRecordedVoice = (url: string) => {
    stopAutoPlay();
    const audio = new Audio(url);
    audio.play().catch(() => onToast("تعذر تشغيل التسجيل."));
  };

  const handleCreateRoom = async () => {
    try {
      const res = await fetch("/api/rooms", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "create",
          topicId: topic.id,
          role: myRole,
          playerName: myNameInput || "اللاعب 1",
        }),
      });
      const data = await res.json();
      if (data.room) {
        setRoom(data.room);
        setFocusRole(myRole);
        setRoomModalOpen(false);
        onToast(`تم إنشاء الغرفة ${data.room.code} — شارك الكود مع صاحبك!`);
      }
    } catch {
      onToast("تعذر إنشاء الغرفة، حاول مرة أخرى.");
    }
  };

  const handleJoinRoom = async () => {
    const code = joinCodeInput.trim().toUpperCase();
    if (!code) return;
    try {
      const res = await fetch("/api/rooms", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "join",
          code,
          playerName: myNameInput || "اللاعب 2",
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        onToast(data.error || "الغرفة غير موجودة");
        return;
      }
      setRoom(data.room);
      if (data.assignedRole) {
        setMyRole(data.assignedRole);
        setFocusRole(data.assignedRole);
      }
      if (data.room.topicId && data.room.topicId !== topic.id) {
        onSelectTopic(data.room.topicId);
      }
      setRoomModalOpen(false);
      onToast(`انضممت للغرفة ${data.room.code} بنجاح!`);
    } catch {
      onToast("تعذر الانضمام للغرفة.");
    }
  };

  const syncRoomTurn = async (nextIndex: number) => {
    if (!room) return;
    try {
      const res = await fetch("/api/rooms", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "update",
          code: room.code,
          activeIndex: nextIndex,
          topicId: topic.id,
        }),
      });
      const data = await res.json();
      if (data.room) setRoom(data.room);
    } catch {
      // ignore
    }
  };

  const handleCopyRoomLink = () => {
    if (!room || typeof window === "undefined") return;
    const url = `${window.location.origin}/?room=${room.code}`;
    navigator.clipboard?.writeText(url);
    setCopied(true);
    onToast("تم نسخ رابط الغرفة!");
    setTimeout(() => setCopied(false), 2000);
  };

  const playMessage = (idx: number, text: string, speaker: SpeakerRole) => {
    stopAutoPlay();
    setSpeakingMsgIdx(idx);
    speakText(text, {
      speaker,
      rate: speechRate,
      accent,
      onEnd: () => {
        setSpeakingMsgIdx((curr) => (curr === idx ? null : curr));
      },
    });
  };

  const handleMicCheck = (idx: number, sentence: string) => {
    stopAutoPlay();
    if (listeningIdx === idx) {
      stopMicRef.current?.();
      setListeningIdx(null);
      return;
    }
    stopMicRef.current?.();
    setListeningIdx(idx);
    stopMicRef.current = startPronunciationCheck(sentence, accent, {
      onResult: (res) => {
        setPronResults((prev) => ({ ...prev, [idx]: res }));
        if (res.accuracy >= 70) {
          onActivityCompleted(1, 15);
          onToast(`ممتاز! دقة النطق ${res.accuracy}% (+15 XP) 🎤`);
          if (room && room.activeIndex === idx && idx + 1 < topic.dialogue.length) {
            syncRoomTurn(idx + 1);
          }
        }
      },
      onError: (msg) => onToast(msg),
      onEnd: () => setListeningIdx(null),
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
        accent,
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
      {/* Live Room Active Banner */}
      {room && (
        <div className="animate-pop-in flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-emerald-500/35 bg-emerald-500/10 px-4 py-3 text-xs">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="inline-flex items-center gap-1.5 font-extrabold text-emerald-700 dark:text-emerald-300">
              <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-500" />
              <span>غرفة لايف: {room.code}</span>
            </span>
            <span className="rounded-lg bg-white/80 px-2 py-0.5 font-bold text-zinc-700 dark:bg-zinc-900 dark:text-zinc-200">
              دورك: {topic.roles[myRole].nameAr}
            </span>
            <span className="text-zinc-600 dark:text-zinc-300">
              {room.players.A || "بانتظار A"} vs {room.players.B || "بانتظار B"}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleCopyRoomLink}
              className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-3 py-1.5 font-bold text-white hover:bg-emerald-500 cursor-pointer"
            >
              {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
              <span>{copied ? "تم النسخ" : "نسخ الرابط"}</span>
            </button>
            <button
              type="button"
              onClick={() => setRoom(null)}
              className="rounded-lg border border-zinc-300 bg-white px-2.5 py-1.5 font-bold text-zinc-600 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-300 cursor-pointer"
            >
              خروج
            </button>
          </div>
        </div>
      )}

      {/* Pro Messaging Studio Shell */}
      <div className="pro-card overflow-hidden rounded-3xl">
        {/* Chat Header */}
        <div className="flex flex-col gap-3 border-b border-zinc-200/80 px-4 py-3.5 dark:border-zinc-800 sm:px-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="flex items-center -space-x-2 space-x-reverse">
                <div className="grid h-9 w-9 place-items-center rounded-full border-2 border-white bg-zinc-100 text-base shadow-xs dark:border-[#121216] dark:bg-zinc-800">
                  {topic.roles.A.avatar}
                </div>
                <div className="grid h-9 w-9 place-items-center rounded-full border-2 border-white bg-emerald-50 text-base shadow-xs dark:border-[#121216] dark:bg-emerald-950">
                  {topic.roles.B.avatar}
                </div>
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h4 className="text-sm font-extrabold text-zinc-900 dark:text-white">
                    {topic.titleAr}
                  </h4>
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/10 px-2 py-0.5 text-[10px] font-bold text-emerald-600 dark:text-emerald-400">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                    <span>{total} رسائل</span>
                  </span>
                </div>
                <p className="text-xs text-zinc-500 dark:text-zinc-400">
                  {topic.roles.A.nameAr} و{topic.roles.B.nameAr}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setRoomModalOpen(true)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2 text-xs font-bold text-zinc-700 transition hover:border-emerald-500 hover:text-emerald-600 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-200 cursor-pointer"
              >
                <Users className="h-3.5 w-3.5 text-emerald-500" />
                <span>غرفة مع صديق</span>
              </button>

              <button
                type="button"
                onClick={handleAutoPlayFull}
                className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition cursor-pointer ${
                  isAutoPlaying
                    ? "bg-rose-500/10 text-rose-600 ring-1 ring-rose-500/30 dark:text-rose-400"
                    : "bg-emerald-600 text-white shadow-xs hover:bg-emerald-500"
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

          {/* Slim Inline Role Focus & Shadowing Strip */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-zinc-100 pt-2.5 dark:border-zinc-800/80">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-[11px] font-bold text-zinc-400">تركيز على:</span>
              <button
                type="button"
                onClick={() => setFocusRole("ALL")}
                className={`rounded-lg px-2.5 py-1 text-[11px] font-bold transition cursor-pointer ${
                  focusRole === "ALL"
                    ? "bg-zinc-900 text-white dark:bg-white dark:text-zinc-900"
                    : "bg-zinc-100 text-zinc-600 hover:bg-zinc-200 dark:bg-zinc-900 dark:text-zinc-400"
                }`}
              >
                الكل
              </button>
              <button
                type="button"
                onClick={() => setFocusRole("A")}
                className={`rounded-lg px-2.5 py-1 text-[11px] font-bold transition cursor-pointer ${
                  focusRole === "A"
                    ? "bg-zinc-900 text-white dark:bg-white dark:text-zinc-900"
                    : "bg-zinc-100 text-zinc-600 hover:bg-zinc-200 dark:bg-zinc-900 dark:text-zinc-400"
                }`}
              >
                {topic.roles.A.avatar} {topic.roles.A.nameAr}
              </button>
              <button
                type="button"
                onClick={() => setFocusRole("B")}
                className={`rounded-lg px-2.5 py-1 text-[11px] font-bold transition cursor-pointer ${
                  focusRole === "B"
                    ? "bg-emerald-600 text-white"
                    : "bg-zinc-100 text-zinc-600 hover:bg-zinc-200 dark:bg-zinc-900 dark:text-zinc-400"
                }`}
              >
                {topic.roles.B.avatar} {topic.roles.B.nameAr}
              </button>
            </div>

            <button
              type="button"
              onClick={() => {
                setHideFocusEnglish((v) => !v);
                setPeekedIndices(new Set());
              }}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-[11px] font-bold transition cursor-pointer ${
                hideFocusEnglish
                  ? "border-amber-500/40 bg-amber-500/10 text-amber-700 dark:text-amber-400"
                  : "border-zinc-200 bg-zinc-50 text-zinc-600 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400"
              }`}
            >
              {hideFocusEnglish ? <EyeOff className="h-3 w-3" /> : <Eye className="h-3 w-3" />}
              <span>{hideFocusEnglish ? "وضع التسميع مفعّل" : "إخفاء الإنجليزي للتسميع"}</span>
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
            const isListening = listeningIdx === i;
            const isRecording = recordingIdx === i;
            const recordedUrl = recordedAudioUrls[i];
            const isRoomActive = room && room.activeIndex === i;
            const pron = pronResults[i];

            const isDimmed = focusRole !== "ALL" && focusRole !== msg.speaker;
            const shouldBlurEnglish =
              hideFocusEnglish &&
              (focusRole === "ALL" || focusRole === msg.speaker) &&
              !peekedIndices.has(i);

            return (
              <div
                key={`${topic.id}-msg-${i}`}
                className={`animate-pop-in flex max-w-[94%] items-end gap-2 transition-opacity sm:max-w-[78%] sm:gap-3 ${
                  msg.speaker === "A"
                    ? "self-start flex-row"
                    : "self-end flex-row-reverse"
                } ${isDimmed ? "opacity-45 hover:opacity-95" : "opacity-100"}`}
              >
                <div
                  title={role.nameAr}
                  className="grid h-7 w-7 shrink-0 place-items-center rounded-full border border-zinc-200 bg-white text-sm shadow-xs dark:border-zinc-700 dark:bg-zinc-800 sm:h-9 sm:w-9 sm:text-base"
                >
                  {role.avatar}
                </div>

                <div
                  className={`flex flex-col gap-1.5 rounded-2xl border px-3.5 py-3 transition-all sm:gap-2 sm:px-4 sm:py-3.5 ${
                    msg.speaker === "A"
                      ? "rounded-br-sm border-zinc-200/90 bg-white shadow-xs dark:border-zinc-800 dark:bg-[#17171d]"
                      : "rounded-bl-sm border-emerald-200/80 bg-emerald-50/90 shadow-xs dark:border-emerald-500/25 dark:bg-emerald-950/45"
                  } ${
                    isSpeaking || isListening || isRecording || isRoomActive
                      ? "ring-2 ring-emerald-500 shadow-md shadow-emerald-500/15"
                      : ""
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5">
                      <span
                        className={`text-[11px] font-extrabold ${
                          msg.speaker === "A"
                            ? "text-zinc-800 dark:text-zinc-200"
                            : "text-emerald-700 dark:text-emerald-400"
                        }`}
                      >
                        {role.nameAr}
                      </span>
                      <span dir="ltr" className="text-[10px] font-semibold text-zinc-400">
                        ({role.name})
                      </span>
                      {isRoomActive && (
                        <span className="rounded-full bg-emerald-600 px-2 py-0.5 text-[10px] font-bold text-white">
                          الدور الحالي
                        </span>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5">
                      {/* Voice Shadowing Record / Playback */}
                      <button
                        type="button"
                        onClick={() => handleToggleVoiceRecord(i)}
                        title={isRecording ? "إيقاف التسجيل" : "سجّل صوتك واسمعه"}
                        className={`inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-bold transition cursor-pointer ${
                          isRecording
                            ? "animate-pulse bg-amber-600 text-white"
                            : "bg-zinc-100 text-zinc-600 hover:bg-amber-500 hover:text-white dark:bg-zinc-800/90 dark:text-zinc-300"
                        }`}
                      >
                        <Radio className="h-3.5 w-3.5" />
                        <span className="hidden sm:inline">
                          {isRecording ? "إيقاف" : "سجّل"}
                        </span>
                      </button>

                      {recordedUrl && (
                        <button
                          type="button"
                          onClick={() => playRecordedVoice(recordedUrl)}
                          title="اسمع تسجيل صوتك"
                          className="inline-flex items-center gap-1 rounded-lg bg-amber-500/15 px-2 py-1 text-[11px] font-bold text-amber-700 hover:bg-amber-500 hover:text-white dark:text-amber-300 cursor-pointer"
                        >
                          <Headphones className="h-3.5 w-3.5" />
                          <span className="hidden sm:inline">صوتك</span>
                        </button>
                      )}

                      {/* Mic Pronunciation Score */}
                      <button
                        type="button"
                        onClick={() => handleMicCheck(i, msg.en)}
                        title="اختبر دقة نطقك بالميكروفون"
                        className={`inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-bold transition cursor-pointer ${
                          isListening
                            ? "animate-pulse bg-rose-600 text-white"
                            : "bg-zinc-100 text-zinc-600 hover:bg-rose-500 hover:text-white dark:bg-zinc-800/90 dark:text-zinc-300"
                        }`}
                      >
                        <Mic className="h-3.5 w-3.5" />
                        <span className="hidden sm:inline">
                          {isListening ? "تكلم..." : "انطق"}
                        </span>
                      </button>

                      {/* Native Audio */}
                      <button
                        type="button"
                        onClick={() => playMessage(i, msg.en, msg.speaker)}
                        className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-[11px] font-bold transition cursor-pointer ${
                          isSpeaking
                            ? "bg-emerald-600 text-white shadow-sm shadow-emerald-500/30"
                            : "bg-zinc-100 text-zinc-700 hover:bg-emerald-600 hover:text-white dark:bg-zinc-800/90 dark:text-zinc-200 dark:hover:bg-emerald-600"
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
                  </div>

                  {shouldBlurEnglish ? (
                    <p
                      dir="ltr"
                      onClick={() =>
                        setPeekedIndices((prev) => new Set(prev).add(i))
                      }
                      title="اضغط لكشف الجملة الإنجليزية"
                      className="cursor-pointer select-none text-[1.03rem] font-bold leading-relaxed blur-[7px]"
                    >
                      {msg.en}
                    </p>
                  ) : (
                    <p
                      dir="ltr"
                      onClick={() => playMessage(i, msg.en, msg.speaker)}
                      title="اضغط لسماع الجملة كاملة"
                      className="cursor-pointer text-[1.03rem] font-bold leading-relaxed text-zinc-900 transition hover:text-emerald-600 dark:text-zinc-100 dark:hover:text-emerald-300"
                    >
                      {msg.en}
                    </p>
                  )}

                  <p
                    className={`border-t border-dashed border-zinc-200/90 pt-2 text-sm text-zinc-500 dark:border-zinc-700/70 dark:text-zinc-400 ${
                      !showTranslation ? "translation-blur" : ""
                    }`}
                  >
                    {msg.ar}
                  </p>

                  {/* Pronunciation Check Result */}
                  {pron && (
                    <div className="mt-1 flex flex-wrap items-center justify-between gap-2 rounded-xl bg-zinc-100/90 px-3 py-2 text-xs dark:bg-zinc-900/80">
                      <div dir="ltr" className="flex flex-wrap gap-1 font-bold">
                        {pron.words.map((wr, wi) => (
                          <span
                            key={wi}
                            className={
                              wr.matched
                                ? "text-emerald-600 dark:text-emerald-400"
                                : "text-rose-500 underline decoration-wavy"
                            }
                          >
                            {wr.word}
                          </span>
                        ))}
                      </div>
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10px] font-extrabold ${
                          pron.accuracy >= 75
                            ? "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400"
                            : "bg-amber-500/15 text-amber-600 dark:text-amber-400"
                        }`}
                      >
                        دقة {pron.accuracy}%
                      </span>
                    </div>
                  )}

                  {isRoomActive && i + 1 < total && (
                    <button
                      type="button"
                      onClick={() => syncRoomTurn(i + 1)}
                      className="mt-1 self-end rounded-lg bg-emerald-600 px-3 py-1 text-[11px] font-bold text-white hover:bg-emerald-500 cursor-pointer"
                    >
                      خلصت دوري • الرسالة التالية ←
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Bottom Dock */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-zinc-200/80 bg-white px-4 py-3 dark:border-zinc-800 dark:bg-[#121216] sm:px-5 sm:py-3.5">
          <span className="text-xs font-semibold text-zinc-500 dark:text-zinc-400">
            نصيحة: اضغط «سجّل» ثم «صوتك» لمقارنة نطقك بالصوت الأصلي!
          </span>
          <button
            type="button"
            onClick={onNextTopic}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white shadow-sm transition hover:bg-emerald-500 cursor-pointer"
          >
            <span>المحادثة التالية</span>
            <ArrowLeft className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Online Multiplayer Room Modal */}
      {roomModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            onClick={() => setRoomModalOpen(false)}
            className="fixed inset-0 bg-zinc-950/65 backdrop-blur-xs"
          />
          <div className="pro-card animate-pop-in relative z-10 w-full max-w-md rounded-3xl p-6">
            <div className="mb-4 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Users className="h-5 w-5 text-emerald-500" />
                <h3 className="text-base font-extrabold">
                  غرفة تدريب أونلاين مع صديق
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setRoomModalOpen(false)}
                className="grid h-8 w-8 place-items-center rounded-lg bg-zinc-100 text-zinc-500 dark:bg-zinc-800 dark:text-zinc-300 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="flex flex-col gap-4">
              <div>
                <label className="mb-1 block text-xs font-bold text-zinc-500">
                  اسمك
                </label>
                <input
                  type="text"
                  value={myNameInput}
                  onChange={(e) => setMyNameInput(e.target.value)}
                  className="w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2 text-sm font-bold outline-none focus:border-emerald-500 dark:border-zinc-700 dark:bg-zinc-900"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-bold text-zinc-500">
                  اختار شخصيتك لإنشاء غرفة جديدة
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {(["A", "B"] as SpeakerRole[]).map((r) => (
                    <button
                      key={r}
                      type="button"
                      onClick={() => setMyRole(r)}
                      className={`flex items-center justify-center gap-2 rounded-xl border p-2.5 text-xs font-bold transition cursor-pointer ${
                        myRole === r
                          ? "border-emerald-600 bg-emerald-500/10 text-emerald-600 dark:text-emerald-300"
                          : "border-zinc-200 bg-zinc-50 text-zinc-600 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300"
                      }`}
                    >
                      <span>{topic.roles[r].avatar}</span>
                      <span>{topic.roles[r].nameAr}</span>
                    </button>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={handleCreateRoom}
                  className="mt-2.5 w-full rounded-xl bg-emerald-600 py-2.5 text-sm font-bold text-white hover:bg-emerald-500 cursor-pointer"
                >
                  إنشاء غرفة جديدة
                </button>
              </div>

              <div className="relative my-1 flex items-center justify-center">
                <div className="w-full border-t border-zinc-200 dark:border-zinc-800" />
                <span className="absolute bg-white px-3 text-xs font-bold text-zinc-400 dark:bg-[#121216]">
                  أو انضم لغرفة صديقك
                </span>
              </div>

              <div className="flex gap-2">
                <input
                  type="text"
                  dir="ltr"
                  value={joinCodeInput}
                  onChange={(e) => setJoinCodeInput(e.target.value.toUpperCase())}
                  placeholder="SD-1234"
                  className="flex-1 rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2 text-center font-mono text-sm font-bold uppercase outline-none focus:border-emerald-500 dark:border-zinc-700 dark:bg-zinc-900"
                />
                <button
                  type="button"
                  onClick={handleJoinRoom}
                  className="rounded-xl bg-zinc-900 px-5 py-2 text-sm font-bold text-white hover:bg-zinc-800 dark:bg-white dark:text-zinc-900 cursor-pointer"
                >
                  انضمام
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
