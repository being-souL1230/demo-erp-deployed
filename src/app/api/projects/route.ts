import { NextResponse } from "next/server";
import { db } from "@/db";
import { projects } from "@/db/schema";
import { eq, desc } from "drizzle-orm";
import { ensureSeedData } from "@/lib/seed-data";

export async function GET() {
  await ensureSeedData();
  try {
    const all = await db.select().from(projects).orderBy(desc(projects.id));
    return NextResponse.json({ projects: all });
  } catch (error) {
    return NextResponse.json({ error: String(error) }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { title, description, domain, mentorName, leadStudentName, teamMembers, githubUrl, demoUrl } = body;

    const [newProject] = await db.insert(projects).values({
      title,
      description,
      domain: domain || "AI & Autonomous Systems",
      mentorName: mentorName || "Prof. Elena Rostova",
      leadStudentName: leadStudentName || "Alex Rivera",
      teamMembers: teamMembers || "Alex Rivera, Sophia Chen",
      status: "in_progress",
      completionPercentage: 25,
      githubUrl: githubUrl || "https://github.com/vscms-consulting/capstone",
      demoUrl: demoUrl || "",
    }).returning();

    return NextResponse.json({ project: newProject }, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: String(error) }, { status: 500 });
  }
}

export async function PUT(request: Request) {
  try {
    const body = await request.json();
    const { id, title, description, status, completionPercentage, githubUrl, demoUrl } = body;

    const [updated] = await db.update(projects).set({
      title,
      description,
      status,
      completionPercentage: Number(completionPercentage),
      githubUrl,
      demoUrl,
    }).where(eq(projects.id, Number(id))).returning();

    return NextResponse.json({ project: updated });
  } catch (error) {
    return NextResponse.json({ error: String(error) }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  try {
    const url = new URL(request.url);
    const id = url.searchParams.get("id");
    if (!id) return NextResponse.json({ error: "Missing ID" }, { status: 400 });

    await db.delete(projects).where(eq(projects.id, Number(id)));
    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json({ error: String(error) }, { status: 500 });
  }
}
