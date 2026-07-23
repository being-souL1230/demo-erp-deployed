import { NextResponse } from "next/server";
import { db } from "@/db";
import { attendanceRecords, students, courses } from "@/db/schema";
import { eq, and } from "drizzle-orm";
import { ensureSeedData } from "@/lib/seed-data";

export async function GET(request: Request) {
  await ensureSeedData();
  const url = new URL(request.url);
  const courseIdParam = url.searchParams.get("courseId");
  const dateParam = url.searchParams.get("date") || new Date().toISOString().slice(0, 10);

  try {
    const allStudents = await db.select().from(students);
    const allCourses = await db.select().from(courses);

    let selectedCourse = allCourses[0];
    if (courseIdParam) {
      const found = allCourses.find((c) => c.id === Number(courseIdParam));
      if (found) selectedCourse = found;
    }

    let records: (typeof attendanceRecords.$inferSelect)[] = [];
    if (selectedCourse) {
      records = await db
        .select()
        .from(attendanceRecords)
        .where(
          and(
            eq(attendanceRecords.courseId, selectedCourse.id),
            eq(attendanceRecords.date, dateParam)
          )
        );
    }

    const roster = allStudents.map((st) => {
      const rec = records.find((r) => r.studentId === st.id);
      return {
        studentId: st.id,
        fullName: st.fullName,
        rollNumber: st.rollNumber,
        department: st.department,
        overallAttendance: st.attendanceRate,
        avatarUrl: st.avatarUrl,
        status: rec ? rec.status : "present",
        remarks: rec ? rec.remarks : "",
        recordId: rec ? rec.id : null,
      };
    });

    const presentCount = roster.filter((r) => r.status === "present").length;
    const lateCount = roster.filter((r) => r.status === "late").length;
    const absentCount = roster.filter((r) => r.status === "absent").length;
    const excusedCount = roster.filter((r) => r.status === "excused").length;

    return NextResponse.json({
      course: selectedCourse,
      date: dateParam,
      courses: allCourses,
      roster,
      stats: {
        total: roster.length,
        present: presentCount,
        late: lateCount,
        absent: absentCount,
        excused: excusedCount,
        presentPercent: roster.length > 0 ? Math.round(((presentCount + lateCount * 0.5) / roster.length) * 100) : 100,
      },
    });
  } catch (error) {
    return NextResponse.json({ error: String(error) }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { courseId, date, updates } = body;

    if (!courseId || !date || !Array.isArray(updates)) {
      return NextResponse.json({ error: "Invalid parameters" }, { status: 400 });
    }

    for (const item of updates) {
      const existing = await db
        .select()
        .from(attendanceRecords)
        .where(
          and(
            eq(attendanceRecords.courseId, Number(courseId)),
            eq(attendanceRecords.studentId, Number(item.studentId)),
            eq(attendanceRecords.date, date)
          )
        );

      if (existing.length > 0) {
        await db
          .update(attendanceRecords)
          .set({ status: item.status, remarks: item.remarks || "" })
          .where(eq(attendanceRecords.id, existing[0].id));
      } else {
        await db.insert(attendanceRecords).values({
          courseId: Number(courseId),
          studentId: Number(item.studentId),
          date,
          status: item.status,
          remarks: item.remarks || "",
        });
      }
    }

    return NextResponse.json({ success: true, message: "Attendance saved successfully" });
  } catch (error) {
    return NextResponse.json({ error: String(error) }, { status: 500 });
  }
}
