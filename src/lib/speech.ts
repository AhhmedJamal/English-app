"use client";

export type SpeakerRole = "A" | "B";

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
    onEnd?: () => void;
  }
): void {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) {
    options?.onEnd?.();
    return;
  }

  const speaker = options?.speaker ?? "A";
  const rate = options?.rate ?? 0.95;

  window.speechSynthesis.cancel();
  const utter = new SpeechSynthesisUtterance(text);
  utter.lang = "en-US";
  utter.rate = rate;

  const voices = getEnglishVoices();
  if (voices.length > 0) {
    const voiceA =
      voices.find((v) => /google us english|aria|jenny|samantha/i.test(v.name)) ||
      voices[0];
    const voiceB =
      voices.find((v) => v !== voiceA && /guy|daniel|david|alex|google uk/i.test(v.name)) ||
      voices[Math.min(1, voices.length - 1)] ||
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
