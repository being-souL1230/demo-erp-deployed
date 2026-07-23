"use client";

import React, { useState, useEffect } from "react";
import {
  Rocket,
  Plus,
  Code2,
  Globe,
  Users,
  CheckCircle2,
  Sliders,
  Trash2,
} from "lucide-react";
import { Project, UserProfile } from "@/types/erp";
import { useToast } from "./Toast";

interface ProjectsViewProps {
  currentUser: UserProfile;
}

export default function ProjectsView({ currentUser }: ProjectsViewProps) {
  const { showToast } = useToast();
  const [projects, setProjects] = useState<Project[]>([]);
  const [showAddModal, setShowAddModal] = useState(false);

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [domain, setDomain] = useState("Management Consulting");
  const [leadStudent, setLeadStudent] = useState("Alex Rivera");
  const [teamMembers, setTeamMembers] = useState("Alex Rivera, Sophia Chen");
  const [githubUrl, setGithubUrl] = useState("https://github.com/vscms-consulting/capstone");

  const fetchProjects = async () => {
    try {
      const res = await fetch("/api/projects");
      const data = await res.json();
      if (data.projects) {
        setProjects(data.projects);
      }
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchProjects();
  }, []);

  const handleUpdateProgress = async (id: number, newPercent: number) => {
    setProjects((prev) =>
      prev.map((p) => (p.id === id ? { ...p, completionPercentage: newPercent } : p))
    );
    try {
      await fetch("/api/projects", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id,
          completionPercentage: newPercent,
          status: newPercent === 100 ? "completed" : "in_progress",
        }),
      });
      showToast(`Progress updated to ${newPercent}%`, "success");
    } catch (err) {
      showToast("Failed to update progress", "error");
    }
  };

  const handleCreateProject = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch("/api/projects", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          description,
          domain,
          leadStudentName: leadStudent,
          teamMembers,
          githubUrl,
        }),
      });
      if (res.ok) {
        showToast("Capstone project registered!", "success");
        setShowAddModal(false);
        setTitle("");
        setDescription("");
        fetchProjects();
      }
    } catch (err) {
      showToast("Error creating project", "error");
    }
  };

  return (
    <div className="space-y-6">
      {/* Header Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-slate-900/90 border border-slate-800 p-5 rounded-2xl">
        <div>
          <div className="flex items-center gap-2">
            <Rocket className="w-5 h-5 text-indigo-400" />
            <h1 className="text-xl font-bold text-white tracking-tight">
              Capstone & Innovation Hub
            </h1>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Senior undergraduate thesis, patent engineering, and AI incubator projects.
          </p>
        </div>

        <button
          onClick={() => setShowAddModal(true)}
          className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold shadow-lg shadow-indigo-600/30 transition-all flex items-center gap-2"
        >
          <Plus className="w-4 h-4" />
          <span>Register Project</span>
        </button>
      </div>

      {/* Projects Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {projects.map((project) => (
          <div
            key={project.id}
            className="rounded-2xl bg-slate-900/90 border border-slate-800 p-5 flex flex-col justify-between hover:border-indigo-500/40 transition-all"
          >
            <div>
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                  {project.domain}
                </span>
                <span
                  className={`text-[10px] font-bold px-2 py-0.5 rounded capitalize ${
                    project.status === "completed"
                      ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/30"
                      : "bg-blue-500/20 text-blue-300 border border-blue-500/30"
                  }`}
                >
                  {project.status.replace("_", " ")}
                </span>
              </div>

              <h2 className="text-base font-bold text-white mt-3">{project.title}</h2>
              <p className="text-xs text-slate-300 mt-1">{project.description}</p>

              {/* Progress Slider */}
              <div className="mt-4 p-3 rounded-xl bg-slate-950/60 border border-slate-800">
                <div className="flex items-center justify-between text-xs font-semibold text-slate-300 mb-1.5">
                  <span>Milestone Velocity</span>
                  <span className="text-indigo-400 font-bold">{project.completionPercentage}%</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={project.completionPercentage}
                  onChange={(e) => handleUpdateProgress(project.id, Number(e.target.value))}
                  className="w-full accent-indigo-500 cursor-pointer"
                />
              </div>

              <div className="flex items-center gap-2 mt-3 text-xs text-slate-400">
                <Users className="w-3.5 h-3.5 text-indigo-400" />
                <span>Team: {project.teamMembers}</span>
              </div>
            </div>

            <div className="flex items-center justify-between pt-4 mt-4 border-t border-slate-800/80">
              <span className="text-[11px] text-slate-400">
                Lead: {project.leadStudentName}
              </span>
              <div className="flex items-center gap-2">
                {project.githubUrl && (
                  <a
                    href={project.githubUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="p-1.5 rounded-lg bg-slate-800 text-slate-300 hover:text-white"
                  >
                    <Code2 className="w-4 h-4" />
                  </a>
                )}
                {project.demoUrl && (
                  <a
                    href={project.demoUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="p-1.5 rounded-lg bg-slate-800 text-slate-300 hover:text-white"
                  >
                    <Globe className="w-4 h-4" />
                  </a>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Add Project Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-lg p-6 shadow-2xl">
            <h2 className="text-lg font-bold text-white mb-4">Register Capstone Project</h2>
            <form onSubmit={handleCreateProject} className="space-y-4 text-xs">
              <div>
                <label className="block text-slate-400 font-semibold mb-1">Project Title</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. BioPulse AI Non-Invasive Sensor Node"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full bg-slate-800 text-white px-3 py-2 rounded-xl border border-slate-700"
                />
              </div>
              <div>
                <label className="block text-slate-400 font-semibold mb-1">Domain</label>
                <input
                  type="text"
                  value={domain}
                  onChange={(e) => setDomain(e.target.value)}
                  className="w-full bg-slate-800 text-white px-3 py-2 rounded-xl border border-slate-700"
                />
              </div>
              <div>
                <label className="block text-slate-400 font-semibold mb-1">Team Members</label>
                <input
                  type="text"
                  value={teamMembers}
                  onChange={(e) => setTeamMembers(e.target.value)}
                  className="w-full bg-slate-800 text-white px-3 py-2 rounded-xl border border-slate-700"
                />
              </div>
              <div>
                <label className="block text-slate-400 font-semibold mb-1">Summary</label>
                <textarea
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full bg-slate-800 text-white px-3 py-2 rounded-xl border border-slate-700"
                />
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
                  Save Project
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
