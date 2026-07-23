import { NextResponse } from "next/server";
import { db } from "@/db";
import { users, students, faculty, courses, attendanceRecords, assignments, projects, feeRecords, announcements } from "@/db/schema";
import { sql } from "drizzle-orm";
import { ensureSeedData } from "@/lib/seed-data";

export async function GET() {
  await ensureSeedData();
  try {
    const studentList = await db.select().from(students);
    const facultyList = await db.select().from(faculty);
    const courseList = await db.select().from(courses);
    const projectList = await db.select().from(projects);
    const feeList = await db.select().from(feeRecords);
    const announceList = await db.select().from(announcements).limit(5);

    const totalStudents = studentList.length || 0;
    const totalFaculty = facultyList.length || 0;
    const activeCourses = courseList.length || 0;
    const totalProjects = projectList.length || 0;

    let avgAttendance = 88.5;
    if (studentList.length > 0) {
      const sum = studentList.reduce((acc, curr) => acc + (curr.attendanceRate || 0), 0);
      avgAttendance = Math.round((sum / studentList.length) * 10) / 10;
    }

    const paidCount = feeList.filter((f) => f.status === "paid").length;
    const feeCollectionRate = feeList.length > 0 ? Math.round((paidCount / feeList.length) * 100) : 92;

    // Attendance weekly trends
    const weeklyAttendanceData = [
      { day: "Mon", cs: 94, robotics: 91, overall: 92.5 },
      { day: "Tue", cs: 92, robotics: 88, overall: 90.0 },
      { day: "Wed", cs: 96, robotics: 93, overall: 94.5 },
      { day: "Thu", cs: 89, robotics: 86, overall: 87.5 },
      { day: "Fri", cs: 91, robotics: 89, overall: 90.0 },
    ];

    // Department breakdown
    const departmentStats = [
      { department: "Finance & Accounting", students: 1240, avgCgpa: 3.82, attendance: 92 },
      { department: "Marketing Management", students: 860, avgCgpa: 3.65, attendance: 86 },
      { department: "Business Analytics", students: 540, avgCgpa: 3.74, attendance: 90 },
      { department: "Operations & SCM", students: 480, avgCgpa: 3.58, attendance: 84 },
    ];

    // Grade distribution curve
    const gradeDistribution = [
      { grade: "A+ (90-100%)", count: 42, color: "#10b981" },
      { grade: "A (80-89%)", count: 68, color: "#3b82f6" },
      { grade: "B (70-79%)", count: 35, color: "#8b5cf6" },
      { grade: "C (60-69%)", count: 12, color: "#f59e0b" },
      { grade: "Below 60%", count: 4, color: "#ef4444" },
    ];

    // Project progress breakdown
    const projectBreakdown = [
      { status: "Completed", count: projectList.filter((p) => p.status === "completed").length },
      { status: "Under Review", count: projectList.filter((p) => p.status === "under_review").length },
      { status: "In Progress", count: projectList.filter((p) => p.status === "in_progress").length },
      { status: "Ideation", count: projectList.filter((p) => p.status === "ideation").length },
    ];

    // Low attendance alerts (<75%)
    const lowAttendanceStudents = studentList.filter((s) => s.attendanceRate < 75);

    return NextResponse.json({
      summary: {
        totalStudents,
        totalFaculty,
        activeCourses,
        totalProjects,
        avgAttendance,
        feeCollectionRate,
      },
      charts: {
        weeklyAttendanceData,
        departmentStats,
        gradeDistribution,
        projectBreakdown,
      },
      lowAttendanceAlerts: lowAttendanceStudents,
      recentAnnouncements: announceList,
    });
  } catch (error) {
    return NextResponse.json({ error: String(error) }, { status: 500 });
  }
}
