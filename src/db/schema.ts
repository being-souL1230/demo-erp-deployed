import { pgTable, serial, text, integer, timestamp, numeric } from "drizzle-orm/pg-core";

export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  email: text("email").notNull().unique(),
  passwordHash: text("password_hash").notNull(),
  fullName: text("full_name").notNull(),
  role: text("role").notNull().default("student"), // 'admin' | 'faculty' | 'student'
  department: text("department").notNull().default("Computer Science & AI"),
  avatarUrl: text("avatar_url"),
  phone: text("phone"),
  status: text("status").notNull().default("active"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const students = pgTable("students", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").references(() => users.id, { onDelete: "cascade" }),
  fullName: text("full_name").notNull(),
  email: text("email").notNull(),
  rollNumber: text("roll_number").notNull().unique(),
  department: text("department").notNull(),
  semester: integer("semester").notNull().default(6),
  batch: text("batch").notNull().default("2022-2026"),
  cgpa: numeric("cgpa", { precision: 3, scale: 2 }).notNull().default("3.75"),
  attendanceRate: integer("attendance_rate").notNull().default(88),
  feeStatus: text("fee_status").notNull().default("paid"), // 'paid' | 'partial' | 'overdue'
  section: text("section").notNull().default("A"),
  phone: text("phone"),
  avatarUrl: text("avatar_url"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const faculty = pgTable("faculty", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").references(() => users.id, { onDelete: "cascade" }),
  fullName: text("full_name").notNull(),
  email: text("email").notNull(),
  employeeId: text("employee_id").notNull().unique(),
  department: text("department").notNull(),
  designation: text("designation").notNull().default("Associate Professor"),
  specialization: text("specialization"),
  cabinNumber: text("cabin_number").default("B-304"),
  phone: text("phone"),
  avatarUrl: text("avatar_url"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const courses = pgTable("courses", {
  id: serial("id").primaryKey(),
  code: text("code").notNull().unique(),
  title: text("title").notNull(),
  department: text("department").notNull(),
  credits: integer("credits").notNull().default(4),
  semester: integer("semester").notNull().default(6),
  facultyId: integer("faculty_id").references(() => users.id, { onDelete: "set null" }),
  facultyName: text("faculty_name"),
  room: text("room").notNull().default("LH-101"),
  scheduleDays: text("schedule_days").notNull().default("Mon, Wed, Fri"),
  scheduleTime: text("schedule_time").notNull().default("10:00 AM - 11:30 AM"),
  maxCapacity: integer("max_capacity").notNull().default(60),
  enrolledCount: integer("enrolled_count").notNull().default(42),
  syllabusSummary: text("syllabus_summary"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const attendanceRecords = pgTable("attendance_records", {
  id: serial("id").primaryKey(),
  courseId: integer("course_id").references(() => courses.id, { onDelete: "cascade" }),
  studentId: integer("student_id").references(() => students.id, { onDelete: "cascade" }),
  date: text("date").notNull(), // YYYY-MM-DD
  status: text("status").notNull().default("present"), // 'present' | 'absent' | 'late' | 'excused'
  remarks: text("remarks"),
  markedBy: integer("marked_by").references(() => users.id, { onDelete: "set null" }),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const assignments = pgTable("assignments", {
  id: serial("id").primaryKey(),
  courseId: integer("course_id").references(() => courses.id, { onDelete: "cascade" }),
  courseCode: text("course_code"),
  courseTitle: text("course_title"),
  title: text("title").notNull(),
  description: text("description").notNull(),
  dueDate: text("due_date").notNull(),
  maxPoints: integer("max_points").notNull().default(100),
  weightage: text("weightage").default("15%"),
  status: text("status").notNull().default("published"), // 'published' | 'draft' | 'closed'
  createdBy: integer("created_by").references(() => users.id, { onDelete: "set null" }),
  createdByName: text("created_by_name"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const submissions = pgTable("submissions", {
  id: serial("id").primaryKey(),
  assignmentId: integer("assignment_id").references(() => assignments.id, { onDelete: "cascade" }),
  studentId: integer("student_id").references(() => students.id, { onDelete: "cascade" }),
  studentName: text("student_name"),
  studentRoll: text("student_roll"),
  content: text("content").notNull(),
  submittedAt: text("submitted_at").notNull(),
  grade: integer("grade"),
  feedback: text("feedback"),
  status: text("status").notNull().default("submitted"), // 'submitted' | 'graded' | 'late'
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const projects = pgTable("projects", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  description: text("description").notNull(),
  domain: text("domain").notNull().default("AI & Machine Learning"),
  mentorFacultyId: integer("mentor_faculty_id").references(() => users.id, { onDelete: "set null" }),
  mentorName: text("mentor_name"),
  leadStudentName: text("lead_student_name").notNull(),
  teamMembers: text("team_members").notNull(),
  status: text("status").notNull().default("in_progress"), // 'ideation' | 'in_progress' | 'under_review' | 'completed'
  completionPercentage: integer("completion_percentage").notNull().default(40),
  githubUrl: text("github_url"),
  demoUrl: text("demo_url"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const announcements = pgTable("announcements", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  content: text("content").notNull(),
  category: text("category").notNull().default("academic"), // 'academic' | 'urgent' | 'event' | 'placement'
  authorName: text("author_name").notNull().default("Dean Office"),
  targetRole: text("target_role").notNull().default("all"),
  date: text("date").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const feeRecords = pgTable("fee_records", {
  id: serial("id").primaryKey(),
  studentId: integer("student_id").references(() => students.id, { onDelete: "cascade" }),
  studentName: text("student_name").notNull(),
  rollNumber: text("roll_number").notNull(),
  semester: integer("semester").notNull().default(6),
  amountDue: numeric("amount_due").notNull().default("6500"),
  amountPaid: numeric("amount_paid").notNull().default("6500"),
  dueDate: text("due_date").notNull(),
  status: text("status").notNull().default("paid"), // 'paid' | 'partial' | 'overdue'
  lastPaymentDate: text("last_payment_date"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});
