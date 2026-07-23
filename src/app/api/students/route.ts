import { NextResponse } from "next/server";
import { db } from "@/db";
import { students, users } from "@/db/schema";
import { eq, desc, ilike, and } from "drizzle-orm";
import { ensureSeedData } from "@/lib/seed-data";

export async function GET(request: Request) {
  await ensureSeedData();
  const url = new URL(request.url);
  const search = url.searchParams.get("search") || "";
  const department = url.searchParams.get("department");
  const feeStatus = url.searchParams.get("feeStatus");

  try {
    let query = db.select().from(students).orderBy(desc(students.id));
    const all = await query;

    let filtered = all;
    if (search) {
      const q = search.toLowerCase();
      filtered = filtered.filter(
        (s) =>
          s.fullName.toLowerCase().includes(q) ||
          s.email.toLowerCase().includes(q) ||
          s.rollNumber.toLowerCase().includes(q)
      );
    }
    if (department && department !== "all") {
      filtered = filtered.filter((s) => s.department === department);
    }
    if (feeStatus && feeStatus !== "all") {
      filtered = filtered.filter((s) => s.feeStatus === feeStatus);
    }

    return NextResponse.json({ students: filtered });
  } catch (error) {
    return NextResponse.json({ error: String(error) }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { fullName, email, rollNumber, department, semester, cgpa, attendanceRate, feeStatus, phone } = body;

    if (!fullName || !email || !rollNumber) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    // Create user record first
    const [createdUser] = await db.insert(users).values({
      fullName,
      email,
      passwordHash: "password123",
      role: "student",
      department: department || "Finance & Accounting",
      phone: phone || "+1 (555) 000-0000",
      avatarUrl: `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(fullName)}`,
    }).returning();

    const [newStudent] = await db.insert(students).values({
      userId: createdUser.id,
      fullName,
      email,
      rollNumber,
      department: department || "Finance & Accounting",
      semester: Number(semester) || 6,
      cgpa: String(cgpa || "3.75"),
      attendanceRate: Number(attendanceRate) || 85,
      feeStatus: feeStatus || "paid",
      phone: phone || "",
      avatarUrl: createdUser.avatarUrl,
    }).returning();

    return NextResponse.json({ student: newStudent }, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: String(error) }, { status: 500 });
  }
}

export async function PUT(request: Request) {
  try {
    const body = await request.json();
    const { id, fullName, email, rollNumber, department, semester, cgpa, attendanceRate, feeStatus } = body;

    if (!id) {
      return NextResponse.json({ error: "Missing student ID" }, { status: 400 });
    }

    const [updated] = await db.update(students).set({
      fullName,
      email,
      rollNumber,
      department,
      semester: Number(semester),
      cgpa: String(cgpa),
      attendanceRate: Number(attendanceRate),
      feeStatus,
    }).where(eq(students.id, id)).returning();

    return NextResponse.json({ student: updated });
  } catch (error) {
    return NextResponse.json({ error: String(error) }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  try {
    const url = new URL(request.url);
    const id = url.searchParams.get("id");
    if (!id) {
      return NextResponse.json({ error: "Missing ID" }, { status: 400 });
    }

    await db.delete(students).where(eq(students.id, Number(id)));
    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json({ error: String(error) }, { status: 500 });
  }
}
