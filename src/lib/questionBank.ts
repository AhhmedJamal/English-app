import unifiedData from "@/data/questions.json";
import type {
  ClientQuestion,
  QuestionBank,
  QuestionVariation,
  TrackSummary,
} from "@/types/interview";

const UNIFIED_BANK = unifiedData as QuestionBank;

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
  const topicGroup = UNIFIED_BANK.topics.find(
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
  for (const topic of UNIFIED_BANK.topics) {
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
  const topicGroup = UNIFIED_BANK.topics.find(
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
