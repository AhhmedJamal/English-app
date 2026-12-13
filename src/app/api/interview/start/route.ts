import { NextRequest, NextResponse } from "next/server";
import { randomUUID } from "crypto";
import {
  getAvailableTracks,
  pickQuestionsForSession,
} from "@/lib/questionBank";
import type { StartInterviewResponse } from "@/types/interview";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json().catch(() => ({}));
    const seenQuestionIds: string[] = Array.isArray(body?.seenQuestionIds)
      ? body.seenQuestionIds.filter(
          (id: unknown): id is string => typeof id === "string"
        )
      : [];

    const { bank, questions, unseenPoolExhausted } =
      pickQuestionsForSession(seenQuestionIds);

    const payload: StartInterviewResponse = {
      sessionId: randomUUID(),
      trackId: bank.trackId,
      trackTitle: bank.trackTitle,
      durationMinutes: bank.durationMinutes,
      totalQuestions: questions.length,
      questions,
      unseenPoolExhausted,
      availableTracks: getAvailableTracks(),
    };

    return NextResponse.json(payload, { status: 200 });
  } catch (error) {
    console.error("Failed to start interview session:", error);
    return NextResponse.json(
      { error: "تعذر بدء جلسة الاختبار. يرجى المحاولة مرة أخرى." },
      { status: 500 }
    );
  }
}
