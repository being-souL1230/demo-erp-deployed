"use client";

import React, { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import Sidebar, { NavTab } from "@/components/Sidebar";
import Header from "@/components/Header";
import { ToastProvider, useToast } from "@/components/Toast";
import DashboardView from "@/components/DashboardView";
import AttendanceView from "@/components/AttendanceView";
import CoursesView from "@/components/CoursesView";
import AssignmentsView from "@/components/AssignmentsView";
import ProjectsView from "@/components/ProjectsView";
import StudentsView from "@/components/StudentsView";
import FacultyView from "@/components/FacultyView";
import FinanceView from "@/components/FinanceView";
import AnnouncementsView from "@/components/AnnouncementsView";
import { UserProfile } from "@/types/erp";

const DEMO_STATS = {
  summary: {
    totalStudents: 1840,
    totalFaculty: 96,
    activeCourses: 28,
    totalProjects: 42,
    avgAttendance: 88.5,
    feeCollectionRate: 94,
  },
  charts: {
    weeklyAttendanceData: [
      { day: "Mon", cs: 94, robotics: 91, overall: 92.5 },
      { day: "Tue", cs: 92, robotics: 88, overall: 90.0 },
      { day: "Wed", cs: 96, robotics: 93, overall: 94.5 },
      { day: "Thu", cs: 89, robotics: 86, overall: 87.5 },
      { day: "Fri", cs: 91, robotics: 89, overall: 90.0 },
    ],
    departmentStats: [
      { department: "Finance & Accounting", students: 1240, avgCgpa: 3.82, attendance: 92 },
      { department: "Marketing Management", students: 860, avgCgpa: 3.65, attendance: 86 },
      { department: "Business Analytics", students: 540, avgCgpa: 3.74, attendance: 90 },
      { department: "Operations & SCM", students: 480, avgCgpa: 3.58, attendance: 84 },
    ],
    gradeDistribution: [
      { grade: "A+ (90-100%)", count: 42, color: "#10b981" },
      { grade: "A (80-89%)", count: 68, color: "#3b82f6" },
      { grade: "B (70-79%)", count: 35, color: "#8b5cf6" },
      { grade: "C (60-69%)", count: 12, color: "#f59e0b" },
      { grade: "Below 60%", count: 4, color: "#ef4444" },
    ],
    projectBreakdown: [
      { status: "Completed", count: 8 },
      { status: "Under Review", count: 6 },
      { status: "In Progress", count: 22 },
      { status: "Ideation", count: 6 },
    ],
  },
  lowAttendanceAlerts: [],
  recentAnnouncements: [],
};

const DEMO_USERS: Record<"admin" | "faculty" | "student", UserProfile> = {
  admin: {
    id: 1,
    fullName: "Dr. Aradhana Verma",
    email: "director@vscms.edu",
    role: "admin",
    department: "Director's Office",
    avatarUrl:
      "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=200&auto=format&fit=crop&q=80",
    phone: "+91 98100 00001",
  },
  faculty: {
    id: 2,
    fullName: "Prof. Elena Rostova",
    email: "e.rostova@vscms.edu",
    role: "faculty",
    department: "Marketing Management",
    avatarUrl:
      "https://images.unsplash.com/photo-1580489944761-15a19d654956?w=200&auto=format&fit=crop&q=80",
    phone: "+91 98100 00002",
  },
  student: {
    id: 3,
    fullName: "Aarav Rivera",
    email: "aarav.r@vscms.edu",
    role: "student",
    department: "Business Analytics",
    avatarUrl:
      "https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=200&auto=format&fit=crop&q=80",
    phone: "+91 98100 00004",
  },
};

function ERPShell() {
  const router = useRouter();
  const { showToast } = useToast();
  const [currentTab, setCurrentTab] = useState<NavTab>("dashboard");
  const [currentUser, setCurrentUser] = useState<UserProfile | null>(null);
  const [stats, setStats] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [booting, setBooting] = useState(true);

  // On mount, restore session from localStorage + verify with the server.
  useEffect(() => {
    const demoUser = DEMO_USERS.admin;

    window.localStorage.setItem("vscms-user-email", demoUser.email);
    setCurrentUser(demoUser);
    setBooting(false);
  }, []);

  const fetchStats = useCallback(async () => {
    setIsLoading(true);
    try {
      setStats(DEMO_STATS);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (currentUser) fetchStats();
  }, [currentUser, fetchStats]);

  const handleSwitchRoleQuick = async (
    role: "admin" | "faculty" | "student",
    email?: string
  ) => {
    setIsLoading(true);
    try {
      const targetUser = DEMO_USERS[role];
      const targetEmail = email || targetUser.email;

      setCurrentUser(targetUser);
      window.localStorage.setItem("vscms-user-email", targetEmail);
      showToast(`Switched to ${targetUser.fullName}`, "info");
    } finally {
      setIsLoading(false);
    }
  };

  const handleSignOut = () => {
    window.localStorage.removeItem("vscms-user-email");
    router.replace("/login");
  };

  if (booting || !currentUser) {
    return (
      <div className="min-h-screen bg-paper text-ink flex items-center justify-center">
        <div className="border-2 border-ink hard-red bg-paper px-6 py-4 flex items-center gap-3">
          <span className="inline-block w-3 h-3 bg-brand live-dot" />
          <span className="font-mono-x text-xs tracking-[0.3em] uppercase">
            Verifying credentials…
          </span>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-paper text-ink flex font-sans antialiased">
      <Sidebar
        currentTab={currentTab}
        onSelectTab={setCurrentTab}
        currentUser={currentUser}
        onSwitchUserModal={handleSignOut}
      />

      <div className="flex-1 flex flex-col min-w-0 h-screen overflow-y-auto">
        <Header
          currentUser={currentUser}
          onSwitchRoleQuick={handleSwitchRoleQuick}
          onRefreshData={fetchStats}
          isLoading={isLoading}
          onOpenQuickAction={() => setCurrentTab("attendance")}
        />

        <main className="p-6 md:p-8 max-w-7xl w-full mx-auto pb-16">
          {currentTab === "dashboard" && (
            <DashboardView stats={stats} currentUser={currentUser} onNavigate={setCurrentTab} />
          )}
          {currentTab === "attendance" && <AttendanceView currentUser={currentUser} />}
          {currentTab === "courses" && <CoursesView currentUser={currentUser} />}
          {currentTab === "assignments" && <AssignmentsView currentUser={currentUser} />}
          {currentTab === "projects" && <ProjectsView currentUser={currentUser} />}
          {currentTab === "students" && <StudentsView currentUser={currentUser} />}
          {currentTab === "faculty" && <FacultyView currentUser={currentUser} />}
          {currentTab === "finance" && <FinanceView currentUser={currentUser} />}
          {currentTab === "announcements" && <AnnouncementsView currentUser={currentUser} />}
        </main>
      </div>
    </div>
  );
}

export default function ERPApp() {
  return (
    <ToastProvider>
      <ERPShell />
    </ToastProvider>
  );
}
