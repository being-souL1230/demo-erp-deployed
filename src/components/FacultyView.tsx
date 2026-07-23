"use client";

import React, { useState, useEffect } from "react";
import {
  GraduationCap,
  Plus,
  Search,
  Mail,
  MapPin,
  Trash2,
} from "lucide-react";
import { FacultyMember, UserProfile } from "@/types/erp";
import { useToast } from "./Toast";

interface FacultyViewProps {
  currentUser: UserProfile;
}

export default function FacultyView({ currentUser }: FacultyViewProps) {
  const { showToast } = useToast();
  const [facultyList, setFacultyList] = useState<FacultyMember[]>([]);
  const [search, setSearch] = useState("");
  const [showAddModal, setShowAddModal] = useState(false);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [dept, setDept] = useState("Finance & Accounting");
  const [designation, setDesignation] = useState("Associate Professor");
  const [specialization, setSpecialization] = useState("Marketing Strategy");
  const [cabin, setCabin] = useState("Tower A - 302");

  const fetchFaculty = async () => {
    try {
      const res = await fetch(`/api/faculty?search=${search}`);
      const data = await res.json();
      if (data.faculty) {
        setFacultyList(data.faculty);
      }
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchFaculty();
  }, [search]);

  const handleAddFaculty = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch("/api/faculty", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName: name,
          email,
          department: dept,
          designation,
          specialization,
          cabinNumber: cabin,
        }),
      });
      if (res.ok) {
        showToast("Faculty profile registered!", "success");
        setShowAddModal(false);
        setName("");
        setEmail("");
        fetchFaculty();
      }
    } catch (err) {
      showToast("Error adding faculty", "error");
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Remove faculty record?")) return;
    try {
      const res = await fetch(`/api/faculty?id=${id}`, { method: "DELETE" });
      if (res.ok) {
        showToast("Faculty removed", "info");
        fetchFaculty();
      }
    } catch (err) {
      showToast("Error deleting", "error");
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-slate-900/90 border border-slate-800 p-5 rounded-2xl">
        <div>
          <div className="flex items-center gap-2">
            <GraduationCap className="w-5 h-5 text-indigo-400" />
            <h1 className="text-xl font-bold text-white tracking-tight">
              Faculty & Academic Leadership
            </h1>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Department chairs, tenured professors, and laboratory advisors.
          </p>
        </div>

        <button
          onClick={() => setShowAddModal(true)}
          className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold shadow-lg shadow-indigo-600/30 transition-all flex items-center gap-2"
        >
          <Plus className="w-4 h-4" />
          <span>Add Faculty</span>
        </button>
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" />
        <input
          type="text"
          placeholder="Search faculty name, specialization, or department..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full bg-slate-900/90 text-slate-100 text-xs pl-9 pr-4 py-2 rounded-xl border border-slate-800"
        />
      </div>

      {/* Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {facultyList.map((f) => (
          <div
            key={f.id}
            className="rounded-2xl bg-slate-900/90 border border-slate-800 p-5 flex items-start justify-between gap-4 hover:border-indigo-500/40 transition-all"
          >
            <div className="flex items-start gap-4">
              <img
                src={
                  f.avatarUrl ||
                  `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(f.fullName)}`
                }
                alt={f.fullName}
                className="w-12 h-12 rounded-full object-cover border-2 border-indigo-500/40 bg-slate-800"
              />
              <div>
                <h2 className="font-bold text-white text-sm">{f.fullName}</h2>
                <div className="text-xs text-indigo-400 font-semibold">{f.designation}</div>
                <div className="text-[11px] text-slate-400 mt-1">{f.department}</div>

                <div className="flex flex-wrap items-center gap-2 mt-3 text-[11px] text-slate-300">
                  <span className="flex items-center gap-1 bg-slate-950/60 px-2 py-0.5 rounded border border-slate-800">
                    <MapPin className="w-3 h-3 text-emerald-400" />
                    <span>{f.cabinNumber}</span>
                  </span>
                  <span className="flex items-center gap-1 bg-slate-950/60 px-2 py-0.5 rounded border border-slate-800">
                    <Mail className="w-3 h-3 text-blue-400" />
                    <span>{f.email}</span>
                  </span>
                </div>
              </div>
            </div>

            <button
              onClick={() => handleDelete(f.id)}
              className="text-slate-500 hover:text-rose-400 p-1.5 rounded-lg"
              title="Remove faculty"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        ))}
      </div>

      {/* Add Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-lg p-6 shadow-2xl">
            <h2 className="text-lg font-bold text-white mb-4">Add Faculty Member</h2>
            <form onSubmit={handleAddFaculty} className="space-y-4 text-xs">
              <div>
                <label className="block text-slate-400 font-semibold mb-1">Full Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Dr. Jennifer Wu"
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
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full bg-slate-800 text-white px-3 py-2 rounded-xl border border-slate-700"
                  />
                </div>
                <div>
                  <label className="block text-slate-400 font-semibold mb-1">Designation</label>
                  <input
                    type="text"
                    value={designation}
                    onChange={(e) => setDesignation(e.target.value)}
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
                  Save Faculty
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
