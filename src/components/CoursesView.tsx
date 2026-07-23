"use client";

import React, { useState, useEffect } from "react";
import {
  BookOpen,
  Plus,
  Search,
  Clock,
  MapPin,
  Users,
  Trash2,
  Edit,
  GraduationCap,
  Sparkles,
} from "lucide-react";
import { Course, UserProfile } from "@/types/erp";
import { useToast } from "./Toast";

interface CoursesViewProps {
  currentUser: UserProfile;
}

export default function CoursesView({ currentUser }: CoursesViewProps) {
  const { showToast } = useToast();
  const [courses, setCourses] = useState<Course[]>([]);
  const [search, setSearch] = useState("");
  const [selectedDept, setSelectedDept] = useState("all");
  const [showAddModal, setShowAddModal] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // New course form state
  const [newCode, setNewCode] = useState("");
  const [newTitle, setNewTitle] = useState("");
  const [newDept, setNewDept] = useState("Finance & Accounting");
  const [newCredits, setNewCredits] = useState(4);
  const [newFaculty, setNewFaculty] = useState("Prof. Elena Rostova");
  const [newRoom, setNewRoom] = useState("Lecture Hall A-204");
  const [newDays, setNewDays] = useState("Mon, Wed, Fri");
  const [newTime, setNewTime] = useState("10:00 AM - 11:30 AM");

  const fetchCourses = async () => {
    try {
      const res = await fetch(`/api/courses?search=${search}&department=${selectedDept}`);
      const data = await res.json();
      if (data.courses) {
        setCourses(data.courses);
      }
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchCourses();
  }, [search, selectedDept]);

  const handleAddCourse = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCode || !newTitle) {
      showToast("Please fill in course code and title", "error");
      return;
    }
    setIsSubmitting(true);
    try {
      const res = await fetch("/api/courses", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          code: newCode,
          title: newTitle,
          department: newDept,
          credits: newCredits,
          facultyName: newFaculty,
          room: newRoom,
          scheduleDays: newDays,
          scheduleTime: newTime,
        }),
      });
      if (res.ok) {
        showToast("Course created successfully!", "success");
        setShowAddModal(false);
        setNewCode("");
        setNewTitle("");
        fetchCourses();
      } else {
        showToast("Failed to create course", "error");
      }
    } catch (err) {
      showToast("Error creating course", "error");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteCourse = async (id: number) => {
    if (!confirm("Are you sure you want to delete this course?")) return;
    try {
      const res = await fetch(`/api/courses?id=${id}`, { method: "DELETE" });
      if (res.ok) {
        showToast("Course removed", "info");
        fetchCourses();
      }
    } catch (err) {
      showToast("Failed to delete", "error");
    }
  };

  return (
    <div className="space-y-6">
      {/* Header Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-slate-900/90 border border-slate-800 p-5 rounded-2xl">
        <div>
          <div className="flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-indigo-400" />
            <h1 className="text-xl font-bold text-white tracking-tight">
              Academic Courses & Curriculum
            </h1>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Browse semester course offerings, assign faculty leads, and schedule lecture rooms.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => setShowAddModal(true)}
            className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold shadow-lg shadow-indigo-600/30 transition-all flex items-center gap-2"
          >
            <Plus className="w-4 h-4" />
            <span>Add Course</span>
          </button>
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-slate-900/60 p-4 rounded-xl border border-slate-800">
        <div className="relative flex-1 min-w-[240px]">
          <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" />
          <input
            type="text"
            placeholder="Search by code, course title, or faculty..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-slate-800 text-slate-100 text-xs pl-9 pr-4 py-2 rounded-xl border border-slate-700 focus:outline-none focus:border-indigo-500"
          />
        </div>

        <div className="flex items-center gap-2">
          <label className="text-xs text-slate-400 font-semibold">Department:</label>
          <select
            value={selectedDept}
            onChange={(e) => setSelectedDept(e.target.value)}
            className="bg-slate-800 text-slate-100 text-xs px-3 py-2 rounded-xl border border-slate-700"
          >
            <option value="all">All Departments</option>
            <option value="Finance & Accounting">Finance & Accounting</option>
            <option value="Marketing Management">Marketing Management</option>
          </select>
        </div>
      </div>

      {/* Courses Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {courses.map((course) => (
          <div
            key={course.id}
            className="rounded-2xl bg-slate-900/90 border border-slate-800 p-5 hover:border-indigo-500/40 transition-all flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs font-bold px-2.5 py-1 rounded-lg bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                  {course.code}
                </span>
                <span className="text-xs font-semibold px-2 py-0.5 rounded bg-slate-800 text-slate-300">
                  {course.credits} Credits
                </span>
              </div>

              <h2 className="text-base font-bold text-white mt-3">{course.title}</h2>
              <p className="text-xs text-slate-400 mt-1 line-clamp-2">
                {course.syllabusSummary || "Core undergraduate and research syllabus curriculum."}
              </p>

              <div className="grid grid-cols-2 gap-2 mt-4 text-xs text-slate-300">
                <div className="flex items-center gap-2 bg-slate-950/60 p-2 rounded-lg border border-slate-800/80">
                  <GraduationCap className="w-3.5 h-3.5 text-indigo-400" />
                  <span className="truncate">{course.facultyName || "Faculty Lead"}</span>
                </div>
                <div className="flex items-center gap-2 bg-slate-950/60 p-2 rounded-lg border border-slate-800/80">
                  <MapPin className="w-3.5 h-3.5 text-emerald-400" />
                  <span className="truncate">{course.room}</span>
                </div>
                <div className="flex items-center gap-2 bg-slate-950/60 p-2 rounded-lg border border-slate-800/80">
                  <Clock className="w-3.5 h-3.5 text-amber-400" />
                  <span className="truncate">{course.scheduleDays}</span>
                </div>
                <div className="flex items-center gap-2 bg-slate-950/60 p-2 rounded-lg border border-slate-800/80">
                  <Users className="w-3.5 h-3.5 text-blue-400" />
                  <span>{course.enrolledCount} Enrolled</span>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between pt-4 mt-4 border-t border-slate-800/80">
              <span className="text-[11px] text-slate-400 font-medium">
                {course.department}
              </span>
              <button
                onClick={() => handleDeleteCourse(course.id)}
                className="text-slate-500 hover:text-rose-400 p-1.5 rounded-lg hover:bg-rose-950/40 transition-colors"
                title="Delete course"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Add Course Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-lg p-6 shadow-2xl">
            <h2 className="text-lg font-bold text-white mb-4">Add Academic Course</h2>

            <form onSubmit={handleAddCourse} className="space-y-4 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-400 font-semibold mb-1">Course Code</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. MKT-402"
                    value={newCode}
                    onChange={(e) => setNewCode(e.target.value)}
                    className="w-full bg-slate-800 text-white px-3 py-2 rounded-xl border border-slate-700"
                  />
                </div>
                <div>
                  <label className="block text-slate-400 font-semibold mb-1">Credits</label>
                  <input
                    type="number"
                    value={newCredits}
                    onChange={(e) => setNewCredits(Number(e.target.value))}
                    className="w-full bg-slate-800 text-white px-3 py-2 rounded-xl border border-slate-700"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-400 font-semibold mb-1">Course Title</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Strategic Management"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  className="w-full bg-slate-800 text-white px-3 py-2 rounded-xl border border-slate-700"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-400 font-semibold mb-1">Department</label>
                  <select
                    value={newDept}
                    onChange={(e) => setNewDept(e.target.value)}
                    className="w-full bg-slate-800 text-white px-3 py-2 rounded-xl border border-slate-700"
                  >
                    <option value="Finance & Accounting">Finance & Accounting</option>
                    <option value="Marketing Management">Marketing Management</option>
                  </select>
                </div>
                <div>
                  <label className="block text-slate-400 font-semibold mb-1">Room</label>
                  <input
                    type="text"
                    value={newRoom}
                    onChange={(e) => setNewRoom(e.target.value)}
                    className="w-full bg-slate-800 text-white px-3 py-2 rounded-xl border border-slate-700"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold"
                >
                  {isSubmitting ? "Creating..." : "Save Course"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
