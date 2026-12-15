"use client";

export type SpeakerRole = "A" | "B";
export type AccentType = "en-US" | "en-GB";

let cachedVoices: SpeechSynthesisVoice[] = [];

function getEnglishVoices(): SpeechSynthesisVoice[] {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return [];
  const all = window.speechSynthesis.getVoices() || [];
  if (all.length > 0) {
    cachedVoices = all.filter((v) => v.lang && v.lang.toLowerCase().startsWith("en"));
  }
  return cachedVoices;
}

if (typeof window !== "undefined" && "speechSynthesis" in window) {
  getEnglishVoices();
  window.speechSynthesis.onvoiceschanged = () => {
    getEnglishVoices();
  };
}

export function stopSpeech(): void {
  if (typeof window !== "undefined" && "speechSynthesis" in window) {
    window.speechSynthesis.cancel();
  }
}

export function speakText(
  text: string,
  options?: {
    speaker?: SpeakerRole;
    rate?: number;
    accent?: AccentType;
    onEnd?: () => void;
  }
): void {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) {
    options?.onEnd?.();
    return;
  }

  const speaker = options?.speaker ?? "A";
  const rate = options?.rate ?? 0.95;
  const accent: AccentType = options?.accent ?? "en-US";

  window.speechSynthesis.cancel();
  const utter = new SpeechSynthesisUtterance(text);
  utter.lang = accent;
  utter.rate = rate;

  const voices = getEnglishVoices();
  if (voices.length > 0) {
    const accentPrefix = accent.toLowerCase();
    const matchingAccent = voices.filter((v) =>
      v.lang.toLowerCase().replace("_", "-").startsWith(accentPrefix)
    );
    const pool = matchingAccent.length > 0 ? matchingAccent : voices;

    const voiceA =
      pool.find((v) => /google|aria|jenny|libby|sonia|samantha/i.test(v.name)) ||
      pool[0];
    const voiceB =
      pool.find((v) => v !== voiceA && /guy|ryan|daniel|david|alex|george/i.test(v.name)) ||
      pool[Math.min(1, pool.length - 1)] ||
      voiceA;

    utter.voice = speaker === "A" ? voiceA : voiceB;
  }

  utter.pitch = speaker === "A" ? 1.03 : 0.92;

  if (options?.onEnd) {
    utter.onend = options.onEnd;
    utter.onerror = options.onEnd;
  }

  window.speechSynthesis.speak(utter);
}

// ---------------- Speech Recognition (Mic Pronunciation Check) ----------------
export interface PronunciationWordResult {
  word: string;
  matched: boolean;
}

export interface PronunciationResult {
  transcript: string;
  accuracy: number;
  words: PronunciationWordResult[];
}

function normalizeWord(w: string): string {
  return w.toLowerCase().replace(/[^a-z0-9']/g, "");
}

export function evaluatePronunciation(
  targetSentence: string,
  spokenTranscript: string
): PronunciationResult {
  const targetTokens = targetSentence.trim().split(/\s+/).filter(Boolean);
  const spokenSet = new Set(
    spokenTranscript
      .trim()
      .split(/\s+/)
      .map(normalizeWord)
      .filter(Boolean)
  );

  let matchedCount = 0;
  const words: PronunciationWordResult[] = targetTokens.map((token) => {
    const clean = normalizeWord(token);
    if (!clean) return { word: token, matched: true };
    const matched = spokenSet.has(clean);
    if (matched) matchedCount++;
    return { word: token, matched };
  });

  const countable = targetTokens.filter((t) => normalizeWord(t).length > 0).length;
  const accuracy = countable > 0 ? Math.round((matchedCount / countable) * 100) : 0;

  return {
    transcript: spokenTranscript,
    accuracy,
    words,
  };
}

interface BrowserSpeechRecognition {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  onresult: ((event: { results: { [index: number]: { [index: number]: { transcript: string } } } }) => void) | null;
  onerror: ((event: { error: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

export function isSpeechRecognitionSupported(): boolean {
  if (typeof window === "undefined") return false;
  const win = window as unknown as Record<string, unknown>;
  return Boolean(win.SpeechRecognition || win.webkitSpeechRecognition);
}

export function startPronunciationCheck(
  targetSentence: string,
  accent: AccentType,
  callbacks: {
    onResult: (result: PronunciationResult) => void;
    onError: (msg: string) => void;
    onEnd: () => void;
  }
): (() => void) | null {
  if (typeof window === "undefined") return null;
  const win = window as unknown as {
    SpeechRecognition?: new () => BrowserSpeechRecognition;
    webkitSpeechRecognition?: new () => BrowserSpeechRecognition;
  };
  const Rec = win.SpeechRecognition || win.webkitSpeechRecognition;
  if (!Rec) {
    callbacks.onError("المتصفح لا يدعم التعرف على الصوت (جرب Chrome أو Edge).");
    callbacks.onEnd();
    return null;
  }

  stopSpeech();
  const recognition = new Rec();
  recognition.lang = accent;
  recognition.interimResults = false;
  recognition.maxAlternatives = 1;

  let handled = false;

  recognition.onresult = (event) => {
    handled = true;
    const transcript = event.results?.[0]?.[0]?.transcript || "";
    const result = evaluatePronunciation(targetSentence, transcript);
    callbacks.onResult(result);
  };

  recognition.onerror = (event) => {
    handled = true;
    if (event.error === "not-allowed") {
      callbacks.onError("يرجى السماح بصلاحية الميكروفون في المتصفح.");
    } else if (event.error === "no-speech") {
      callbacks.onError("لم يتم التقاط صوت، حاول التحدث بصوت أوضح.");
    } else {
      callbacks.onError("تعذر التقاط الصوت، حاول مرة أخرى.");
    }
  };

  recognition.onend = () => {
    if (!handled) {
      callbacks.onEnd();
    } else {
      callbacks.onEnd();
    }
  };

  try {
    recognition.start();
  } catch {
    callbacks.onError("تعذر تشغيل الميكروفون.");
    callbacks.onEnd();
    return null;
  }

  return () => {
    try {
      recognition.stop();
    } catch {
      // ignore
    }
  };
}
