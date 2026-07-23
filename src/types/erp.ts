export type UserRole = "admin" | "faculty" | "student";

export interface UserProfile {
  id: number;
  fullName: string;
  email: string;
  role: UserRole;
  department: string;
  avatarUrl?: string | null;
  phone?: string | null;
  studentMeta?: any;
  facultyMeta?: any;
}

export interface Student {
  id: number;
  userId?: number;
  fullName: string;
  email: string;
  rollNumber: string;
  department: string;
  semester: number;
  batch: string;
  cgpa: string;
  attendanceRate: number;
  feeStatus: "paid" | "partial" | "overdue";
  section: string;
  phone?: string | null;
  avatarUrl?: string | null;
}

export interface FacultyMember {
  id: number;
  userId?: number;
  fullName: string;
  email: string;
  employeeId: string;
  department: string;
  designation: string;
  specialization?: string | null;
  cabinNumber?: string | null;
  phone?: string | null;
  avatarUrl?: string | null;
}

export interface Course {
  id: number;
  code: string;
  title: string;
  department: string;
  credits: number;
  semester: number;
  facultyName?: string | null;
  room: string;
  scheduleDays: string;
  scheduleTime: string;
  maxCapacity: number;
  enrolledCount: number;
  syllabusSummary?: string | null;
}

export interface AttendanceRosterItem {
  studentId: number;
  fullName: string;
  rollNumber: string;
  department: string;
  overallAttendance: number;
  avatarUrl?: string | null;
  status: "present" | "late" | "absent" | "excused";
  remarks?: string;
  recordId?: number | null;
}

export interface Assignment {
  id: number;
  courseId: number;
  courseCode: string;
  courseTitle: string;
  title: string;
  description: string;
  dueDate: string;
  maxPoints: number;
  weightage: string;
  status: string;
  createdByName?: string | null;
  submissionCount?: number;
  gradedCount?: number;
}

export interface Submission {
  id: number;
  assignmentId: number;
  studentId?: number | null;
  studentName: string;
  studentRoll: string;
  content: string;
  submittedAt: string;
  grade?: number | null;
  feedback?: string | null;
  status: "submitted" | "graded" | "late";
}

export interface Project {
  id: number;
  title: string;
  description: string;
  domain: string;
  mentorName?: string | null;
  leadStudentName: string;
  teamMembers: string;
  status: "ideation" | "in_progress" | "under_review" | "completed";
  completionPercentage: number;
  githubUrl?: string | null;
  demoUrl?: string | null;
}

export interface Announcement {
  id: number;
  title: string;
  content: string;
  category: "academic" | "urgent" | "event" | "placement";
  authorName: string;
  targetRole: string;
  date: string;
}

export interface FeeRecord {
  id: number;
  studentId: number;
  studentName: string;
  rollNumber: string;
  semester: number;
  amountDue: string;
  amountPaid: string;
  dueDate: string;
  status: "paid" | "partial" | "overdue";
  lastPaymentDate?: string | null;
}
