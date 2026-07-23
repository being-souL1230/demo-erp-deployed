"use client";

import React, { useState, useEffect } from "react";
import { Bell, Plus, Trash2, Tag, Calendar } from "lucide-react";
import { Announcement, UserProfile } from "@/types/erp";
import { useToast } from "./Toast";

interface AnnouncementsViewProps {
  currentUser: UserProfile;
}

export default function AnnouncementsView({ currentUser }: AnnouncementsViewProps) {
  const { showToast } = useToast();
  const [list, setList] = useState<Announcement[]>([]);
  const [showAddModal, setShowAddModal] = useState(false);

  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [category, setCategory] = useState<"academic" | "urgent" | "event" | "placement">("academic");

  const fetchAnnouncements = async () => {
    try {
      const res = await fetch("/api/announcements");
      const data = await res.json();
      if (data.announcements) {
        setList(data.announcements);
      }
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchAnnouncements();
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch("/api/announcements", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          content,
          category,
          authorName: currentUser.fullName,
        }),
      });
      if (res.ok) {
        showToast("Announcement published!", "success");
        setShowAddModal(false);
        setTitle("");
        setContent("");
        fetchAnnouncements();
      }
    } catch (err) {
      showToast("Error creating announcement", "error");
    }
  };

  const handleDelete = async (id: number) => {
    try {
      const res = await fetch(`/api/announcements?id=${id}`, { method: "DELETE" });
      if (res.ok) {
        showToast("Announcement deleted", "info");
        fetchAnnouncements();
      }
    } catch (err) {
      showToast("Error deleting", "error");
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-slate-900/90 border border-slate-800 p-5 rounded-2xl">
        <div>
          <div className="flex items-center gap-2">
            <Bell className="w-5 h-5 text-indigo-400" />
            <h1 className="text-xl font-bold text-white tracking-tight">
              Campus Bulletin & Academic Notices
            </h1>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Official university communications, exam dates, hackathons, and IT alerts.
          </p>
        </div>

        <button
          onClick={() => setShowAddModal(true)}
          className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold shadow-lg shadow-indigo-600/30 transition-all flex items-center gap-2"
        >
          <Plus className="w-4 h-4" />
          <span>Post Notice</span>
        </button>
      </div>

      <div className="space-y-4">
        {list.map((item) => (
          <div
            key={item.id}
            className="p-5 rounded-2xl bg-slate-900/90 border border-slate-800 flex flex-col md:flex-row md:items-start justify-between gap-4 hover:border-indigo-500/40 transition-all"
          >
            <div>
              <div className="flex items-center gap-2">
                <span
                  className={`text-[10px] font-bold uppercase px-2.5 py-0.5 rounded ${
                    item.category === "urgent"
                      ? "bg-rose-500/20 text-rose-300 border border-rose-500/30"
                      : item.category === "event"
                      ? "bg-purple-500/20 text-purple-300 border border-purple-500/30"
                      : "bg-blue-500/20 text-blue-300 border border-blue-500/30"
                  }`}
                >
                  {item.category}
                </span>
                <span className="text-[11px] text-slate-400 font-medium">{item.date}</span>
              </div>

              <h2 className="text-base font-bold text-white mt-2">{item.title}</h2>
              <p className="text-xs text-slate-300 mt-1">{item.content}</p>
              <div className="text-[11px] text-slate-500 mt-3">Posted by {item.authorName}</div>
            </div>

            <button
              onClick={() => handleDelete(item.id)}
              className="text-slate-500 hover:text-rose-400 p-1.5 rounded-lg shrink-0"
              title="Delete notice"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        ))}
      </div>

      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-lg p-6 shadow-2xl">
            <h2 className="text-lg font-bold text-white mb-4">Post Campus Notice</h2>
            <form onSubmit={handleCreate} className="space-y-4 text-xs">
              <div>
                <label className="block text-slate-400 font-semibold mb-1">Notice Headline</label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full bg-slate-800 text-white px-3 py-2 rounded-xl border border-slate-700"
                />
              </div>
              <div>
                <label className="block text-slate-400 font-semibold mb-1">Category</label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value as any)}
                  className="w-full bg-slate-800 text-white px-3 py-2 rounded-xl border border-slate-700"
                >
                  <option value="academic">Academic</option>
                  <option value="urgent">Urgent</option>
                  <option value="event">Campus Event</option>
                  <option value="placement">Placement & Career</option>
                </select>
              </div>
              <div>
                <label className="block text-slate-400 font-semibold mb-1">Content</label>
                <textarea
                  rows={4}
                  required
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  className="w-full bg-slate-800 text-white px-3 py-2 rounded-xl border border-slate-700"
                />
              </div>
              <div className="flex justify-end gap-3 pt-2">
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
                  Publish Notice
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
