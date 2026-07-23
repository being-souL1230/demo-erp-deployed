"use client";

import React, { useState, useEffect } from "react";
import {
  Users,
  Plus,
  Search,
  Trash2,
  Edit2,
  ExternalLink,
  ShieldAlert,
  GraduationCap,
} from "lucide-react";
import { Student, UserProfile } from "@/types/erp";
import { useToast } from "./Toast";

interface StudentsViewProps {
  currentUser: UserProfile;
}

export default function StudentsView({ currentUser }: StudentsViewProps) {
  const { showToast } = useToast();
  const [students, setStudents] = useState<Student[]>([]);
  const [search, setSearch] = useState("");
  const [dept, setDept] = useState("all");
  const [showAddModal, setShowAddModal] = useState(false);
  const [selectedStudentProfile, setSelectedStudentProfile] = useState<Student | null>(null);

  // Form states for Add Student
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [roll, setRoll] = useState("");
  const [department, setDepartment] = useState("Finance & Accounting");
  const [cgpa, setCgpa] = useState("3.85");
  const [attRate, setAttRate] = useState(88);

  const fetchStudents = async () => {
    try {
      const res = await fetch(`/api/students?search=${search}&department=${dept}`);
      const data = await res.json();
      if (data.students) {
        setStudents(data.students);
      }
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchStudents();
  }, [search, dept]);

  const handleAddStudent = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch("/api/students", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName: name,
          email,
          rollNumber: roll,
          department,
          cgpa,
          attendanceRate: attRate,
        }),
      });
      if (res.ok) {
        showToast("Student registered successfully!", "success");
        setShowAddModal(false);
        setName("");
        setEmail("");
        setRoll("");
        fetchStudents();
      } else {
        showToast("Failed to add student", "error");
      }
    } catch (err) {
      showToast("Error adding student", "error");
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Are you sure you want to delete this student?")) return;
    try {
      const res = await fetch(`/api/students?id=${id}`, { method: "DELETE" });
      if (res.ok) {
        showToast("Student record deleted", "info");
        fetchStudents();
      }
    } catch (err) {
      showToast("Error deleting", "error");
    }
  };

  return (
    <div className="space-y-6">
      {/* Header Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-slate-900/90 border border-slate-800 p-5 rounded-2xl">
        <div>
          <div className="flex items-center gap-2">
            <Users className="w-5 h-5 text-indigo-400" />
            <h1 className="text-xl font-bold text-white tracking-tight">
              Student Information System (SIS)
            </h1>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Student master data, roll numbers, GPA transcripts, and attendance metrics.
          </p>
        </div>

        <button
          onClick={() => setShowAddModal(true)}
          className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold shadow-lg shadow-indigo-600/30 transition-all flex items-center gap-2"
        >
          <Plus className="w-4 h-4" />
          <span>Add Student</span>
        </button>
      </div>

      {/* Filter & Search */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-slate-900/60 p-4 rounded-xl border border-slate-800">
        <div className="relative flex-1 min-w-[240px]">
          <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" />
          <input
            type="text"
            placeholder="Search student name, roll number, or email..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-slate-800 text-slate-100 text-xs pl-9 pr-4 py-2 rounded-xl border border-slate-700"
          />
        </div>

        <select
          value={dept}
          onChange={(e) => setDept(e.target.value)}
          className="bg-slate-800 text-slate-100 text-xs px-3 py-2 rounded-xl border border-slate-700"
        >
          <option value="all">All Departments</option>
          <option value="Finance & Accounting">Finance & Accounting</option>
          <option value="Marketing Management">Marketing Management</option>
        </select>
      </div>

      {/* Students Table */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-2xl overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-950/80 text-slate-400 font-bold uppercase tracking-wider text-[10px] border-b border-slate-800">
              <tr>
                <th className="py-3 px-4">Student Profile</th>
                <th className="py-3 px-4">Department & Sem</th>
                <th className="py-3 px-4">CGPA</th>
                <th className="py-3 px-4">Attendance</th>
                <th className="py-3 px-4">Fee Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {students.map((st) => (
                <tr key={st.id} className="hover:bg-slate-800/40 transition-colors">
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-3">
                      <img
                        src={
                          st.avatarUrl ||
                          `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(st.fullName)}`
                        }
                        alt={st.fullName}
                        className="w-8 h-8 rounded-full bg-slate-800 object-cover border border-slate-700"
                      />
                      <div>
                        <div
                          onClick={() => setSelectedStudentProfile(st)}
                          className="font-bold text-white hover:text-indigo-400 cursor-pointer transition-colors"
                        >
                          {st.fullName}
                        </div>
                        <div className="text-[11px] text-slate-400 font-mono">
                          {st.rollNumber}
                        </div>
                      </div>
                    </div>
                  </td>

                  <td className="py-3 px-4 text-slate-300">
                    <div>{st.department}</div>
                    <div className="text-[10px] text-slate-400">Semester {st.semester}</div>
                  </td>

                  <td className="py-3 px-4 font-mono font-bold text-indigo-400">
                    {st.cgpa}
                  </td>

                  <td className="py-3 px-4">
                    <span
                      className={`font-bold px-2 py-0.5 rounded text-[11px] ${
                        st.attendanceRate < 75
                          ? "bg-rose-950 text-rose-300 border border-rose-600/40"
                          : "bg-slate-800 text-emerald-400"
                      }`}
                    >
                      {st.attendanceRate}%
                    </span>
                  </td>

                  <td className="py-3 px-4">
                    <span
                      className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded ${
                        st.feeStatus === "paid"
                          ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/30"
                          : "bg-rose-500/20 text-rose-300 border border-rose-500/30"
                      }`}
                    >
                      {st.feeStatus}
                    </span>
                  </td>

                  <td className="py-3 px-4 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <button
                        onClick={() => setSelectedStudentProfile(st)}
                        className="p-1.5 rounded-lg bg-slate-800 text-indigo-300 hover:text-white"
                        title="View 360 profile"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => handleDelete(st.id)}
                        className="p-1.5 rounded-lg bg-slate-800 text-slate-400 hover:text-rose-400"
                        title="Delete student"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 360 Student Profile Modal */}
      {selectedStudentProfile && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-md p-6 shadow-2xl">
            <div className="flex items-center gap-4 border-b border-slate-800 pb-4">
              <img
                src={
                  selectedStudentProfile.avatarUrl ||
                  `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(selectedStudentProfile.fullName)}`
                }
                alt={selectedStudentProfile.fullName}
                className="w-14 h-14 rounded-full bg-slate-800 border-2 border-indigo-500/40"
              />
              <div>
                <h2 className="text-base font-bold text-white">
                  {selectedStudentProfile.fullName}
                </h2>
                <p className="text-xs text-indigo-400 font-mono">
                  {selectedStudentProfile.rollNumber}
                </p>
                <p className="text-[11px] text-slate-400">
                  {selectedStudentProfile.department}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 py-4 text-xs">
              <div className="p-3 rounded-xl bg-slate-950/60 border border-slate-800">
                <span className="text-slate-400 font-semibold block">Cumulative GPA</span>
                <span className="text-lg font-bold text-indigo-400">
                  {selectedStudentProfile.cgpa} / 4.00
                </span>
              </div>
              <div className="p-3 rounded-xl bg-slate-950/60 border border-slate-800">
                <span className="text-slate-400 font-semibold block">Attendance</span>
                <span className="text-lg font-bold text-emerald-400">
                  {selectedStudentProfile.attendanceRate}%
                </span>
              </div>
            </div>

            <div className="flex justify-end pt-2">
              <button
                onClick={() => setSelectedStudentProfile(null)}
                className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-xs font-bold"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Add Student Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-lg p-6 shadow-2xl">
            <h2 className="text-lg font-bold text-white mb-4">Register New Student</h2>
            <form onSubmit={handleAddStudent} className="space-y-4 text-xs">
              <div>
                <label className="block text-slate-400 font-semibold mb-1">Full Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Liam Vance"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full bg-slate-800 text-white px-3 py-2 rounded-xl border border-slate-700"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-400 font-semibold mb-1">Email</label>
                  <input
                    type="email"
                    required
                    placeholder="student@vscms.edu"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full bg-slate-800 text-white px-3 py-2 rounded-xl border border-slate-700"
                  />
                </div>
                <div>
                  <label className="block text-slate-400 font-semibold mb-1">Roll Number</label>
                  <input
                    type="text"
                    required
                    placeholder="MBA2024-099"
                    value={roll}
                    onChange={(e) => setRoll(e.target.value)}
                    className="w-full bg-slate-800 text-white px-3 py-2 rounded-xl border border-slate-700"
                  />
                </div>
              </div>
              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-indigo-600 text-white font-bold"
                >
                  Save Student
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
