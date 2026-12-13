import type {
  CandidateAnswer,
  EvaluationReport,
  QuestionEvaluation,
  QuestionVariation,
  RatingLevel,
} from "@/types/interview";
import { findQuestionById } from "./questionBank";

interface RubricEvaluationResult {
  ratingLevel: RatingLevel;
  ratingLabel: string;
  score: number;
  seniorFeedback: string;
}

function normalizeText(value: string): string {
  return value.trim().replace(/\s+/g, " ").toLowerCase();
}

function getEffectiveCodeAnswer(
  codeAnswer: string,
  codeStarter?: string
): string {
  const trimmedCode = codeAnswer.trim();
  if (!trimmedCode) return "";
  if (codeStarter && trimmedCode === codeStarter.trim()) {
    return "";
  }
  return trimmedCode;
}

function evaluateWithRubric(
  question: QuestionVariation,
  answer: CandidateAnswer,
  selectCorrect: boolean
): RubricEvaluationResult {
  const effectiveCode = getEffectiveCodeAnswer(
    answer.codeAnswer || "",
    question.codeStarter
  );
  const explanation = (answer.explanationAnswer || "").trim();
  const combinedText = `${effectiveCode}\n${explanation}`.trim();
  const normalizedCombined = normalizeText(combinedText);

  const matchedKeywords = question.seniorRubric.filter((kw) =>
    normalizedCombined.includes(kw.toLowerCase())
  );
  const missingKeywords = question.seniorRubric.filter(
    (kw) => !normalizedCombined.includes(kw.toLowerCase())
  );

  const rubricCoverage =
    question.seniorRubric.length > 0
      ? matchedKeywords.length / question.seniorRubric.length
      : 0;
  const hasSubstantialText = combinedText.length >= 60;
  const hasBriefText = combinedText.length > 0 && combinedText.length < 60;

  if (answer.isSkipped && !answer.selectedOptionId && !combinedText) {
    return {
      ratingLevel: "needs_review",
      ratingLabel: "🔴 محتاج مراجعة",
      score: 0,
      seniorFeedback:
        "تم تخطي هذا السؤال دون إجابة. راجع الإجابة النموذجية أدناه لفهم النقاط الجوهرية التي يبحث عنها أي Senior Engineer.",
    };
  }

  // Case 1: Select is correct
  if (selectCorrect) {
    if (rubricCoverage >= 0.4 && hasSubstantialText) {
      return {
        ratingLevel: "excellent",
        ratingLabel: "✅ ممتاز",
        score: Math.min(100, Math.round(85 + rubricCoverage * 15)),
        seniorFeedback: `إجابة دقيقة ومتكاملة! اختيارك صحيح وشرحك غطّى نقاطًا هندسية مهمة (${matchedKeywords.slice(0, 4).join("، ")}). مستوى ناضج ومناسب للإنتاج.`,
      };
    }

    if (rubricCoverage >= 0.22 && combinedText.length >= 30) {
      return {
        ratingLevel: "good",
        ratingLabel: "✅ صح",
        score: Math.round(74 + rubricCoverage * 15),
        seniorFeedback: `إجابة صحيحة وتوضح الفهم الأساسي للمفهوم. لإبهار المحاور أكثر في مستوى Senior، حاول التطرق أيضًا إلى: ${missingKeywords.slice(0, 3).join("، ")}.`,
      };
    }

    if (hasSubstantialText) {
      return {
        ratingLevel: "needs_polish",
        ratingLabel: "🟡 جيد جدًا (صياغة بسيطة تحتاج ضبط)",
        score: 68,
        seniorFeedback: `الاختيار صحيح والمجهود في الشرح واضح، لكن الصياغة تحتاج ضبطًا تقنيًا أدق بذكر مصطلحات مثل: ${missingKeywords.slice(0, 3).join("، ")}.`,
      };
    }

    return {
      ratingLevel: "superficial",
      ratingLabel: "🟡 صح بس سطحي",
      score: hasBriefText ? 58 : 50,
      seniorFeedback:
        "الاختيار صحيح، لكن التفسير النظري أو مثال الكود قصير جدًا أو مفقود. في مقابلات الـ Senior، لا يكفي معرفة الإجابة الصحيحة بل يجب توضيح السبب والـ Edge Cases.",
    };
  }

  // Case 2: Select is wrong or missing, but candidate wrote strong explanation
  if (rubricCoverage >= 0.45 && hasSubstantialText) {
    return {
      ratingLevel: "needs_polish",
      ratingLabel: "🟡 جيد جدًا (صياغة بسيطة تحتاج ضبط)",
      score: 55,
      seniorFeedback:
        "الاختيار المتعدد لم يكن دقيقًا، لكن شرحك العملي أظهر فهمًا جيدًا للموضوع. راجع الفرق الدقيق بين الخيارات لتجنب الفخاخ المفاهيمية.",
    };
  }

  return {
    ratingLevel: "needs_review",
    ratingLabel: "🔴 محتاج مراجعة",
    score: combinedText.length > 20 ? 25 : 10,
    seniorFeedback: `الاختيار غير موفق${combinedText.length < 20 ? " مع نقص في الشرح العملي" : ""}. ننصح بمراجعة هذا الموضوع والتركيز على: ${question.seniorRubric.slice(0, 4).join("، ")}.`,
  };
}

async function evaluateWithOptionalLLM(
  question: QuestionVariation,
  answer: CandidateAnswer,
  selectCorrect: boolean
): Promise<RubricEvaluationResult | null> {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) return null;

  const effectiveCode = getEffectiveCodeAnswer(
    answer.codeAnswer || "",
    question.codeStarter
  );

  try {
    const response = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: process.env.OPENAI_MODEL || "gpt-4o-mini",
        temperature: 0.2,
        response_format: { type: "json_object" },
        messages: [
          {
            role: "system",
            content:
              "You are a Senior Full-Stack Tech Lead evaluating a candidate in Arabic. Return JSON with keys: ratingLevel ('excellent'|'good'|'needs_polish'|'superficial'|'needs_review'), score (0-100 integer), seniorFeedback (2-3 concise Arabic sentences).",
          },
          {
            role: "user",
            content: JSON.stringify({
              topic: question.topicTitle,
              selectCorrect,
              textPrompt: question.textPrompt,
              seniorRubric: question.seniorRubric,
              idealAnswer: question.idealAnswer,
              candidateCode: effectiveCode,
              candidateExplanation: answer.explanationAnswer,
            }),
          },
        ],
      }),
    });

    if (!response.ok) return null;
    const data = await response.json();
    const content = data?.choices?.[0]?.message?.content;
    if (!content) return null;

    const parsed = JSON.parse(content) as {
      ratingLevel?: RatingLevel;
      score?: number;
      seniorFeedback?: string;
    };

    const labelMap: Record<RatingLevel, string> = {
      excellent: "✅ ممتاز",
      good: "✅ صح",
      needs_polish: "🟡 جيد جدًا (صياغة بسيطة تحتاج ضبط)",
      superficial: "🟡 صح بس سطحي",
      needs_review: "🔴 محتاج مراجعة",
    };

    const level: RatingLevel =
      parsed.ratingLevel && parsed.ratingLevel in labelMap
        ? parsed.ratingLevel
        : "good";

    return {
      ratingLevel: level,
      ratingLabel: labelMap[level],
      score:
        typeof parsed.score === "number"
          ? Math.max(0, Math.min(100, Math.round(parsed.score)))
          : 70,
      seniorFeedback:
        parsed.seniorFeedback ||
        "تم تقييم الإجابة بناءً على معايير الأداء الهندسي.",
    };
  } catch {
    return null;
  }
}

export async function evaluateInterview(
  answers: CandidateAnswer[]
): Promise<EvaluationReport> {
  const evaluations: QuestionEvaluation[] = await Promise.all(
    answers.map(async (answer) => {
      const question = findQuestionById(answer.questionId);
      if (!question) {
        return {
          questionId: answer.questionId,
          topicId: answer.topicId,
          topicTitle: answer.topicId,
          selectCorrect: false,
          selectedOptionText: null,
          correctOptionText: "",
          ratingLevel: "needs_review",
          ratingLabel: "🔴 محتاج مراجعة",
          score: 0,
          seniorFeedback: "لم يتم العثور على بيانات هذا السؤال.",
          idealAnswer: "",
          candidateCode: answer.codeAnswer || "",
          candidateExplanation: answer.explanationAnswer || "",
        };
      }

      const selectedOpt = question.options.find(
        (o) => o.id === answer.selectedOptionId
      );
      const correctOpt = question.options.find((o) => o.isCorrect);
      const selectCorrect = Boolean(selectedOpt?.isCorrect);

      const llmResult = await evaluateWithOptionalLLM(
        question,
        answer,
        selectCorrect
      );
      const result =
        llmResult ?? evaluateWithRubric(question, answer, selectCorrect);

      return {
        questionId: question.id,
        topicId: question.topicId,
        topicTitle: question.topicTitle,
        selectCorrect,
        selectedOptionText: selectedOpt?.text ?? null,
        correctOptionText: correctOpt?.text ?? "",
        ratingLevel: result.ratingLevel,
        ratingLabel: result.ratingLabel,
        score: result.score,
        seniorFeedback: result.seniorFeedback,
        idealAnswer: question.idealAnswer,
        candidateCode: getEffectiveCodeAnswer(
          answer.codeAnswer || "",
          question.codeStarter
        ),
        candidateExplanation: (answer.explanationAnswer || "").trim(),
      };
    })
  );

  const totalScore =
    evaluations.length > 0
      ? Math.round(
          evaluations.reduce((sum, item) => sum + item.score, 0) /
            evaluations.length
        )
      : 0;

  let starRating = 1;
  let verdict = "محتاج تأسيس ومراجعة شاملة قبل المقابلات";
  let summarySubtitle =
    "في أساسيات مهمة محتاجة تثبيت. ركّز على التوصيات تحت وجرّب الإنترفيو تاني:";

  if (totalScore >= 85) {
    starRating = 5;
    verdict = "جاهز للشغل — مستوى Senior / Strong Mid ممتاز";
    summarySubtitle =
      "أداء قوي جدًا بصراحة! فهمك المعماري وكتابة الكود واضحين جدًا، ودي خلاصة الأداء:";
  } else if (totalScore >= 70) {
    starRating = 4;
    verdict = "جاهز للشغل (أداء واعد جدًا)";
    summarySubtitle =
      "أداء كويس جدًا بصراحة! عندك أساس متين ومع شوية تعمق في التفاصيل هتبقى ممتاز:";
  } else if (totalScore >= 50) {
    starRating = 3;
    verdict = "مستوى جيد — يحتاج تعمق في الحالات العملية والـ Edge Cases";
    summarySubtitle =
      "فاهم الفكرة العامة في أغلب المواضيع، لكن في نقاط سطحية محتاجة أمثلة كود أوضح:";
  } else if (totalScore >= 30) {
    starRating = 2;
    verdict = "يحتاج مراجعة مركزة في الأساسيات والتطبيق العملي";
    summarySubtitle =
      "المحاولة كويسة كبداية، لكن محتاج تراجع المواضيع الحمراء والصفراء بعمق أكبر:";
  }

  const weakTopics = evaluations.filter(
    (e) =>
      e.ratingLevel === "needs_review" ||
      e.ratingLevel === "superficial" ||
      e.ratingLevel === "needs_polish"
  );

  const recommendations: string[] = [];
  if (weakTopics.length === 0) {
    recommendations.push(
      "أداؤك متوازن وممتاز عبر كل المحاور. الخطوة القادمة هي التدريب على System Design ومشاكل الـ Concurrency على نطاق واسع."
    );
    recommendations.push(
      "جرّب إعادة الإنترفيو بأسئلة جديدة لاختبار سيناريوهات الـ Debugging الأصعب."
    );
  } else {
    weakTopics.slice(0, 5).forEach((item) => {
      if (item.ratingLevel === "needs_review") {
        recommendations.push(
          `مراجعة موضوع "${item.topicTitle}" من الأساس مع تطبيق عملي ومقارنة إجابتك بالإجابة النموذجية.`
        );
      } else if (item.ratingLevel === "superficial") {
        recommendations.push(
          `في "${item.topicTitle}": إجابتك صحيحة نظريًا لكنها مختصرة — درّب نفسك على شرح الـ Trade-offs وكتابة مثال كود واضح.`
        );
      } else {
        recommendations.push(
          `ضبط الصياغة التقنية في "${item.topicTitle}" باستخدام المصطلحات المعمارية الدقيقة.`
        );
      }
    });
  }

  return {
    overallScore: totalScore,
    starRating,
    verdict,
    summarySubtitle,
    recommendations,
    evaluations,
  };
}
