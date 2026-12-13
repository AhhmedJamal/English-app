import { NextRequest, NextResponse } from "next/server";
import { getQuestionForRoadmapPoint } from "@/lib/questionBank";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json().catch(() => null);
    const branchTitle =
      typeof body?.branchTitle === "string" ? body.branchTitle.trim() : "";
    const pointName =
      typeof body?.pointName === "string" ? body.pointName.trim() : "";

    if (!branchTitle || !pointName) {
      return NextResponse.json(
        { error: "بيانات الموضوع غير مكتملة." },
        { status: 400 }
      );
    }

    const question = getQuestionForRoadmapPoint(branchTitle, pointName);
    return NextResponse.json({ question }, { status: 200 });
  } catch (error) {
    console.error("Failed to build topic question:", error);
    return NextResponse.json(
      { error: "تعذر تحميل سؤال هذه النقطة." },
      { status: 500 }
    );
  }
}
