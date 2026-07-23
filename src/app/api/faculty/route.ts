import { NextResponse } from "next/server";
import { db } from "@/db";
import { faculty, users } from "@/db/schema";
import { eq, desc } from "drizzle-orm";
import { ensureSeedData } from "@/lib/seed-data";

export async function GET(request: Request) {
  await ensureSeedData();
  const url = new URL(request.url);
  const search = url.searchParams.get("search") || "";
  const department = url.searchParams.get("department");

  try {
    let all = await db.select().from(faculty).orderBy(desc(faculty.id));
    if (search) {
      const q = search.toLowerCase();
      all = all.filter((f) => f.fullName.toLowerCase().includes(q) || f.email.toLowerCase().includes(q) || f.specialization?.toLowerCase().includes(q));
    }
    if (department && department !== "all") {
      all = all.filter((f) => f.department === department);
    }
    return NextResponse.json({ faculty: all });
  } catch (error) {
    return NextResponse.json({ error: String(error) }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { fullName, email, employeeId, department, designation, specialization, cabinNumber, phone } = body;

    const [createdUser] = await db.insert(users).values({
      fullName,
      email,
      passwordHash: "password123",
      role: "faculty",
      department: department || "Finance & Accounting",
      phone: phone || "+1 (555) 123-4567",
      avatarUrl: `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(fullName)}`,
    }).returning();

    const [newFaculty] = await db.insert(faculty).values({
      userId: createdUser.id,
      fullName,
      email,
      employeeId: employeeId || `FAC-${Math.floor(100 + Math.random() * 900)}`,
      department: department || "Finance & Accounting",
      designation: designation || "Associate Professor",
      specialization: specialization || "Artificial Intelligence",
      cabinNumber: cabinNumber || "Tower A - 302",
      phone: phone || "",
      avatarUrl: createdUser.avatarUrl,
    }).returning();

    return NextResponse.json({ faculty: newFaculty }, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: String(error) }, { status: 500 });
  }
}

export async function PUT(request: Request) {
  try {
    const body = await request.json();
    const { id, fullName, email, department, designation, specialization, cabinNumber } = body;

    const [updated] = await db.update(faculty).set({
      fullName,
      email,
      department,
      designation,
      specialization,
      cabinNumber,
    }).where(eq(faculty.id, id)).returning();

    return NextResponse.json({ faculty: updated });
  } catch (error) {
    return NextResponse.json({ error: String(error) }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  try {
    const url = new URL(request.url);
    const id = url.searchParams.get("id");
    if (!id) return NextResponse.json({ error: "Missing ID" }, { status: 400 });

    await db.delete(faculty).where(eq(faculty.id, Number(id)));
    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json({ error: String(error) }, { status: 500 });
  }
}
