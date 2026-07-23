import { NextResponse } from "next/server";
import { db } from "@/db";
import { submissions } from "@/db/schema";
import { eq, desc } from "drizzle-orm";
import { ensureSeedData } from "@/lib/seed-data";

export async function GET(request: Request) {
  await ensureSeedData();
  const url = new URL(request.url);
  const assignmentId = url.searchParams.get("assignmentId");

  try {
    let all = await db.select().from(submissions).orderBy(desc(submissions.id));
    if (assignmentId) {
      all = all.filter((s) => s.assignmentId === Number(assignmentId));
    }
    return NextResponse.json({ submissions: all });
  } catch (error) {
    return NextResponse.json({ error: String(error) }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { assignmentId, studentId, studentName, studentRoll, content } = body;

    const [newSub] = await db.insert(submissions).values({
      assignmentId: Number(assignmentId),
      studentId: studentId ? Number(studentId) : null,
      studentName: studentName || "Alex Rivera",
      studentRoll: studentRoll || "MBA2024-088",
      content: content || "Submitted repository and assignment documents.",
      submittedAt: new Date().toISOString().slice(0, 16).replace("T", " "),
      status: "submitted",
    }).returning();

    return NextResponse.json({ submission: newSub }, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: String(error) }, { status: 500 });
  }
}

export async function PUT(request: Request) {
  try {
    const body = await request.json();
    const { id, grade, feedback } = body;

    const [updated] = await db.update(submissions).set({
      grade: Number(grade),
      feedback: feedback || "Good submission.",
      status: "graded",
    }).where(eq(submissions.id, Number(id))).returning();

    return NextResponse.json({ submission: updated });
  } catch (error) {
    return NextResponse.json({ error: String(error) }, { status: 500 });
  }
}
