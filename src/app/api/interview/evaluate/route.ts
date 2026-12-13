import { NextRequest, NextResponse } from "next/server";
import { evaluateInterview } from "@/lib/evaluator";
import type { CandidateAnswer } from "@/types/interview";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json().catch(() => null);
    if (!body || !Array.isArray(body.answers)) {
      return NextResponse.json(
        { error: "صيغة البيانات المرسلة غير صالحة." },
        { status: 400 }
      );
    }

    const answers: CandidateAnswer[] = body.answers.map(
      (item: Partial<CandidateAnswer>) => ({
        questionId: String(item.questionId ?? ""),
        topicId: String(item.topicId ?? ""),
        selectedOptionId:
          typeof item.selectedOptionId === "string"
            ? item.selectedOptionId
            : null,
        codeAnswer: typeof item.codeAnswer === "string" ? item.codeAnswer : "",
        explanationAnswer:
          typeof item.explanationAnswer === "string"
            ? item.explanationAnswer
            : "",
        isSkipped: Boolean(item.isSkipped),
      })
    );

    const report = await evaluateInterview(answers);
    return NextResponse.json(report, { status: 200 });
  } catch (error) {
    console.error("Failed to evaluate interview:", error);
    return NextResponse.json(
      { error: "حدث خطأ أثناء تقييم الإجابات." },
      { status: 500 }
    );
  }
}
