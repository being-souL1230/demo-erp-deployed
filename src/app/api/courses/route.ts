import { NextResponse } from "next/server";
import { db } from "@/db";
import { courses } from "@/db/schema";
import { eq, desc } from "drizzle-orm";
import { ensureSeedData } from "@/lib/seed-data";

export async function GET(request: Request) {
  await ensureSeedData();
  const url = new URL(request.url);
  const search = url.searchParams.get("search") || "";
  const department = url.searchParams.get("department");

  try {
    let all = await db.select().from(courses).orderBy(desc(courses.id));
    if (search) {
      const q = search.toLowerCase();
      all = all.filter((c) => c.title.toLowerCase().includes(q) || c.code.toLowerCase().includes(q) || c.facultyName?.toLowerCase().includes(q));
    }
    if (department && department !== "all") {
      all = all.filter((c) => c.department === department);
    }
    return NextResponse.json({ courses: all });
  } catch (error) {
    return NextResponse.json({ error: String(error) }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { code, title, department, credits, semester, facultyName, room, scheduleDays, scheduleTime, maxCapacity, syllabusSummary } = body;

    const [newCourse] = await db.insert(courses).values({
      code,
      title,
      department: department || "Finance & Accounting",
      credits: Number(credits) || 4,
      semester: Number(semester) || 6,
      facultyName: facultyName || "Prof. Elena Rostova",
      room: room || "Lecture Hall 202",
      scheduleDays: scheduleDays || "Mon, Wed, Fri",
      scheduleTime: scheduleTime || "10:00 AM - 11:30 AM",
      maxCapacity: Number(maxCapacity) || 60,
      enrolledCount: 1,
      syllabusSummary: syllabusSummary || "Comprehensive university course curriculum and lab modules.",
    }).returning();

    return NextResponse.json({ course: newCourse }, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: String(error) }, { status: 500 });
  }
}

export async function PUT(request: Request) {
  try {
    const body = await request.json();
    const { id, code, title, department, credits, semester, facultyName, room, scheduleDays, scheduleTime, syllabusSummary } = body;

    const [updated] = await db.update(courses).set({
      code,
      title,
      department,
      credits: Number(credits),
      semester: Number(semester),
      facultyName,
      room,
      scheduleDays,
      scheduleTime,
      syllabusSummary,
    }).where(eq(courses.id, id)).returning();

    return NextResponse.json({ course: updated });
  } catch (error) {
    return NextResponse.json({ error: String(error) }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  try {
    const url = new URL(request.url);
    const id = url.searchParams.get("id");
    if (!id) return NextResponse.json({ error: "Missing ID" }, { status: 400 });

    await db.delete(courses).where(eq(courses.id, Number(id)));
    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json({ error: String(error) }, { status: 500 });
  }
}
