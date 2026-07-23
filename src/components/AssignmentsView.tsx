"use client";

import React, { useState, useEffect } from "react";
import {
  FileCheck,
  Plus,
  Clock,
  CheckCircle2,
  Send,
  Award,
  BookOpen,
  MessageSquare,
} from "lucide-react";
import { Assignment, Submission, UserProfile } from "@/types/erp";
import { useToast } from "./Toast";

interface AssignmentsViewProps {
  currentUser: UserProfile;
}

export default function AssignmentsView({ currentUser }: AssignmentsViewProps) {
  const { showToast } = useToast();
  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [submissions, setSubmissions] = useState<Submission[]>([]);
  const [selectedAssignment, setSelectedAssignment] = useState<Assignment | null>(null);

  // Modals
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showSubmitModal, setShowSubmitModal] = useState(false);
  const [showGradeModal, setShowGradeModal] = useState(false);
  const [targetSubmission, setTargetSubmission] = useState<Submission | null>(null);

  // Form states
  const [newTitle, setNewTitle] = useState("");
  const [newCourseCode, setNewCourseCode] = useState("MKT-301");
  const [newDueDate, setNewDueDate] = useState("2025-04-10");
  const [newPoints, setNewPoints] = useState(100);
  const [newDesc, setNewDesc] = useState("");

  // Student submission content
  const [submitContent, setSubmitContent] = useState("");

  // Grade state
  const [gradeScore, setGradeScore] = useState<number>(95);
  const [gradeFeedback, setGradeFeedback] = useState("Excellent implementation and test coverage.");

  const fetchAssignments = async () => {
    try {
      const res = await fetch("/api/assignments");
      const data = await res.json();
      if (data.assignments) {
        setAssignments(data.assignments);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const fetchSubmissions = async (assignmentId?: number) => {
    try {
      const url = assignmentId ? `/api/submissions?assignmentId=${assignmentId}` : "/api/submissions";
      const res = await fetch(url);
      const data = await res.json();
      if (data.submissions) {
        setSubmissions(data.submissions);
      }
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchAssignments();
    fetchSubmissions();
  }, []);

  const handleCreateAssignment = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch("/api/assignments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          courseCode: newCourseCode,
          title: newTitle,
          description: newDesc,
          dueDate: newDueDate,
          maxPoints: newPoints,
          createdByName: currentUser.fullName,
        }),
      });
      if (res.ok) {
        showToast("Assignment published!", "success");
        setShowCreateModal(false);
        setNewTitle("");
        setNewDesc("");
        fetchAssignments();
      }
    } catch (err) {
      showToast("Error creating assignment", "error");
    }
  };

  const handleSubmitHomework = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedAssignment) return;
    try {
      const res = await fetch("/api/submissions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          assignmentId: selectedAssignment.id,
          studentName: currentUser.fullName,
          studentRoll: currentUser.studentMeta?.rollNumber || "MBA2024-088",
          content: submitContent,
        }),
      });
      if (res.ok) {
        showToast("Homework submitted successfully!", "success");
        setShowSubmitModal(false);
        setSubmitContent("");
        fetchSubmissions(selectedAssignment.id);
      }
    } catch (err) {
      showToast("Submission failed", "error");
    }
  };

  const handleGradeSubmission = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!targetSubmission) return;
    try {
      const res = await fetch("/api/submissions", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: targetSubmission.id,
          grade: gradeScore,
          feedback: gradeFeedback,
        }),
      });
      if (res.ok) {
        showToast("Grading & feedback saved!", "success");
        setShowGradeModal(false);
        fetchSubmissions();
      }
    } catch (err) {
      showToast("Error grading submission", "error");
    }
  };

  return (
    <div className="space-y-6">
      {/* Header Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-slate-900/90 border border-slate-800 p-5 rounded-2xl">
        <div>
          <div className="flex items-center gap-2">
            <FileCheck className="w-5 h-5 text-indigo-400" />
            <h1 className="text-xl font-bold text-white tracking-tight">
              Assignments & Grading Hub
            </h1>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Coursework deliverables, rubric scoring, and digital peer submissions.
          </p>
        </div>

        <button
          onClick={() => setShowCreateModal(true)}
          className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold shadow-lg shadow-indigo-600/30 transition-all flex items-center gap-2"
        >
          <Plus className="w-4 h-4" />
          <span>New Assignment</span>
        </button>
      </div>

      {/* Assignment Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {assignments.map((item) => (
          <div
            key={item.id}
            className="rounded-2xl bg-slate-900/90 border border-slate-800 p-5 flex flex-col justify-between hover:border-indigo-500/40 transition-all"
          >
            <div>
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs font-bold px-2.5 py-1 rounded-lg bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                  {item.courseCode}
                </span>
                <div className="flex items-center gap-1.5 text-xs text-amber-400 font-semibold">
                  <Clock className="w-3.5 h-3.5" />
                  <span>Due: {item.dueDate}</span>
                </div>
              </div>

              <h2 className="text-base font-bold text-white mt-3">{item.title}</h2>
              <p className="text-xs text-slate-400 mt-1 line-clamp-3">{item.description}</p>

              <div className="flex items-center gap-4 mt-4 text-xs text-slate-300">
                <span className="px-2 py-0.5 rounded bg-slate-800 text-slate-200">
                  Max: {item.maxPoints} pts
                </span>
                <span className="text-slate-400">
                  Submissions: {item.submissionCount || 0}
                </span>
              </div>
            </div>

            <div className="flex items-center justify-between pt-4 mt-4 border-t border-slate-800/80">
              <span className="text-[11px] text-slate-400">By {item.createdByName}</span>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => {
                    setSelectedAssignment(item);
                    setShowSubmitModal(true);
                  }}
                  className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-indigo-300 border border-slate-700 text-xs font-semibold flex items-center gap-1.5"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>Submit Work</span>
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Submissions Section */}
      <div className="rounded-2xl bg-slate-900/90 border border-slate-800 p-5">
        <h2 className="text-sm font-bold text-white mb-4">
          Student Deliverables & Evaluation Roster
        </h2>

        <div className="space-y-3">
          {submissions.map((sub) => (
            <div
              key={sub.id}
              className="p-4 rounded-xl bg-slate-950/60 border border-slate-800/80 flex flex-col md:flex-row md:items-center justify-between gap-3"
            >
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-bold text-white text-xs">{sub.studentName}</span>
                  <span className="font-mono text-[10px] text-slate-400">({sub.studentRoll})</span>
                  <span
                    className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                      sub.status === "graded"
                        ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/30"
                        : "bg-blue-500/20 text-blue-300 border border-blue-500/30"
                    }`}
                  >
                    {sub.status.toUpperCase()}
                  </span>
                </div>
                <p className="text-xs text-slate-300 mt-1 font-mono break-all">{sub.content}</p>
                {sub.feedback && (
                  <p className="text-xs text-emerald-400 mt-1 flex items-center gap-1">
                    <Award className="w-3.5 h-3.5" />
                    <span>Grade: {sub.grade}/100 — Feedback: "{sub.feedback}"</span>
                  </p>
                )}
              </div>

              <button
                onClick={() => {
                  setTargetSubmission(sub);
                  setGradeScore(sub.grade || 95);
                  setShowGradeModal(true);
                }}
                className="px-3 py-1.5 rounded-xl bg-indigo-600/20 hover:bg-indigo-600/40 text-indigo-300 border border-indigo-500/40 text-xs font-bold shrink-0 self-start md:self-auto"
              >
                Grade & Feedback
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Create Assignment Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-lg p-6 shadow-2xl">
            <h2 className="text-lg font-bold text-white mb-4">Create New Assignment</h2>
            <form onSubmit={handleCreateAssignment} className="space-y-4 text-xs">
              <div>
                <label className="block text-slate-400 font-semibold mb-1">Title</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Assignment 5: Go-to-Market Pricing"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  className="w-full bg-slate-800 text-white px-3 py-2 rounded-xl border border-slate-700"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-400 font-semibold mb-1">Course Code</label>
                  <input
                    type="text"
                    value={newCourseCode}
                    onChange={(e) => setNewCourseCode(e.target.value)}
                    className="w-full bg-slate-800 text-white px-3 py-2 rounded-xl border border-slate-700"
                  />
                </div>
                <div>
                  <label className="block text-slate-400 font-semibold mb-1">Due Date</label>
                  <input
                    type="date"
                    value={newDueDate}
                    onChange={(e) => setNewDueDate(e.target.value)}
                    className="w-full bg-slate-800 text-white px-3 py-2 rounded-xl border border-slate-700"
                  />
                </div>
              </div>
              <div>
                <label className="block text-slate-400 font-semibold mb-1">Instructions</label>
                <textarea
                  rows={3}
                  value={newDesc}
                  onChange={(e) => setNewDesc(e.target.value)}
                  placeholder="Details and requirements for this homework..."
                  className="w-full bg-slate-800 text-white px-3 py-2 rounded-xl border border-slate-700"
                />
              </div>
              <div className="flex items-center justify-end gap-3 pt-3">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-indigo-600 text-white font-bold"
                >
                  Publish
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Student Submit Modal */}
      {showSubmitModal && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-lg p-6 shadow-2xl">
            <h2 className="text-lg font-bold text-white mb-2">Submit Coursework</h2>
            <p className="text-xs text-slate-400 mb-4">{selectedAssignment?.title}</p>
            <form onSubmit={handleSubmitHomework} className="space-y-4 text-xs">
              <div>
                <label className="block text-slate-400 font-semibold mb-1">
                  GitHub Repository / Documentation Link or Text
                </label>
                <textarea
                  rows={4}
                  required
                  placeholder="https://github.com/my-user/assignment-repo or summary text..."
                  value={submitContent}
                  onChange={(e) => setSubmitContent(e.target.value)}
                  className="w-full bg-slate-800 text-white px-3 py-2 rounded-xl border border-slate-700"
                />
              </div>
              <div className="flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setShowSubmitModal(false)}
                  className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-indigo-600 text-white font-bold"
                >
                  Submit
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Grade Modal */}
      {showGradeModal && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-md p-6 shadow-2xl">
            <h2 className="text-lg font-bold text-white mb-2">Grade Deliverable</h2>
            <p className="text-xs text-slate-400 mb-4">{targetSubmission?.studentName}</p>
            <form onSubmit={handleGradeSubmission} className="space-y-4 text-xs">
              <div>
                <label className="block text-slate-400 font-semibold mb-1">Score (out of 100)</label>
                <input
                  type="number"
                  max={100}
                  value={gradeScore}
                  onChange={(e) => setGradeScore(Number(e.target.value))}
                  className="w-full bg-slate-800 text-white px-3 py-2 rounded-xl border border-slate-700"
                />
              </div>
              <div>
                <label className="block text-slate-400 font-semibold mb-1">Rubric Feedback</label>
                <textarea
                  rows={3}
                  value={gradeFeedback}
                  onChange={(e) => setGradeFeedback(e.target.value)}
                  className="w-full bg-slate-800 text-white px-3 py-2 rounded-xl border border-slate-700"
                />
              </div>
              <div className="flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setShowGradeModal(false)}
                  className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-indigo-600 text-white font-bold"
                >
                  Save Grade
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
