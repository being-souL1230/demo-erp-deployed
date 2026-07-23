"use client";

import React, { useState, useEffect } from "react";
import {
  CalendarCheck,
  CheckCircle2,
  AlertTriangle,
  Clock,
  UserX,
  ShieldAlert,
  Save,
  Check,
  Filter,
} from "lucide-react";
import { Course, AttendanceRosterItem, UserProfile } from "@/types/erp";
import { useToast } from "./Toast";

interface AttendanceViewProps {
  currentUser: UserProfile;
}

export default function AttendanceView({ currentUser }: AttendanceViewProps) {
  const { showToast } = useToast();
  const [courses, setCourses] = useState<Course[]>([]);
  const [selectedCourseId, setSelectedCourseId] = useState<number | null>(null);
  const [selectedDate, setSelectedDate] = useState<string>(
    new Date().toISOString().slice(0, 10)
  );
  const [roster, setRoster] = useState<AttendanceRosterItem[]>([]);
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  const fetchAttendance = async (courseId?: number, date?: string) => {
    setLoading(true);
    try {
      const cId = courseId || selectedCourseId || "";
      const d = date || selectedDate;
      const res = await fetch(`/api/attendance?courseId=${cId}&date=${d}`);
      const data = await res.json();

      if (data.courses) {
        setCourses(data.courses);
        if (!selectedCourseId && data.courses.length > 0) {
          setSelectedCourseId(data.course?.id || data.courses[0].id);
        }
      }
      if (data.roster) {
        setRoster(data.roster);
      }
      if (data.stats) {
        setStats(data.stats);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAttendance();
  }, [selectedCourseId, selectedDate]);

  // Update single student attendance status in local state
  const handleStatusChange = (
    studentId: number,
    newStatus: "present" | "late" | "absent" | "excused"
  ) => {
    setRoster((prev) =>
      prev.map((item) =>
        item.studentId === studentId ? { ...item, status: newStatus } : item
      )
    );
  };

  // One-click Mark All Present
  const handleMarkAllPresent = () => {
    setRoster((prev) =>
      prev.map((item) => ({ ...item, status: "present" }))
    );
    showToast("All students marked as Present!", "success");
  };

  // Save register to DB
  const handleSaveRegister = async () => {
    if (!selectedCourseId) return;
    setSaving(true);
    try {
      const updates = roster.map((r) => ({
        studentId: r.studentId,
        status: r.status,
        remarks: r.remarks || "",
      }));

      const res = await fetch("/api/attendance", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          courseId: selectedCourseId,
          date: selectedDate,
          updates,
        }),
      });

      if (res.ok) {
        showToast("Attendance register submitted successfully!", "success");
      } else {
        showToast("Failed to save attendance register", "error");
      }
    } catch (err) {
      showToast("Error saving attendance", "error");
    } finally {
      setSaving(false);
    }
  };

  const selectedCourse = courses.find((c) => c.id === selectedCourseId);

  return (
    <div className="space-y-6">
      {/* Header & Controls Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-slate-900/90 border border-slate-800 p-5 rounded-2xl">
        <div>
          <div className="flex items-center gap-2">
            <CalendarCheck className="w-5 h-5 text-indigo-400" />
            <h1 className="text-xl font-bold text-white tracking-tight">
              Attendance Tracking Matrix
            </h1>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Real-time lecture roll call, shortage warning alerts, and automated accreditation logging.
          </p>
        </div>

        {/* Filter selectors */}
        <div className="flex flex-wrap items-center gap-3">
          {/* Course Selector */}
          <div>
            <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">
              Select Course
            </label>
            <select
              value={selectedCourseId || ""}
              onChange={(e) => setSelectedCourseId(Number(e.target.value))}
              className="bg-slate-800 text-slate-100 text-xs font-semibold px-3 py-2 rounded-xl border border-slate-700 focus:outline-none focus:border-indigo-500"
            >
              {courses.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.code} - {c.title.slice(0, 28)}...
                </option>
              ))}
            </select>
          </div>

          {/* Date Picker */}
          <div>
            <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">
              Date
            </label>
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="bg-slate-800 text-slate-100 text-xs font-semibold px-3 py-2 rounded-xl border border-slate-700 focus:outline-none focus:border-indigo-500"
            >
            </input>
          </div>
        </div>
      </div>

      {/* Class Statistics Pills Bar */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="p-4 rounded-xl bg-slate-900/90 border border-slate-800 flex items-center justify-between">
          <div>
            <span className="text-[10px] font-bold uppercase text-slate-400">Class Roster</span>
            <div className="text-xl font-black text-white">{roster.length}</div>
          </div>
          <div className="w-8 h-8 rounded-lg bg-indigo-500/10 text-indigo-400 flex items-center justify-center font-bold text-xs">
            100%
          </div>
        </div>

        <div className="p-4 rounded-xl bg-slate-900/90 border border-slate-800 flex items-center justify-between">
          <div>
            <span className="text-[10px] font-bold uppercase text-emerald-400">Present</span>
            <div className="text-xl font-black text-emerald-400">
              {roster.filter((r) => r.status === "present").length}
            </div>
          </div>
          <CheckCircle2 className="w-6 h-6 text-emerald-400/80" />
        </div>

        <div className="p-4 rounded-xl bg-slate-900/90 border border-slate-800 flex items-center justify-between">
          <div>
            <span className="text-[10px] font-bold uppercase text-amber-400">Late</span>
            <div className="text-xl font-black text-amber-400">
              {roster.filter((r) => r.status === "late").length}
            </div>
          </div>
          <Clock className="w-6 h-6 text-amber-400/80" />
        </div>

        <div className="p-4 rounded-xl bg-slate-900/90 border border-slate-800 flex items-center justify-between">
          <div>
            <span className="text-[10px] font-bold uppercase text-rose-400">Absent</span>
            <div className="text-xl font-black text-rose-400">
              {roster.filter((r) => r.status === "absent").length}
            </div>
          </div>
          <UserX className="w-6 h-6 text-rose-400/80" />
        </div>
      </div>

      {/* Batch Action & Register Table */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-2xl overflow-hidden shadow-xl">
        <div className="p-4 bg-slate-950/60 border-b border-slate-800 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-white">
              {selectedCourse?.code}: {selectedCourse?.title}
            </span>
            <span className="text-[10px] px-2 py-0.5 rounded bg-indigo-500/20 text-indigo-300 font-semibold border border-indigo-500/30">
              {selectedCourse?.room}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleMarkAllPresent}
              className="px-3 py-1.5 rounded-xl bg-emerald-600/20 hover:bg-emerald-600/30 text-emerald-300 border border-emerald-500/30 text-xs font-bold transition-all flex items-center gap-1.5"
            >
              <Check className="w-3.5 h-3.5" />
              <span>Mark All Present</span>
            </button>

            <button
              onClick={handleSaveRegister}
              disabled={saving}
              className="px-4 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold shadow-lg shadow-indigo-600/30 transition-all flex items-center gap-1.5"
            >
              <Save className="w-3.5 h-3.5" />
              <span>{saving ? "Saving..." : "Save Register"}</span>
            </button>
          </div>
        </div>

        {/* Matrix Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-950/80 text-slate-400 font-bold uppercase tracking-wider text-[10px] border-b border-slate-800">
              <tr>
                <th className="py-3 px-4">Student Name & Roll No</th>
                <th className="py-3 px-4">Department</th>
                <th className="py-3 px-4">Cumulative Attendance</th>
                <th className="py-3 px-4 text-center">Daily Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {roster.map((student) => {
                const isShortage = student.overallAttendance < 75;

                return (
                  <tr key={student.studentId} className="hover:bg-slate-800/40 transition-colors">
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-3">
                        <img
                          src={
                            student.avatarUrl ||
                            `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(student.fullName)}`
                          }
                          alt={student.fullName}
                          className="w-8 h-8 rounded-full bg-slate-800 object-cover border border-slate-700"
                        />
                        <div>
                          <div className="font-bold text-white">{student.fullName}</div>
                          <div className="text-[11px] text-slate-400 font-mono">
                            {student.rollNumber}
                          </div>
                        </div>
                      </div>
                    </td>

                    <td className="py-3 px-4 text-slate-300">
                      {student.department}
                    </td>

                    <td className="py-3 px-4">
                      <div className="flex items-center gap-2">
                        <span
                          className={`font-bold px-2 py-0.5 rounded text-[11px] ${
                            isShortage
                              ? "bg-rose-950 text-rose-300 border border-rose-600/40"
                              : "bg-slate-800 text-emerald-400"
                          }`}
                        >
                          {student.overallAttendance}%
                        </span>
                        {isShortage && (
                          <span className="text-[10px] font-bold text-rose-400 flex items-center gap-1">
                            <ShieldAlert className="w-3.5 h-3.5" />
                            <span>Shortage Alert</span>
                          </span>
                        )}
                      </div>
                    </td>

                    <td className="py-3 px-4">
                      <div className="flex items-center justify-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleStatusChange(student.studentId, "present")}
                          className={`px-3 py-1 rounded-lg text-[11px] font-bold transition-all ${
                            student.status === "present"
                              ? "bg-emerald-600 text-white shadow-md shadow-emerald-600/30"
                              : "bg-slate-800 text-slate-400 hover:text-white"
                          }`}
                        >
                          Present
                        </button>
                        <button
                          type="button"
                          onClick={() => handleStatusChange(student.studentId, "late")}
                          className={`px-3 py-1 rounded-lg text-[11px] font-bold transition-all ${
                            student.status === "late"
                              ? "bg-amber-600 text-white shadow-md shadow-amber-600/30"
                              : "bg-slate-800 text-slate-400 hover:text-white"
                          }`}
                        >
                          Late
                        </button>
                        <button
                          type="button"
                          onClick={() => handleStatusChange(student.studentId, "absent")}
                          className={`px-3 py-1 rounded-lg text-[11px] font-bold transition-all ${
                            student.status === "absent"
                              ? "bg-rose-600 text-white shadow-md shadow-rose-600/30"
                              : "bg-slate-800 text-slate-400 hover:text-white"
                          }`}
                        >
                          Absent
                        </button>
                        <button
                          type="button"
                          onClick={() => handleStatusChange(student.studentId, "excused")}
                          className={`px-3 py-1 rounded-lg text-[11px] font-bold transition-all ${
                            student.status === "excused"
                              ? "bg-blue-600 text-white shadow-md shadow-blue-600/30"
                              : "bg-slate-800 text-slate-400 hover:text-white"
                          }`}
                        >
                          Excused
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
