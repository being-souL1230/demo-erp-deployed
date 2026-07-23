import { NextResponse } from "next/server";
import { db } from "@/db";
import { announcements } from "@/db/schema";
import { eq, desc } from "drizzle-orm";
import { ensureSeedData } from "@/lib/seed-data";

export async function GET() {
  await ensureSeedData();
  try {
    const list = await db.select().from(announcements).orderBy(desc(announcements.id));
    return NextResponse.json({ announcements: list });
  } catch (error) {
    return NextResponse.json({ error: String(error) }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { title, content, category, authorName, targetRole } = body;

    const [created] = await db.insert(announcements).values({
      title,
      content,
      category: category || "academic",
      authorName: authorName || "Office of the Dean",
      targetRole: targetRole || "all",
      date: "Just now",
    }).returning();

    return NextResponse.json({ announcement: created }, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: String(error) }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  try {
    const url = new URL(request.url);
    const id = url.searchParams.get("id");
    if (!id) return NextResponse.json({ error: "Missing ID" }, { status: 400 });

    await db.delete(announcements).where(eq(announcements.id, Number(id)));
    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json({ error: String(error) }, { status: 500 });
  }
}
