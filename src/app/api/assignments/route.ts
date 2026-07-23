import { NextResponse } from "next/server";
import { db } from "@/db";
import { assignments, submissions } from "@/db/schema";
import { eq, desc } from "drizzle-orm";
import { ensureSeedData } from "@/lib/seed-data";

export async function GET(request: Request) {
  await ensureSeedData();
  const url = new URL(request.url);
  const courseId = url.searchParams.get("courseId");

  try {
    let all = await db.select().from(assignments).orderBy(desc(assignments.id));
    if (courseId && courseId !== "all") {
      all = all.filter((a) => a.courseId === Number(courseId));
    }

    const allSubmissions = await db.select().from(submissions);

    const enriched = all.map((item) => {
      const subs = allSubmissions.filter((s) => s.assignmentId === item.id);
      const graded = subs.filter((s) => s.status === "graded");
      return {
        ...item,
        submissionCount: subs.length,
        gradedCount: graded.length,
      };
    });

    return NextResponse.json({ assignments: enriched });
  } catch (error) {
    return NextResponse.json({ error: String(error) }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { courseId, courseCode, courseTitle, title, description, dueDate, maxPoints, weightage, createdByName } = body;

    const [newAssignment] = await db.insert(assignments).values({
      courseId: Number(courseId) || 1,
      courseCode: courseCode || "MKT-301",
      courseTitle: courseTitle || "Distributed Systems",
      title,
      description,
      dueDate,
      maxPoints: Number(maxPoints) || 100,
      weightage: weightage || "15%",
      status: "published",
      createdByName: createdByName || "Faculty Instructor",
    }).returning();

    return NextResponse.json({ assignment: newAssignment }, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: String(error) }, { status: 500 });
  }
}

export async function PUT(request: Request) {
  try {
    const body = await request.json();
    const { id, title, description, dueDate, maxPoints, status } = body;

    const [updated] = await db.update(assignments).set({
      title,
      description,
      dueDate,
      maxPoints: Number(maxPoints),
      status,
    }).where(eq(assignments.id, Number(id))).returning();

    return NextResponse.json({ assignment: updated });
  } catch (error) {
    return NextResponse.json({ error: String(error) }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  try {
    const url = new URL(request.url);
    const id = url.searchParams.get("id");
    if (!id) return NextResponse.json({ error: "Missing ID" }, { status: 400 });

    await db.delete(assignments).where(eq(assignments.id, Number(id)));
    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json({ error: String(error) }, { status: 500 });
  }
}
