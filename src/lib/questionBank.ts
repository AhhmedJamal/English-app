import fullstackData from "@/data/questions.json";
import frontendExtraData from "@/data/frontend-roadmap-questions.json";
import laravelRoadmapData from "@/data/laravel-roadmap-questions.json";
import type {
  ClientQuestion,
  QuestionBank,
  QuestionVariation,
  TopicGroup,
  TrackSummary,
} from "@/types/interview";

const fullstackBank = fullstackData as QuestionBank;
const frontendExtraBank = frontendExtraData as { topics: TopicGroup[] };
const laravelBank = laravelRoadmapData as QuestionBank;

function questionsByTopicId(
  topics: TopicGroup[],
  ids: string[]
): QuestionVariation[] {
  const idSet = new Set(ids);
  return topics
    .filter((t) => idSet.has(t.topicId))
    .flatMap((t) => t.questions);
}

const ALL_SOURCE_TOPICS: TopicGroup[] = [
  ...fullstackBank.topics,
  ...frontendExtraBank.topics,
  ...laravelBank.topics,
];

const UNIFIED_TOPICS: TopicGroup[] = [
  // Frontend (13 Branches)
  {
    topicId: "js-fundamentals",
    orderIndex: 1,
    topicTitle: "JavaScript Fundamentals",
    category: "Frontend",
    questions: questionsByTopicId(ALL_SOURCE_TOPICS, ["js-fundamentals"]),
  },
  {
    topicId: "async-js",
    orderIndex: 2,
    topicTitle: "Asynchronous JavaScript",
    category: "Frontend",
    questions: questionsByTopicId(ALL_SOURCE_TOPICS, ["async-js"]),
  },
  {
    topicId: "dom-browser-apis",
    orderIndex: 3,
    topicTitle: "DOM & Browser APIs",
    category: "Frontend",
    questions: questionsByTopicId(ALL_SOURCE_TOPICS, ["dom-browser-apis"]),
  },
  {
    topicId: "es6-modern",
    orderIndex: 4,
    topicTitle: "ES6+ Modern Features",
    category: "Frontend",
    questions: questionsByTopicId(ALL_SOURCE_TOPICS, ["es6-modern"]),
  },
  {
    topicId: "react-fundamentals",
    orderIndex: 5,
    topicTitle: "React Fundamentals",
    category: "Frontend",
    questions: questionsByTopicId(ALL_SOURCE_TOPICS, [
      "state-vs-props",
      "virtual-dom",
    ]),
  },
  {
    topicId: "react-hooks",
    orderIndex: 6,
    topicTitle: "React Hooks",
    category: "Frontend",
    questions: questionsByTopicId(ALL_SOURCE_TOPICS, ["use-effect"]),
  },
  {
    topicId: "react-patterns-state",
    orderIndex: 7,
    topicTitle: "React Patterns & State Management",
    category: "Frontend",
    questions: questionsByTopicId(ALL_SOURCE_TOPICS, ["react-patterns-state"]),
  },
  {
    topicId: "react-perf-routing",
    orderIndex: 8,
    topicTitle: "React Performance & Routing",
    category: "Frontend",
    questions: questionsByTopicId(ALL_SOURCE_TOPICS, ["react-perf-routing"]),
  },
  {
    topicId: "nextjs-fundamentals",
    orderIndex: 9,
    topicTitle: "Next.js Fundamentals",
    category: "Frontend",
    questions: questionsByTopicId(ALL_SOURCE_TOPICS, ["nextjs-fundamentals"]),
  },
  {
    topicId: "nextjs-rendering",
    orderIndex: 10,
    topicTitle: "Next.js Rendering",
    category: "Frontend",
    questions: questionsByTopicId(ALL_SOURCE_TOPICS, [
      "server-vs-client",
      "nextjs-rendering",
    ]),
  },
  {
    topicId: "nextjs-data-fetching",
    orderIndex: 11,
    topicTitle: "Next.js Data Fetching",
    category: "Frontend",
    questions: questionsByTopicId(ALL_SOURCE_TOPICS, ["nextjs-data-fetching"]),
  },
  {
    topicId: "nextjs-app-router-features",
    orderIndex: 12,
    topicTitle: "Next.js App Router Features",
    category: "Frontend",
    questions: questionsByTopicId(ALL_SOURCE_TOPICS, [
      "nextjs-app-router-features",
    ]),
  },
  {
    topicId: "nextjs-optimization",
    orderIndex: 13,
    topicTitle: "Next.js Optimization & Deployment",
    category: "Frontend",
    questions: questionsByTopicId(ALL_SOURCE_TOPICS, ["nextjs-optimization"]),
  },

  // Backend (15 Branches)
  {
    topicId: "php-fundamentals",
    orderIndex: 14,
    topicTitle: "PHP Fundamentals",
    category: "Backend",
    questions: questionsByTopicId(ALL_SOURCE_TOPICS, ["php-fundamentals"]),
  },
  {
    topicId: "http-web-fundamentals",
    orderIndex: 15,
    topicTitle: "HTTP & Web Fundamentals",
    category: "Backend",
    questions: questionsByTopicId(ALL_SOURCE_TOPICS, ["http-web-fundamentals"]),
  },
  {
    topicId: "sql-database",
    orderIndex: 16,
    topicTitle: "SQL & Database",
    category: "Backend",
    questions: questionsByTopicId(ALL_SOURCE_TOPICS, ["sql-database"]),
  },
  {
    topicId: "php-oop",
    orderIndex: 17,
    topicTitle: "PHP OOP",
    category: "Backend",
    questions: questionsByTopicId(ALL_SOURCE_TOPICS, ["php-oop"]),
  },
  {
    topicId: "composer-ecosystem",
    orderIndex: 18,
    topicTitle: "Composer & PHP Ecosystem",
    category: "Backend",
    questions: questionsByTopicId(ALL_SOURCE_TOPICS, ["composer-ecosystem"]),
  },
  {
    topicId: "laravel-fundamentals",
    orderIndex: 19,
    topicTitle: "Laravel Fundamentals",
    category: "Backend",
    questions: questionsByTopicId(ALL_SOURCE_TOPICS, [
      "laravel-fundamentals",
      "laravel-mvc",
    ]),
  },
  {
    topicId: "eloquent-database",
    orderIndex: 20,
    topicTitle: "Eloquent & Database",
    category: "Backend",
    questions: questionsByTopicId(ALL_SOURCE_TOPICS, [
      "eloquent-database",
      "eloquent-n-plus-one",
      "eloquent-relationships",
      "migrations-indexing",
    ]),
  },
  {
    topicId: "laravel-app-layer",
    orderIndex: 21,
    topicTitle: "Laravel Application Layer",
    category: "Backend",
    questions: questionsByTopicId(ALL_SOURCE_TOPICS, [
      "laravel-app-layer",
      "middleware",
    ]),
  },
  {
    topicId: "auth-authorization",
    orderIndex: 22,
    topicTitle: "Authentication & Authorization",
    category: "Backend",
    questions: questionsByTopicId(ALL_SOURCE_TOPICS, [
      "auth-authorization",
      "auth-security",
    ]),
  },
  {
    topicId: "rest-api",
    orderIndex: 23,
    topicTitle: "REST API",
    category: "Backend",
    questions: questionsByTopicId(ALL_SOURCE_TOPICS, [
      "rest-api",
      "rest-apis-http",
    ]),
  },
  {
    topicId: "async-processing",
    orderIndex: 24,
    topicTitle: "Async Processing",
    category: "Backend",
    questions: questionsByTopicId(ALL_SOURCE_TOPICS, ["async-processing"]),
  },
  {
    topicId: "performance-scalability",
    orderIndex: 25,
    topicTitle: "Performance & Scalability",
    category: "Backend",
    questions: questionsByTopicId(ALL_SOURCE_TOPICS, [
      "performance-scalability",
    ]),
  },
  {
    topicId: "security",
    orderIndex: 26,
    topicTitle: "Security",
    category: "Backend",
    questions: questionsByTopicId(ALL_SOURCE_TOPICS, ["security"]),
  },
  {
    topicId: "testing",
    orderIndex: 27,
    topicTitle: "Testing",
    category: "Backend",
    questions: questionsByTopicId(ALL_SOURCE_TOPICS, ["testing"]),
  },
  {
    topicId: "architecture-system-design",
    orderIndex: 28,
    topicTitle: "Architecture & System Design",
    category: "Backend",
    questions: questionsByTopicId(ALL_SOURCE_TOPICS, [
      "architecture-system-design",
    ]),
  },
];

const UNIFIED_BANK: QuestionBank = {
  trackId: "unified-fullstack-laravel",
  trackTitle: "اختبار تقني: Full-Stack Developer (React, Next.js & Laravel)",
  durationMinutes: 60,
  topics: UNIFIED_TOPICS,
};

export const DEFAULT_TRACK_ID = UNIFIED_BANK.trackId;

export function getAvailableTracks(): TrackSummary[] {
  return [
    {
      trackId: UNIFIED_BANK.trackId,
      trackTitle: UNIFIED_BANK.trackTitle,
      topicCount: UNIFIED_BANK.topics.length,
      questionCount: UNIFIED_BANK.topics.reduce(
        (acc, t) => acc + t.questions.length,
        0
      ),
      durationMinutes: UNIFIED_BANK.durationMinutes,
    },
  ];
}

export function getQuestionBank(): QuestionBank {
  return UNIFIED_BANK;
}

export function shuffleArray<T>(items: T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function buildDynamicSubtopicVariation(
  branchTitle: string,
  pointName: string
): QuestionVariation {
  const topicGroup = UNIFIED_TOPICS.find(
    (t) => t.topicTitle.toLowerCase() === branchTitle.toLowerCase()
  );
  const isBackend = topicGroup?.category === "Backend";
  const codeLang = isBackend
    ? branchTitle.toLowerCase().includes("sql")
      ? "sql"
      : branchTitle.toLowerCase().includes("http") ||
        branchTitle.toLowerCase().includes("rest")
      ? "http"
      : "php"
    : branchTitle.toLowerCase().includes("react") ||
      branchTitle.toLowerCase().includes("next")
    ? "tsx"
    : "ts";

  const encodedId = `subtopic::${encodeURIComponent(branchTitle)}::${encodeURIComponent(pointName)}`;

  return {
    id: encodedId,
    topicId: topicGroup?.topicId ?? "custom-topic",
    topicTitle: `${branchTitle} — ${pointName}`,
    difficulty: "senior",
    selectPrompt: `في سياق "${branchTitle}"، أي من العبارات التالية تصف الاستخدام الصحيح والممارسة الهندسية الأفضل لمفهوم (${pointName})؟`,
    options: [
      {
        id: "a",
        text: `تطبيق (${pointName}) بوعي للـ Edge Cases، وفصل المسؤوليات، وتجنب الآثار الجانبية غير المتوقعة أو مشاكل الأداء في بيئة الإنتاج.`,
        isCorrect: true,
      },
      {
        id: "b",
        text: `استخدام (${pointName}) بشكل عشوائي في كل الملفات دون مراعاة الـ Scope أو استهلاك الذاكرة.`,
        isCorrect: false,
      },
      {
        id: "c",
        text: `تجاهل (${pointName}) تمامًا لأن اللغات والأطر الحديثة لا تدعمه في الإنتاج.`,
        isCorrect: false,
      },
      {
        id: "d",
        text: `الاعتماد على (${pointName}) كبديل كامل عن التحقق من المدخلات والأمان.`,
        isCorrect: false,
      },
    ],
    textPrompt: `اشرح مفهوم "${pointName}" ضمن محور "${branchTitle}"، واكتب مثال كود عملي يوضح استخدامه الصحيح والحالات الحرجة (Edge Cases) التي يجب الانتباه لها:`,
    codeStarter: `// اكتب مثالاً عمليًا يوضح استخدام: ${pointName}\n`,
    codeLanguage: codeLang,
    seniorRubric: [
      pointName.toLowerCase(),
      branchTitle.toLowerCase(),
      "edge case",
      "performance",
      "production",
      "أداء",
      "إنتاج",
      "مثال",
    ],
    idealAnswer: `في محور ${branchTitle}، يُعد مفهوم "${pointName}" من النقاط الأساسية التي يسأل عنها المحاورون في مستوى Senior. الإجابة القوية تشرح: 1) متى ولماذا نستخدم ${pointName}، 2) مثال كود نظيف خالٍ من الأخطاء الشائعة، 3) تأثيره على الأداء أو الأمان أو قابلية الصيانة في بيئة الإنتاج.`,
  };
}

export function findQuestionById(
  questionId: string
): QuestionVariation | undefined {
  for (const topic of UNIFIED_TOPICS) {
    const found = topic.questions.find((q) => q.id === questionId);
    if (found) return found;
  }

  if (questionId.startsWith("subtopic::")) {
    const parts = questionId.split("::");
    if (parts.length >= 3) {
      const branchTitle = decodeURIComponent(parts[1]);
      const pointName = decodeURIComponent(parts.slice(2).join("::"));
      return buildDynamicSubtopicVariation(branchTitle, pointName);
    }
  }

  return undefined;
}

export function getQuestionForRoadmapPoint(
  branchTitle: string,
  pointName: string
): ClientQuestion {
  const topicGroup = UNIFIED_TOPICS.find(
    (t) => t.topicTitle.toLowerCase() === branchTitle.toLowerCase()
  );

  const normalizedPoint = pointName.toLowerCase();
  const matchedStatic = topicGroup?.questions.find(
    (q) =>
      q.selectPrompt.toLowerCase().includes(normalizedPoint) ||
      q.textPrompt.toLowerCase().includes(normalizedPoint) ||
      q.seniorRubric.some((r) => r.toLowerCase() === normalizedPoint)
  );

  const chosen =
    matchedStatic ?? buildDynamicSubtopicVariation(branchTitle, pointName);

  return {
    id: chosen.id,
    orderIndex: topicGroup?.orderIndex ?? 1,
    topicId: topicGroup?.topicId ?? chosen.topicId,
    topicTitle: matchedStatic
      ? `${branchTitle} (${pointName})`
      : chosen.topicTitle,
    category: topicGroup?.category ?? "Frontend",
    difficulty: chosen.difficulty,
    selectPrompt: chosen.selectPrompt,
    options: shuffleArray(chosen.options).map((opt) => ({
      id: opt.id,
      text: opt.text,
    })),
    textPrompt: chosen.textPrompt,
    codeStarter: chosen.codeStarter,
    codeLanguage: chosen.codeLanguage,
  };
}

export function pickQuestionsForSession(seenQuestionIds: string[]): {
  bank: QuestionBank;
  questions: ClientQuestion[];
  unseenPoolExhausted: boolean;
} {
  const bank = UNIFIED_BANK;
  const seenSet = new Set(seenQuestionIds);
  let unseenPoolExhausted = false;

  const questions: ClientQuestion[] = bank.topics.map((topic) => {
    const unseen = topic.questions.filter((q) => !seenSet.has(q.id));
    let pool = unseen;
    if (pool.length === 0) {
      unseenPoolExhausted = true;
      pool = topic.questions;
    }

    const chosen = pool[Math.floor(Math.random() * pool.length)];
    const shuffledOptions = shuffleArray(chosen.options).map((opt) => ({
      id: opt.id,
      text: opt.text,
    }));

    return {
      id: chosen.id,
      orderIndex: topic.orderIndex,
      topicId: topic.topicId,
      topicTitle: topic.topicTitle,
      category: topic.category,
      difficulty: chosen.difficulty,
      selectPrompt: chosen.selectPrompt,
      options: shuffledOptions,
      textPrompt: chosen.textPrompt,
      codeStarter: chosen.codeStarter,
      codeLanguage: chosen.codeLanguage,
    };
  });

  return { bank, questions, unseenPoolExhausted };
}
