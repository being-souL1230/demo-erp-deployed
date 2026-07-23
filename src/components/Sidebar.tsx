"use client";

import React from "react";
import {
  LayoutDashboard,
  CalendarCheck,
  BookOpen,
  FileCheck,
  Rocket,
  Users,
  GraduationCap,
  CreditCard,
  Bell,
} from "lucide-react";
import { UserProfile } from "@/types/erp";
import Seal from "./Seal";

export type NavTab =
  | "dashboard"
  | "attendance"
  | "courses"
  | "assignments"
  | "projects"
  | "students"
  | "faculty"
  | "finance"
  | "announcements";

interface SidebarProps {
  currentTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
  currentUser: UserProfile;
  onSwitchUserModal: () => void;
}

const NAV: { id: NavTab; label: string; icon: React.ComponentType<{ className?: string }>; tag: string }[] = [
  { id: "dashboard", label: "Operations Desk", icon: LayoutDashboard, tag: "Live" },
  { id: "attendance", label: "Attendance Register", icon: CalendarCheck, tag: "Daily" },
  { id: "courses", label: "Courses & Curriculum", icon: BookOpen, tag: "" },
  { id: "assignments", label: "Assignments & Grading", icon: FileCheck, tag: "" },
  { id: "projects", label: "Capstone & Consulting", icon: Rocket, tag: "" },
  { id: "students", label: "Student Directory", icon: Users, tag: "" },
  { id: "faculty", label: "Faculty Directory", icon: GraduationCap, tag: "" },
  { id: "finance", label: "Fees & Ledger", icon: CreditCard, tag: "" },
  { id: "announcements", label: "Campus Bulletin", icon: Bell, tag: "" },
];

export default function Sidebar({
  currentTab,
  onSelectTab,
  currentUser,
  onSwitchUserModal,
}: SidebarProps) {
  const roleLabel =
    currentUser.role === "admin" ? "DIRECTOR" : currentUser.role === "faculty" ? "FACULTY" : "SCHOLAR";

  return (
    <aside className="relative w-[270px] shrink-0 bg-ink text-paper flex flex-col h-screen sticky top-0 border-r-2 border-ink z-20">
      {/* Red vertical edge strip with live label */}
      <div className="absolute right-0 top-0 bottom-0 w-[6px] hazard opacity-90" aria-hidden />
      <div className="absolute right-[10px] top-1/2 -translate-y-1/2 vertical-rl text-[9px] font-mono-x tracking-[0.35em] text-paper/40 uppercase pointer-events-none">
        <span className="inline-flex items-center gap-2">
          <span className="w-1.5 h-1.5 rounded-full bg-brand live-dot" />
          Academic ERP · Term II · 2025
        </span>
      </div>

      {/* Brand lockup */}
      <div className="px-5 pt-6 pb-5 border-b-2 border-paper/15">
        <div className="flex items-center gap-3">
          <div className="shrink-0 bg-paper p-1 hard-red-sm">
            <Seal size={62} />
          </div>
          <div className="min-w-0">
            <div className="font-display text-brand text-[30px] leading-none tracking-tight">
              VSCMS
            </div>
            <div className="mt-1 text-[9.5px] font-grotesk font-extrabold uppercase tracking-[0.14em] text-paper/85 leading-tight">
              Dr. Virendra Swarup
              <br />
              College of Mgmt. Studies
            </div>
          </div>
        </div>
        <div className="mt-3 flex items-center gap-2">
          <span className="h-[2px] flex-1 bg-brand" />
          <span className="font-serif-i text-paper/70 text-[11px]">a B-School</span>
          <span className="h-[2px] flex-1 bg-brand" />
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 overflow-y-auto px-3 py-4">
        <div className="px-2 pb-2 flex items-center justify-between text-[9px] font-mono-x tracking-[0.25em] text-paper/40 uppercase">
          <span>Console</span>
          <span className="text-brand">09</span>
        </div>

        <ul className="space-y-1">
          {NAV.map((item, i) => {
            const Icon = item.icon;
            const active = currentTab === item.id;
            return (
              <li key={item.id}>
                <button
                  onClick={() => onSelectTab(item.id)}
                  className={`lift group w-full flex items-center gap-3 px-2.5 py-2.5 text-left border-l-[3px] ${
                    active
                      ? "bg-brand text-white border-l-white hard-ink-sm"
                      : "text-paper/75 border-l-transparent hover:bg-paper/5 hover:border-l-brand hover:text-white"
                  }`}
                >
                  <span
                    className={`font-mono-x text-[10px] font-bold tabular-nums ${
                      active ? "text-white/80" : "text-paper/35 group-hover:text-brand"
                    }`}
                  >
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <Icon className={`w-4 h-4 shrink-0 ${active ? "text-white" : "text-paper/60 group-hover:text-brand"}`} />
                  <span className="flex-1 text-[12.5px] font-grotesk font-bold uppercase tracking-wide truncate">
                    {item.label}
                  </span>
                  {item.tag && (
                    <span
                      className={`text-[8.5px] font-mono-x font-bold px-1.5 py-0.5 uppercase tracking-wider ${
                        active ? "bg-white text-brand" : "bg-paper/10 text-paper/60"
                      }`}
                    >
                      {item.tag}
                    </span>
                  )}
                </button>
              </li>
            );
          })}
        </ul>
      </nav>

      {/* ID-card user chip */}
      <div className="p-3 border-t-2 border-paper/15">
        <button
          onClick={onSwitchUserModal}
          title="Sign out of the console"
          className="lift group w-full text-left bg-paper text-ink p-3 hard-red-sm hover:hard-red relative overflow-hidden"
        >
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 shrink-0 bg-ink overflow-hidden border-2 border-ink relative">
              <img
                src={
                  currentUser.avatarUrl ||
                  `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(currentUser.fullName)}`
                }
                alt={currentUser.fullName}
                className="w-full h-full object-cover"
              />
              <span className="absolute -bottom-0.5 -right-0.5 bg-brand text-white text-[7.5px] font-mono-x font-bold px-1 py-0.5 tracking-[0.2em] border-2 border-paper">
                OUT
              </span>
            </div>
            <div className="min-w-0 flex-1">
              <div className="text-[9px] font-mono-x tracking-[0.2em] text-ink/50 uppercase">
                Tap to sign out
              </div>
              <div className="text-[13px] font-grotesk font-extrabold uppercase tracking-tight truncate leading-tight">
                {currentUser.fullName}
              </div>
              <div className="mt-1 inline-block bg-brand text-white text-[8.5px] font-mono-x font-bold px-1.5 py-0.5 tracking-[0.15em]">
                {roleLabel}
              </div>
            </div>
          </div>
          {/* faux barcode */}
          <div
            className="mt-2.5 h-3 w-full opacity-70"
            style={{
              backgroundImage:
                "repeating-linear-gradient(90deg, #0b0b0b 0 1px, transparent 1px 3px, #0b0b0b 3px 4px, transparent 4px 7px, #0b0b0b 7px 9px, transparent 9px 11px)",
            }}
            aria-hidden
          />
        </button>
      </div>
    </aside>
  );
}
