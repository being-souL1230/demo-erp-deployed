import { NextResponse } from "next/server";
import { db } from "@/db";
import { users, students, faculty } from "@/db/schema";
import { eq } from "drizzle-orm";
import { ensureSeedData } from "@/lib/seed-data";

export async function GET(request: Request) {
  await ensureSeedData();
  const url = new URL(request.url);
  const emailParam = url.searchParams.get("email");
  const roleParam = url.searchParams.get("role");

  if (!emailParam && !roleParam) {
    return NextResponse.json({ user: null });
  }

  let targetUser = null;
  if (emailParam) {
    const found = await db.select().from(users).where(eq(users.email, emailParam.toLowerCase())).limit(1);
    if (found.length > 0) targetUser = found[0];
  }
  if (!targetUser && roleParam) {
    const defaultEmail =
      roleParam === "admin"
        ? "director@vscms.edu"
        : roleParam === "faculty"
        ? "e.rostova@vscms.edu"
        : "aarav.r@vscms.edu";
    const found = await db.select().from(users).where(eq(users.email, defaultEmail)).limit(1);
    if (found.length > 0) targetUser = found[0];
  }

  if (!targetUser) return NextResponse.json({ user: null });

  let studentMeta = null;
  let facultyMeta = null;
  if (targetUser.role === "student") {
    const st = await db.select().from(students).where(eq(students.userId, targetUser.id)).limit(1);
    studentMeta = st[0] || null;
  } else if (targetUser.role === "faculty") {
    const fc = await db.select().from(faculty).where(eq(faculty.userId, targetUser.id)).limit(1);
    facultyMeta = fc[0] || null;
  }

  return NextResponse.json({
    user: {
      id: targetUser.id,
      fullName: targetUser.fullName,
      email: targetUser.email,
      role: targetUser.role,
      department: targetUser.department,
      avatarUrl: targetUser.avatarUrl,
      phone: targetUser.phone,
      studentMeta,
      facultyMeta,
    },
  });
}
