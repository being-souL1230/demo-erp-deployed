import { NextResponse } from "next/server";
import { db } from "@/db";
import { users, students, faculty } from "@/db/schema";
import { eq } from "drizzle-orm";
import { ensureSeedData } from "@/lib/seed-data";

const DEMO_USERS = {
  "director@vscms.edu": {
    id: 1,
    fullName: "Dr. Aradhana Verma",
    email: "director@vscms.edu",
    role: "admin",
    department: "Director's Office",
    avatarUrl:
      "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=200&auto=format&fit=crop&q=80",
    phone: "+91 98100 00001",
  },
  "e.rostova@vscms.edu": {
    id: 2,
    fullName: "Prof. Elena Rostova",
    email: "e.rostova@vscms.edu",
    role: "faculty",
    department: "Marketing Management",
    avatarUrl:
      "https://images.unsplash.com/photo-1580489944761-15a19d654956?w=200&auto=format&fit=crop&q=80",
    phone: "+91 98100 00002",
  },
  "aarav.r@vscms.edu": {
    id: 3,
    fullName: "Aarav Rivera",
    email: "aarav.r@vscms.edu",
    role: "student",
    department: "Business Analytics",
    avatarUrl:
      "https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=200&auto=format&fit=crop&q=80",
    phone: "+91 98100 00004",
  },
} as const;

/**
 * VSCMS default credentials:
 *   Director / Admin   — email: director@vscms.edu       password: admin
 *   Faculty            — email: e.rostova@vscms.edu     password: faculty
 *   (also: m.vance@vscms.edu / faculty)
 *   Student            — email: aarav.r@vscms.edu       password: student
 *   (any seeded student email works with password 'student')
 */
export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => ({}));
    let { email, password, role } = body as { email?: string; password?: string; role?: string };
    email = (email || "").toString().trim().toLowerCase();
    password = (password || "").toString();

    // Role-based quick-login uses the default password for that role.
    if (role && !email) {
      email =
        role === "admin"
          ? "director@vscms.edu"
          : role === "faculty"
          ? "e.rostova@vscms.edu"
          : "aarav.r@vscms.edu";
      if (!password) password = role;
    }

    const fallbackDemoUser = DEMO_USERS[email as keyof typeof DEMO_USERS];
    const fallbackDemoPassword =
      email === "director@vscms.edu" ? "admin" : email === "e.rostova@vscms.edu" ? "faculty" : "student";

    if (fallbackDemoUser && password === fallbackDemoPassword) {
      return NextResponse.json({
        success: true,
        user: {
          ...fallbackDemoUser,
          studentMeta: null,
          facultyMeta: null,
        },
      });
    }

    await ensureSeedData();

    if (!email) {
      return NextResponse.json({ error: "Email is required" }, { status: 400 });
    }

    const found = await db.select().from(users).where(eq(users.email, email)).limit(1);
    if (found.length === 0) {
      return NextResponse.json({ error: "No account found with that email" }, { status: 404 });
    }
    const user = found[0];

    // Determine the expected default password for this user's role. In a real
    // product you'd verify a hashed password here; for the demo we use the
    // role-name default (admin/faculty/student) that the seed writes.
    const expected =
      user.role === "admin" ? "admin" : user.role === "faculty" ? "faculty" : "student";

    if (password !== expected) {
      return NextResponse.json({ error: "Invalid password" }, { status: 401 });
    }

    let studentMeta = null;
    let facultyMeta = null;
    if (user.role === "student") {
      const st = await db.select().from(students).where(eq(students.userId, user.id)).limit(1);
      studentMeta = st[0] || null;
    } else if (user.role === "faculty") {
      const fc = await db.select().from(faculty).where(eq(faculty.userId, user.id)).limit(1);
      facultyMeta = fc[0] || null;
    }

    return NextResponse.json({
      success: true,
      user: {
        id: user.id,
        fullName: user.fullName,
        email: user.email,
        role: user.role,
        department: user.department,
        avatarUrl: user.avatarUrl,
        phone: user.phone,
        studentMeta,
        facultyMeta,
      },
    });
  } catch (error) {
    return NextResponse.json({ error: String(error) }, { status: 500 });
  }
}
