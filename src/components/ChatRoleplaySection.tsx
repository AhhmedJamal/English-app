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

function getInitial(name: string, fallback: string): string {
  const clean = name.trim();
  return clean ? clean[0].toUpperCase() : fallback;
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

  const [focusRole, setFocusRole] = useState<"ALL" | SpeakerRole>("ALL");
  const [hideFocusEnglish, setHideFocusEnglish] = useState(false);
  const [peekedIndices, setPeekedIndices] = useState<Set<number>>(new Set());

  const [listeningIdx, setListeningIdx] = useState<number | null>(null);
  const [pronResults, setPronResults] = useState<
    Record<number, PronunciationResult>
  >({});
  const stopMicRef = useRef<(() => void) | null>(null);

  const [recordingIdx, setRecordingIdx] = useState<number | null>(null);
  const [recordedAudioUrls, setRecordedAudioUrls] = useState<Record<number, string>>({});
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);

  const [roomModalOpen, setRoomModalOpen] = useState(false);
  const [room, setRoom] = useState<RoomData | null>(null);
  const [myRole, setMyRole] = useState<SpeakerRole>("A");
  const [joinCodeInput, setJoinCodeInput] = useState("");
  const [myNameInput, setMyNameInput] = useState("أحمد");
  const [copied, setCopied] = useState(false);

  const autoPlayRef = useRef(false);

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

  useEffect(() => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    const code = params.get("room");
    if (code) {
      setJoinCodeInput(code.toUpperCase());
      setRoomModalOpen(true);
    }
  }, []);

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
        onToast("تم حفظ التسجيل — يمكنك الاستماع لصوتك الآن");
      };
      mediaRecorderRef.current = recorder;
      recorder.start();
      setRecordingIdx(idx);
    } catch {
      onToast("يرجى السماح بصلاحية الميكروفون.");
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
        onToast(`تم إنشاء الغرفة ${data.room.code}`);
      }
    } catch {
      onToast("تعذر إنشاء الغرفة.");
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
      onToast(`تم الانضمام للغرفة ${data.room.code}`);
    } catch {
      onToast("تعذر الانضمام.");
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
    onToast("تم نسخ رابط الغرفة");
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
          onToast(`دقة النطق ${res.accuracy}%`);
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
        stopAutoPlay();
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
          if (autoPlayRef.current) setTimeout(playNext, 420);
          else setSpeakingMsgIdx(null);
        },
      });
    };
    playNext();
  };

  const total = topic.dialogue.length;

  return (
    <div className="flex flex-col gap-3.5">
      {/* Live Room Status Strip */}
      {room && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-blue-500/30 bg-blue-500/5 px-4 py-2.5 text-xs">
          <div className="flex flex-wrap items-center gap-3">
            <span className="inline-flex items-center gap-1.5 font-semibold text-blue-600 dark:text-blue-400">
              <span className="h-2 w-2 rounded-full bg-blue-600" />
              <span>غرفة {room.code}</span>
            </span>
            <span className="text-neutral-500">
              دورك: <strong className="text-neutral-900 dark:text-neutral-100">{topic.roles[myRole].nameAr}</strong>
            </span>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleCopyRoomLink}
              className="inline-flex items-center gap-1 rounded-md bg-blue-600 px-2.5 py-1 text-[11px] font-medium text-white hover:bg-blue-700 cursor-pointer"
            >
              {copied ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
              <span>{copied ? "تم النسخ" : "نسخ الرابط"}</span>
            </button>
            <button
              type="button"
              onClick={() => setRoom(null)}
              className="text-xs font-medium text-neutral-500 hover:text-neutral-900 dark:hover:text-neutral-200 cursor-pointer"
            >
              خروج
            </button>
          </div>
        </div>
      )}

      {/* Clean Modern Messaging Container */}
      <div className="card-surface overflow-hidden rounded-2xl">
        {/* Refined Chat Header Toolbar */}
        <div className="flex flex-col gap-3 border-b border-slate-200/80 px-4 py-3.5 dark:border-slate-800 sm:px-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1 font-bold text-slate-700 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200">
                <span className="grid h-4 w-4 place-items-center rounded-full bg-slate-200 text-[9px] font-bold text-slate-700 dark:bg-slate-700 dark:text-slate-100">
                  {getInitial(topic.roles.A.name, "A")}
                </span>
                <span>{topic.roles.A.nameAr}</span>
              </span>
              <span className="text-slate-300 dark:text-slate-700">×</span>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-blue-200/80 bg-blue-50/70 px-2.5 py-1 font-bold text-blue-700 dark:border-blue-900/60 dark:bg-blue-950/40 dark:text-blue-300">
                <span className="grid h-4 w-4 place-items-center rounded-full bg-blue-600 text-[9px] font-bold text-white">
                  {getInitial(topic.roles.B.name, "B")}
                </span>
                <span>{topic.roles.B.nameAr}</span>
              </span>
              <span className="text-[11px] font-medium text-slate-400">
                ({total} رسالة)
              </span>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setRoomModalOpen(true)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-neutral-200 bg-white px-3 py-1.5 text-xs font-medium text-neutral-700 transition hover:bg-neutral-50 dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-200 dark:hover:bg-neutral-800 cursor-pointer"
              >
                <Users className="h-3.5 w-3.5" />
                <span>غرفة مع صديق</span>
              </button>

              <button
                type="button"
                onClick={handleAutoPlayFull}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition cursor-pointer ${
                  isAutoPlaying
                    ? "bg-red-600 text-white"
                    : "bg-blue-600 text-white hover:bg-blue-700"
                }`}
              >
                {isAutoPlaying ? (
                  <>
                    <Square className="h-3 w-3 fill-current" />
                    <span>إيقاف</span>
                  </>
                ) : (
                  <>
                    <Play className="h-3 w-3 fill-current" />
                    <span>استمع للكل</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Slim Role Focus + Peek Bar */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-neutral-100 pt-2.5 dark:border-neutral-800/80">
            <div className="flex items-center gap-1 text-xs">
              <span className="ml-1 text-[11px] text-neutral-400">الدور:</span>
              <button
                type="button"
                onClick={() => setFocusRole("ALL")}
                className={`rounded-md px-2.5 py-1 text-xs font-medium transition cursor-pointer ${
                  focusRole === "ALL"
                    ? "bg-neutral-900 text-white dark:bg-neutral-100 dark:text-neutral-900"
                    : "text-neutral-500 hover:bg-neutral-100 dark:hover:bg-neutral-800"
                }`}
              >
                الكل
              </button>
              <button
                type="button"
                onClick={() => setFocusRole("A")}
                className={`rounded-md px-2.5 py-1 text-xs font-medium transition cursor-pointer ${
                  focusRole === "A"
                    ? "bg-neutral-900 text-white dark:bg-neutral-100 dark:text-neutral-900"
                    : "text-neutral-500 hover:bg-neutral-100 dark:hover:bg-neutral-800"
                }`}
              >
                {topic.roles.A.nameAr}
              </button>
              <button
                type="button"
                onClick={() => setFocusRole("B")}
                className={`rounded-md px-2.5 py-1 text-xs font-medium transition cursor-pointer ${
                  focusRole === "B"
                    ? "bg-blue-600 text-white"
                    : "text-neutral-500 hover:bg-neutral-100 dark:hover:bg-neutral-800"
                }`}
              >
                {topic.roles.B.nameAr}
              </button>
            </div>

            <button
              type="button"
              onClick={() => {
                setHideFocusEnglish((v) => !v);
                setPeekedIndices(new Set());
              }}
              className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium transition cursor-pointer ${
                hideFocusEnglish
                  ? "bg-neutral-900 text-white dark:bg-neutral-100 dark:text-neutral-900"
                  : "text-neutral-500 hover:bg-neutral-100 dark:hover:bg-neutral-800"
              }`}
            >
              {hideFocusEnglish ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
              <span>{hideFocusEnglish ? "إظهار النص" : "إخفاء للتسميع"}</span>
            </button>
          </div>
        </div>

        {/* Clean Messaging Feed */}
        <div className="flex max-h-[65vh] min-h-[380px] flex-col gap-4 overflow-y-auto bg-[#f6f7fa] p-4 dark:bg-[#0d1016] sm:max-h-[620px] sm:p-6">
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
                className={`animate-fade-up flex max-w-[92%] items-start gap-2.5 transition-opacity sm:max-w-[76%] ${
                  msg.speaker === "A"
                    ? "self-start flex-row"
                    : "self-end flex-row-reverse"
                } ${isDimmed ? "opacity-40 hover:opacity-90" : "opacity-100"}`}
              >
                {/* Crisp Typographic Monogram Avatar — zero emojis */}
                <div
                  title={role.nameAr}
                  className={`mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-full text-[11px] font-bold sm:h-8 sm:w-8 ${
                    msg.speaker === "A"
                      ? "border border-neutral-200 bg-white text-neutral-700 dark:border-neutral-700 dark:bg-neutral-800 dark:text-neutral-200"
                      : "bg-blue-600 text-white"
                  }`}
                >
                  {getInitial(role.name, msg.speaker)}
                </div>

                {/* Message Bubble */}
                <div
                  className={`flex flex-col gap-2 rounded-2xl border px-4 py-3.5 shadow-2xs transition ${
                    msg.speaker === "A"
                      ? "rounded-tr-sm border-slate-200/90 bg-white dark:border-slate-800 dark:bg-[#151921]"
                      : "rounded-tl-sm border-blue-200/80 bg-[#eff6ff] dark:border-blue-900/50 dark:bg-[#131f38]"
                  } ${
                    isSpeaking || isListening || isRecording || isRoomActive
                      ? "ring-2 ring-blue-500/80 shadow-md"
                      : ""
                  }`}
                >
                  <div className="flex items-center justify-between gap-4">
                    <div className="flex items-center gap-1.5">
                      <span
                        className={`text-[11px] font-bold ${
                          msg.speaker === "A"
                            ? "text-slate-600 dark:text-slate-300"
                            : "text-blue-700 dark:text-blue-400"
                        }`}
                      >
                        {role.nameAr}
                      </span>
                      <span dir="ltr" className="font-mono text-[10px] text-slate-400">
                        #{i + 1}
                      </span>
                      {isRecording && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-red-500/15 px-2 py-0.5 text-[10px] font-bold text-red-600 dark:text-red-400">
                          <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-red-600" />
                          <span>جاري التسجيل</span>
                        </span>
                      )}
                    </div>

                    {/* Quiet Compact Icon Controls */}
                    <div className="flex items-center gap-0.5">
                      <button
                        type="button"
                        onClick={() => playMessage(i, msg.en, msg.speaker)}
                        title="استمع للجملة"
                        className={`grid h-7 w-7 place-items-center rounded-md transition cursor-pointer ${
                          isSpeaking
                            ? "bg-blue-600 text-white"
                            : "text-neutral-400 hover:bg-neutral-100 hover:text-neutral-900 dark:hover:bg-neutral-800 dark:hover:text-neutral-100"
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
                      </button>

                      <button
                        type="button"
                        onClick={() => handleMicCheck(i, msg.en)}
                        title="اختبر نطقك بالميكروفون"
                        className={`grid h-7 w-7 place-items-center rounded-md transition cursor-pointer ${
                          isListening
                            ? "bg-red-600 text-white"
                            : "text-neutral-400 hover:bg-neutral-100 hover:text-neutral-900 dark:hover:bg-neutral-800 dark:hover:text-neutral-100"
                        }`}
                      >
                        <Mic className="h-3.5 w-3.5" />
                      </button>

                      <button
                        type="button"
                        onClick={() => handleToggleVoiceRecord(i)}
                        title={isRecording ? "إيقاف التسجيل" : "سجّل صوتك"}
                        className={`grid h-7 w-7 place-items-center rounded-md transition cursor-pointer ${
                          isRecording
                            ? "bg-amber-600 text-white"
                            : "text-neutral-400 hover:bg-neutral-100 hover:text-neutral-900 dark:hover:bg-neutral-800 dark:hover:text-neutral-100"
                        }`}
                      >
                        <Radio className="h-3.5 w-3.5" />
                      </button>

                      {recordedUrl && (
                        <button
                          type="button"
                          onClick={() => playRecordedVoice(recordedUrl)}
                          title="استمع لتسجيلك"
                          className="grid h-7 w-7 place-items-center rounded-md bg-amber-500/15 text-amber-600 hover:bg-amber-500 hover:text-white dark:text-amber-400 cursor-pointer"
                        >
                          <Headphones className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>
                  </div>

                  {shouldBlurEnglish ? (
                    <p
                      dir="ltr"
                      onClick={() => setPeekedIndices((prev) => new Set(prev).add(i))}
                      title="اضغط لكشف الجملة"
                      className="cursor-pointer select-none text-[15px] font-semibold leading-relaxed blur-[6px]"
                    >
                      {msg.en}
                    </p>
                  ) : (
                    <p
                      dir="ltr"
                      onClick={() => playMessage(i, msg.en, msg.speaker)}
                      className="cursor-pointer text-[15px] font-semibold leading-relaxed text-neutral-900 transition hover:text-blue-600 dark:text-neutral-50 dark:hover:text-blue-400"
                    >
                      {msg.en}
                    </p>
                  )}

                  <p
                    className={`text-[13px] leading-relaxed text-neutral-500 dark:text-neutral-400 ${
                      !showTranslation ? "translation-blur" : ""
                    }`}
                  >
                    {msg.ar}
                  </p>

                  {pron && (
                    <div className="mt-0.5 flex flex-wrap items-center justify-between gap-2 rounded-lg bg-neutral-100/80 px-2.5 py-1.5 text-xs dark:bg-neutral-900">
                      <div dir="ltr" className="flex flex-wrap gap-1 font-medium">
                        {pron.words.map((wr, wi) => (
                          <span
                            key={wi}
                            className={
                              wr.matched
                                ? "text-emerald-600 dark:text-emerald-400"
                                : "text-red-500 underline"
                            }
                          >
                            {wr.word}
                          </span>
                        ))}
                      </div>
                      <span className="font-semibold text-neutral-600 dark:text-neutral-300">
                        {pron.accuracy}%
                      </span>
                    </div>
                  )}

                  {isRoomActive && i + 1 < total && (
                    <button
                      type="button"
                      onClick={() => syncRoomTurn(i + 1)}
                      className="mt-1 self-end rounded-md bg-blue-600 px-2.5 py-1 text-[11px] font-medium text-white hover:bg-blue-700 cursor-pointer"
                    >
                      الدور التالي
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Quiet Footer */}
        <div className="flex items-center justify-between gap-3 border-t border-neutral-200 px-4 py-3 dark:border-neutral-800 sm:px-5">
          <span className="text-xs text-neutral-400">
            اضغط على أي جملة للاستماع، أو استخدم الميكروفون لاختبار نطقك
          </span>
          <button
            type="button"
            onClick={onNextTopic}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-neutral-200 bg-white px-3 py-1.5 text-xs font-medium text-neutral-700 transition hover:bg-neutral-50 dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-200 dark:hover:bg-neutral-800 cursor-pointer"
          >
            <span>الموقف التالي</span>
            <ArrowLeft className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Online Room Modal */}
      {roomModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            onClick={() => setRoomModalOpen(false)}
            className="fixed inset-0 bg-black/50 backdrop-blur-[2px]"
          />
          <div className="animate-fade-up relative z-10 w-full max-w-sm rounded-xl border border-neutral-200 bg-white p-5 shadow-2xl dark:border-neutral-800 dark:bg-[#141414]">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-sm font-bold">غرفة تدريب مع صديق</h3>
              <button
                type="button"
                onClick={() => setRoomModalOpen(false)}
                className="grid h-7 w-7 place-items-center rounded-md text-neutral-400 hover:bg-neutral-100 dark:hover:bg-neutral-800 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="flex flex-col gap-3.5">
              <div>
                <label className="mb-1 block text-xs font-medium text-neutral-500">
                  اسمك
                </label>
                <input
                  type="text"
                  value={myNameInput}
                  onChange={(e) => setMyNameInput(e.target.value)}
                  className="w-full rounded-lg border border-neutral-200 bg-white px-3 py-2 text-sm outline-none focus:border-neutral-400 dark:border-neutral-800 dark:bg-neutral-900"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-neutral-500">
                  شخصيتك
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {(["A", "B"] as SpeakerRole[]).map((r) => (
                    <button
                      key={r}
                      type="button"
                      onClick={() => setMyRole(r)}
                      className={`rounded-lg border py-2 text-xs font-medium transition cursor-pointer ${
                        myRole === r
                          ? "border-blue-600 bg-blue-600/10 text-blue-600 dark:text-blue-400"
                          : "border-neutral-200 text-neutral-600 dark:border-neutral-800 dark:text-neutral-300"
                      }`}
                    >
                      {topic.roles[r].nameAr}
                    </button>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={handleCreateRoom}
                  className="mt-2.5 w-full rounded-lg bg-blue-600 py-2 text-xs font-medium text-white hover:bg-blue-700 cursor-pointer"
                >
                  إنشاء غرفة
                </button>
              </div>

              <div className="border-t border-neutral-200 pt-3.5 dark:border-neutral-800">
                <label className="mb-1.5 block text-xs font-medium text-neutral-500">
                  أو انضم بكود غرفة
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    dir="ltr"
                    value={joinCodeInput}
                    onChange={(e) => setJoinCodeInput(e.target.value.toUpperCase())}
                    placeholder="SD-1234"
                    className="flex-1 rounded-lg border border-neutral-200 bg-white px-3 py-2 text-center font-mono text-xs font-semibold uppercase outline-none dark:border-neutral-800 dark:bg-neutral-900"
                  />
                  <button
                    type="button"
                    onClick={handleJoinRoom}
                    className="rounded-lg bg-neutral-900 px-4 py-2 text-xs font-medium text-white hover:bg-neutral-800 dark:bg-neutral-100 dark:text-neutral-900 cursor-pointer"
                  >
                    انضمام
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
