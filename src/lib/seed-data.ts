import { db } from "@/db";
import {
  users,
  students,
  faculty,
  courses,
  attendanceRecords,
  assignments,
  submissions,
  projects,
  announcements,
  feeRecords,
} from "@/db/schema";
import { sql } from "drizzle-orm";

/**
 * Seeds the VSCMS (Dr. Virendra Swarup College of Management Studies) ERP
 * with realistic B-School data. If an older seed is detected (legacy CS401
 * course code) or the database is empty, all tables are truncated and the
 * fresh management-studies dataset is loaded. Otherwise it no-ops so that
 * user-created CRUD rows persist.
 */
export async function ensureSeedData() {
  try {
    const existingUsers = await db.select({ count: sql<number>`count(*)` }).from(users);
    const userCount = Number(existingUsers[0]?.count || 0);

    // Detect legacy Nexus seed by a sentinel course code.
    const legacy = await db.execute(
      sql`SELECT 1 FROM courses WHERE code = 'CS401' LIMIT 1`
    );
    const hasLegacy = Array.isArray(legacy) ? legacy.length > 0 : (legacy as any)?.rowCount > 0;

    if (userCount > 0 && !hasLegacy) {
      return { message: "VSCMS data present", seeded: false };
    }

    console.log("[VSCMS] (Re)seeding management-studies dataset…");

    // Wipe everything (children first via CASCADE) so we start clean.
    await db.execute(sql`
      TRUNCATE TABLE users, students, faculty, courses, attendance_records,
      assignments, submissions, projects, announcements, fee_records
      RESTART IDENTITY CASCADE
    `);

    // ---- Users / personas -------------------------------------------------
    const [adminUser] = await db
      .insert(users)
      .values({
        email: "director@vscms.edu",
        passwordHash: "password123",
        fullName: "Dr. Aradhana Verma",
        role: "admin",
        department: "Director's Office",
        avatarUrl: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=200&auto=format&fit=crop&q=80",
        phone: "+91 98100 00001",
      })
      .returning();

    const [facultyElena] = await db
      .insert(users)
      .values({
        email: "e.rostova@vscms.edu",
        passwordHash: "password123",
        fullName: "Prof. Elena Rostova",
        role: "faculty",
        department: "Marketing Management",
        avatarUrl: "https://images.unsplash.com/photo-1580489944761-15a19d654956?w=200&auto=format&fit=crop&q=80",
        phone: "+91 98100 00002",
      })
      .returning();

    const [facultyMarcus] = await db
      .insert(users)
      .values({
        email: "m.vance@vscms.edu",
        passwordHash: "password123",
        fullName: "Dr. Marcus Vance",
        role: "faculty",
        department: "Operations & SCM",
        avatarUrl: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&auto=format&fit=crop&q=80",
        phone: "+91 98100 00003",
      })
      .returning();

    const [studentAarav] = await db
      .insert(users)
      .values({
        email: "aarav.r@vscms.edu",
        passwordHash: "password123",
        fullName: "Aarav Rivera",
        role: "student",
        department: "Business Analytics",
        avatarUrl: "https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=200&auto=format&fit=crop&q=80",
        phone: "+91 98100 00004",
      })
      .returning();

    const [studentSophia] = await db
      .insert(users)
      .values({
        email: "sophia.c@vscms.edu",
        passwordHash: "password123",
        fullName: "Sophia Chen",
        role: "student",
        department: "Marketing Management",
        avatarUrl: "https://images.unsplash.com/photo-1517841905240-472988babdf9?w=200&auto=format&fit=crop&q=80",
        phone: "+91 98100 00005",
      })
      .returning();

    const [studentDavid] = await db
      .insert(users)
      .values({
        email: "david.k@vscms.edu",
        passwordHash: "password123",
        fullName: "David Kim",
        role: "student",
        department: "Operations & SCM",
        avatarUrl: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=200&auto=format&fit=crop&q=80",
        phone: "+91 98100 00006",
      })
      .returning();

    // ---- Faculty profiles -------------------------------------------------
    await db.insert(faculty).values([
      {
        userId: facultyElena.id,
        fullName: "Prof. Elena Rostova",
        email: "e.rostova@vscms.edu",
        employeeId: "FAC-108",
        department: "Marketing Management",
        designation: "Professor of Marketing",
        specialization: "Consumer Behaviour & Brand Strategy",
        cabinNumber: "Block B · 402",
        phone: "+91 98100 00002",
        avatarUrl: "https://images.unsplash.com/photo-1580489944761-15a19d654956?w=200&auto=format&fit=crop&q=80",
      },
      {
        userId: facultyMarcus.id,
        fullName: "Dr. Marcus Vance",
        email: "m.vance@vscms.edu",
        employeeId: "FAC-114",
        department: "Operations & SCM",
        designation: "Professor & Area Chair",
        specialization: "Supply Chain Analytics & Lean Operations",
        cabinNumber: "Block C · 210",
        phone: "+91 98100 00003",
        avatarUrl: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&auto=format&fit=crop&q=80",
      },
    ]);

    // ---- Student profiles -------------------------------------------------
    const mkStudent = async (
      userId: number,
      fullName: string,
      email: string,
      rollNumber: string,
      department: string,
      cgpa: string,
      attendanceRate: number,
      feeStatus: "paid" | "partial" | "overdue",
      avatarUrl: string,
      program: "MBA" | "BBA" = "MBA"
    ) => {
      const [s] = await db
        .insert(students)
        .values({
          userId,
          fullName,
          email,
          rollNumber,
          department,
          semester: program === "MBA" ? 3 : 5,
          batch: program === "MBA" ? "2024-2026" : "2022-2026",
          cgpa,
          attendanceRate,
          feeStatus,
          section: "A",
          phone: "+91 98100 00000",
          avatarUrl,
        })
        .returning();
      return s;
    };

    const sAarav = await mkStudent(
      studentAarav.id, "Aarav Rivera", "aarav.r@vscms.edu", "MBA2024-088",
      "Business Analytics", "3.88", 91, "paid",
      "https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=200&auto=format&fit=crop&q=80"
    );
    const sSophia = await mkStudent(
      studentSophia.id, "Sophia Chen", "sophia.c@vscms.edu", "MBA2024-042",
      "Marketing Management", "3.94", 96, "paid",
      "https://images.unsplash.com/photo-1517841905240-472988babdf9?w=200&auto=format&fit=crop&q=80"
    );
    const sDavid = await mkStudent(
      studentDavid.id, "David Kim", "david.k@vscms.edu", "MBA2024-105",
      "Operations & SCM", "3.42", 72, "partial",
      "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=200&auto=format&fit=crop&q=80"
    );

    const extras: {
      name: string; email: string; roll: string; dept: string;
      cgpa: string; att: number; fee: "paid" | "partial" | "overdue";
      avatar: string; program: "MBA" | "BBA";
    }[] = [
      { name: "Priya Sharma", email: "priya.s@vscms.edu", roll: "MBA2024-019", dept: "Finance & Accounting", cgpa: "3.79", att: 89, fee: "paid", avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200&auto=format&fit=crop&q=80", program: "MBA" },
      { name: "Lucas Bennett", email: "lucas.b@vscms.edu", roll: "MBA2024-054", dept: "Finance & Accounting", cgpa: "3.65", att: 68, fee: "overdue", avatar: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=200&auto=format&fit=crop&q=80", program: "MBA" },
      { name: "Amara Okonjo", email: "amara.o@vscms.edu", roll: "BBA2022-071", dept: "Human Resource Mgmt", cgpa: "3.91", att: 94, fee: "paid", avatar: "https://images.unsplash.com/photo-1524504388940-b1c1722653e1?w=200&auto=format&fit=crop&q=80", program: "BBA" },
      { name: "Zack Miller", email: "zack.m@vscms.edu", roll: "MBA2024-033", dept: "Operations & SCM", cgpa: "3.55", att: 82, fee: "paid", avatar: "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=200&auto=format&fit=crop&q=80", program: "MBA" },
    ];

    const extraStudents = [];
    for (const row of extras) {
      const [u] = await db
        .insert(users)
        .values({
          email: row.email,
          passwordHash: "password123",
          fullName: row.name,
          role: "student",
          department: row.dept,
          avatarUrl: row.avatar,
        })
        .returning();
      const s = await mkStudent(
        u.id, row.name, row.email, row.roll, row.dept,
        row.cgpa, row.att, row.fee, row.avatar, row.program
      );
      extraStudents.push(s);
    }

    const allStudents = [sAarav, sSophia, sDavid, ...extraStudents];

    // ---- Courses (management curriculum) ---------------------------------
    const [cFM] = await db
      .insert(courses)
      .values({
        code: "FM-201",
        title: "Financial Management & Valuation",
        department: "Finance & Accounting",
        credits: 4,
        semester: 3,
        facultyId: facultyElena.id,
        facultyName: "Dr. A. Verma",
        room: "Lecture Hall 1",
        scheduleDays: "Mon, Wed, Fri",
        scheduleTime: "09:00 – 10:30",
        maxCapacity: 60,
        enrolledCount: 52,
        syllabusSummary: "Time value of money, capital budgeting, cost of capital, DCF valuation, working capital and dividend policy.",
      })
      .returning();

    const [cMKT] = await db
      .insert(courses)
      .values({
        code: "MKT-301",
        title: "Marketing Strategy & Brand Management",
        department: "Marketing Management",
        credits: 4,
        semester: 3,
        facultyId: facultyElena.id,
        facultyName: "Prof. Elena Rostova",
        room: "Lecture Hall 3",
        scheduleDays: "Tue, Thu",
        scheduleTime: "11:00 – 12:30",
        maxCapacity: 55,
        enrolledCount: 49,
        syllabusSummary: "STP, 4Ps, brand equity models, positioning, go-to-market design, pricing architecture and case method.",
      })
      .returning();

    const [cOPS] = await db
      .insert(courses)
      .values({
        code: "OPS-301",
        title: "Operations & Supply Chain Management",
        department: "Operations & SCM",
        credits: 3,
        semester: 3,
        facultyId: facultyMarcus.id,
        facultyName: "Dr. Marcus Vance",
        room: "Case Room 2",
        scheduleDays: "Mon, Wed",
        scheduleTime: "14:00 – 15:30",
        maxCapacity: 50,
        enrolledCount: 44,
        syllabusSummary: "Process analysis, inventory models, forecasting, lean, Six Sigma, network design and procurement strategy.",
      })
      .returning();

    const [cBA] = await db
      .insert(courses)
      .values({
        code: "BA-401",
        title: "Business Analytics & Decision Making",
        department: "Business Analytics",
        credits: 3,
        semester: 3,
        facultyId: facultyElena.id,
        facultyName: "Dr. R. Iyer",
        room: "Analytics Lab 2",
        scheduleDays: "Tue, Thu",
        scheduleTime: "14:00 – 15:30",
        maxCapacity: 45,
        enrolledCount: 42,
        syllabusSummary: "Regression, classification, clustering, A/B testing, dashboards and decision trees with live datasets.",
      })
      .returning();

    // ---- Attendance records ----------------------------------------------
    const todayStr = new Date().toISOString().slice(0, 10);
    const prev1 = new Date(Date.now() - 86400000 * 2).toISOString().slice(0, 10);
    const prev2 = new Date(Date.now() - 86400000 * 4).toISOString().slice(0, 10);

    for (const stu of allStudents) {
      const todayStatus = stu.id === sDavid.id ? "absent" : stu.rollNumber === "MBA2024-054" ? "late" : "present";
      await db.insert(attendanceRecords).values([
        {
          courseId: cFM.id, studentId: stu.id, date: todayStr, status: todayStatus,
          remarks: todayStatus === "late" ? "Joined 12 min late" : todayStatus === "absent" ? "Unexcused" : "On time",
          markedBy: facultyElena.id,
        },
        {
          courseId: cFM.id, studentId: stu.id, date: prev1, status: "present",
          remarks: "Verified", markedBy: facultyElena.id,
        },
        {
          courseId: cMKT.id, studentId: stu.id, date: prev2, status: stu.id === sDavid.id ? "late" : "present",
          remarks: "Case discussion", markedBy: facultyElena.id,
        },
      ]);
    }

    // ---- Assignments (case studies) --------------------------------------
    const [a1] = await db
      .insert(assignments)
      .values({
        courseId: cMKT.id, courseCode: "MKT-301", courseTitle: "Marketing Strategy & Brand Management",
        title: "Case Study — Pricing Dilemma at a D2C FMCG Brand",
        description: "Analyse the margin-vs-volume trade-off for a direct-to-consumer snacks brand and present a 3-tier pricing architecture with elasticity assumptions.",
        dueDate: "2025-04-05", maxPoints: 100, weightage: "20%", status: "published",
        createdBy: facultyElena.id, createdByName: "Prof. Elena Rostova",
      })
      .returning();

    const [a2] = await db
      .insert(assignments)
      .values({
        courseId: cBA.id, courseCode: "BA-401", courseTitle: "Business Analytics & Decision Making",
        title: "Lab 3 — Churn Prediction on Telecom Dataset",
        description: "Build a logistic regression and a gradient-boosted model on the supplied telco dataset; submit a 2-page memo with lift chart and business recommendation.",
        dueDate: "2025-04-12", maxPoints: 100, weightage: "15%", status: "published",
        createdBy: facultyElena.id, createdByName: "Dr. R. Iyer",
      })
      .returning();

    const [a3] = await db
      .insert(assignments)
      .values({
        courseId: cOPS.id, courseCode: "OPS-301", courseTitle: "Operations & Supply Chain Management",
        title: "Milestone 2 — Network Redesign for a Retail Chain",
        description: "Propose a 3-echelon distribution network minimising total landed cost while keeping 95% service level; show your linear-program formulation.",
        dueDate: "2025-04-18", maxPoints: 100, weightage: "15%", status: "published",
        createdBy: facultyMarcus.id, createdByName: "Dr. Marcus Vance",
      })
      .returning();

    // ---- Submissions ------------------------------------------------------
    await db.insert(submissions).values([
      {
        assignmentId: a1.id, studentId: sAarav.id, studentName: "Aarav Rivera", studentRoll: "MBA2024-088",
        content: "Submitted deck + spreadsheet: 3-tier pricing with 11% projected margin uplift.",
        submittedAt: "2025-03-24 14:32", grade: 96,
        feedback: "Sharp elasticity reasoning. The sensitivity table on page 6 was excellent.",
        status: "graded",
      },
      {
        assignmentId: a1.id, studentId: sSophia.id, studentName: "Sophia Chen", studentRoll: "MBA2024-042",
        content: "Brand-equity framing + pricing ladder; competitor benchmark included.",
        submittedAt: "2025-03-24 11:15", grade: 98,
        feedback: "Impeccable structure and very strong recommendation. Model answer.",
        status: "graded",
      },
      {
        assignmentId: a2.id, studentId: sAarav.id, studentName: "Aarav Rivera", studentRoll: "MBA2024-088",
        content: "Memo + notebook link. XGBoost AUC 0.81, top-10% lift 3.4x.",
        submittedAt: "2025-03-26 09:10", grade: null, feedback: null, status: "submitted",
      },
    ]);

    // ---- Capstone / consulting projects ----------------------------------
    await db.insert(projects).values([
      {
        title: "Go-to-Market Strategy for a D2C Personal-Care Brand",
        description: "Live consulting engagement: channel mix, pricing, influencer plan and 12-month P&L for a seed-stage D2C brand.",
        domain: "Marketing Consulting",
        mentorFacultyId: facultyElena.id, mentorName: "Prof. Elena Rostova",
        leadStudentName: "Sophia Chen", teamMembers: "Sophia Chen, Priya Sharma",
        status: "under_review", completionPercentage: 92,
        githubUrl: "https://github.com/vscms-consulting/d2c-gtm", demoUrl: "https://vscms.dev/gtm",
      },
      {
        title: "Supply-Chain Network Redesign for a QSR Chain",
        description: "Re-optimise warehouse locations and last-mile routing for a 120-outlet quick-service restaurant chain.",
        domain: "Operations & SCM",
        mentorFacultyId: facultyMarcus.id, mentorName: "Dr. Marcus Vance",
        leadStudentName: "Aarav Rivera", teamMembers: "Aarav Rivera, David Kim, Zack Miller",
        status: "in_progress", completionPercentage: 78,
        githubUrl: "https://github.com/vscms-consulting/qsr-network", demoUrl: "https://vscms.dev/qsr",
      },
      {
        title: "Credit-Risk Scorecard for a Fintech Lender",
        description: "Build a WoE/IV-based scorecard with reject-inference and a board-ready policy document.",
        domain: "Finance & Analytics",
        mentorFacultyId: facultyElena.id, mentorName: "Dr. A. Verma",
        leadStudentName: "Priya Sharma", teamMembers: "Priya Sharma, Lucas Bennett",
        status: "in_progress", completionPercentage: 60,
        githubUrl: "https://github.com/vscms-consulting/risk-scorecard", demoUrl: "https://vscms.dev/risk",
      },
      {
        title: "People-Analytics Dashboard for Attrition",
        description: "HR analytics capstone: attrition drivers, flight-risk model and a retention playbook.",
        domain: "HR Analytics",
        mentorFacultyId: facultyMarcus.id, mentorName: "Dr. M. Vance",
        leadStudentName: "Amara Okonjo", teamMembers: "Amara Okonjo, Sophia Chen",
        status: "completed", completionPercentage: 100,
        githubUrl: "https://github.com/vscms-consulting/people-analytics", demoUrl: "https://vscms.dev/hr",
      },
    ]);

    // ---- Announcements ----------------------------------------------------
    await db.insert(announcements).values([
      {
        title: "Mid-Term Examination Timetable Released (Trimester II)",
        content: "The mid-term timetable is live on the student portal. Case-study submissions close 48 hours before the written exam in each course.",
        category: "academic", authorName: "Examinations Office", targetRole: "all", date: "Today",
      },
      {
        title: "Case-O-Mania 2025 — National B-School Case Competition",
        content: "Registrations open for VSCMS's flagship case competition. ₹2.5L prize pool, 40 partner colleges, live jury from industry.",
        category: "event", authorName: "Student Council", targetRole: "students", date: "Yesterday",
      },
      {
        title: "URGENT — Campus Wi-Fi Maintenance, Saturday 02:00–06:00",
        content: "The academic block wireless controllers will be upgraded. Plan offline study; the LMS may be intermittently unavailable.",
        category: "urgent", authorName: "IT Services", targetRole: "all", date: "2 days ago",
      },
      {
        title: "HUL Summer Internship Drive — Shortlist Out",
        content: "The shortlist for the Hindustan Unilever summer internship process is published. Round 1 guesstimate is on 28 Apr, 10:00 in LH-2.",
        category: "placement", authorName: "Placements Cell", targetRole: "students", date: "3 days ago",
      },
    ]);

    // ---- Fee records ------------------------------------------------------
    for (const stu of allStudents) {
      await db.insert(feeRecords).values({
        studentId: stu.id,
        studentName: stu.fullName,
        rollNumber: stu.rollNumber,
        semester: stu.semester,
        amountDue: "145000.00",
        amountPaid: stu.feeStatus === "paid" ? "145000.00" : stu.feeStatus === "partial" ? "72500.00" : "0.00",
        dueDate: "2025-04-30",
        status: stu.feeStatus,
        lastPaymentDate: stu.feeStatus !== "overdue" ? "2025-02-15" : undefined,
      });
    }

    console.log("[VSCMS] Seed complete.");
    return { message: "VSCMS dataset seeded", seeded: true };
  } catch (error) {
    console.error("[VSCMS] Seed error:", error);
    return { error: String(error) };
  }
}
