import { Scenario } from "@/data/scenarios";

export type ScenarioCategory =
  | "الكل"
  | "الحياة اليومية"
  | "السفر والمواصلات"
  | "العمل والمقابلات"
  | "التسوق والخدمات"
  | "الصحة والترفيه";

export const CATEGORIES: ScenarioCategory[] = [
  "الكل",
  "الحياة اليومية",
  "السفر والمواصلات",
  "العمل والمقابلات",
  "التسوق والخدمات",
  "الصحة والترفيه",
];

const CATEGORY_MAP: Record<string, ScenarioCategory> = {
  cafe: "الحياة اليومية",
  restaurant: "الحياة اليومية",
  smalltalk: "الحياة اليومية",
  friend_catchup: "الحياة اليومية",
  airport: "السفر والمواصلات",
  hotel: "السفر والمواصلات",
  directions: "السفر والمواصلات",
  taxi: "السفر والمواصلات",
  interview: "العمل والمقابلات",
  workplace: "العمل والمقابلات",
  negotiation: "العمل والمقابلات",
  shopping: "التسوق والخدمات",
  supermarket: "التسوق والخدمات",
  bank: "التسوق والخدمات",
  phone: "التسوق والخدمات",
  support: "التسوق والخدمات",
  doctor: "الصحة والترفيه",
  pharmacy: "الصحة والترفيه",
  gym: "الصحة والترفيه",
  cinema: "الصحة والترفيه",
};

export function getScenarioCategory(scenarioId: string): ScenarioCategory {
  return CATEGORY_MAP[scenarioId] || "الحياة اليومية";
}

export interface FluencyRank {
  title: string;
  badge: string;
  minXp: number;
  nextXp: number;
  pct: number;
}

const RANKS = [
  { title: "مستكشف اللغة", badge: "🌱", minXp: 0, nextXp: 100 },
  { title: "متحدث نشيط", badge: "💬", minXp: 100, nextXp: 250 },
  { title: "بطل المحادثات", badge: "🔥", minXp: 250, nextXp: 500 },
  { title: "متحدث واثق", badge: "⚡", minXp: 500, nextXp: 900 },
  { title: "طلاقة يومية", badge: "👑", minXp: 900, nextXp: 1500 },
];

export function getFluencyRank(xp: number): FluencyRank {
  for (let i = RANKS.length - 1; i >= 0; i--) {
    const r = RANKS[i];
    if (xp >= r.minXp) {
      const span = Math.max(1, r.nextXp - r.minXp);
      const pct = Math.min(100, Math.round(((xp - r.minXp) / span) * 100));
      return { ...r, pct };
    }
  }
  return { ...RANKS[0], pct: 0 };
}

export function getWordOfTheDay(scenarios: Scenario[]) {
  const dayIndex = Math.floor(Date.now() / (1000 * 60 * 60 * 24));
  const scenario = scenarios[dayIndex % scenarios.length] || scenarios[0];
  const word = scenario.words[dayIndex % scenario.words.length] || scenario.words[0];
  return { scenario, word };
}
