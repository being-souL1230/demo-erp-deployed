"use client";

import React, { useEffect, useState } from "react";
import { Bell, RefreshCw } from "lucide-react";
import { UserProfile } from "@/types/erp";

interface HeaderProps {
  currentUser: UserProfile;
  onSwitchRoleQuick: (role: "admin" | "faculty" | "student", email?: string) => void;
  onRefreshData: () => void;
  isLoading: boolean;
  onOpenQuickAction: () => void;
}

const PERSONAS = [
  { role: "admin" as const, email: "director@vscms.edu", surname: "VERMA", stamp: "DIRECTOR", tilt: "-3deg" },
  { role: "faculty" as const, email: "e.rostova@vscms.edu", surname: "ROSTOVA", stamp: "FACULTY", tilt: "2deg" },
  { role: "student" as const, email: "aarav.r@vscms.edu", surname: "RIVERA", stamp: "SCHOLAR", tilt: "-2deg" },
];

const TICKER = [
  "ATTENDANCE INDEX 92.5%",
  "FEES COLLECTED ₹40,80,000",
  "3 SHORTAGE ALERTS",
  "MID-TERM EXAMS · APR 22",
  "CASE-O-MANIA REGISTRATIONS OPEN",
  "PLACEMENT DRIVE · HUL · 28 APR",
  "LIBRARY CLOSED · SUN",
  "CAPSTONE EXHIBITION · HALL B",
];

export default function Header({
  currentUser,
  onSwitchRoleQuick,
  onRefreshData,
  isLoading,
}: HeaderProps) {
  const [now, setNow] = useState<Date>(new Date());
  const [bellOpen, setBellOpen] = useState(false);

  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);

  const clock = now.toLocaleTimeString("en-IN", { hour12: false });
  const dateStr = now.toLocaleDateString("en-IN", {
    weekday: "short",
    day: "2-digit",
    month: "short",
    year: "numeric",
  });

  return (
    <header className="sticky top-0 z-30 bg-paper border-b-2 border-ink">
      {/* Masthead row */}
      <div className="px-5 md:px-7 h-[68px] flex items-center justify-between gap-4">
        {/* Left: section eyebrow */}
        <div className="flex items-center gap-3 min-w-0">
          <div className="hidden sm:flex flex-col leading-none">
            <span className="font-mono-x text-[9.5px] tracking-[0.3em] text-ink/55 uppercase">
              {dateStr}
            </span>
            <span className="font-serif-i text-ink/70 text-[13px] mt-0.5">
              Excellence in management education
            </span>
          </div>
          <span className="hidden md:block h-8 w-[2px] bg-ink/20" />
          <div className="hidden md:flex items-center gap-2 text-[10px] font-mono-x uppercase tracking-[0.2em] text-ink/60">
            <span>VSCMS</span>
            <span className="text-brand">/</span>
            <span className="text-ink font-bold">ERP Console</span>
          </div>
        </div>

        {/* Center / right: stamps + clock + actions */}
        <div className="flex items-center gap-2 md:gap-3">
          <div className="hidden lg:flex items-center gap-2 pr-3 border-r-2 border-ink/15">
            <span className="text-[9px] font-mono-x tracking-[0.25em] text-ink/45 uppercase mr-1">
              Persona
            </span>
            {PERSONAS.map((p) => {
              const active = currentUser.email === p.email;
              return (
                <button
                  key={p.email}
                  onClick={() => onSwitchRoleQuick(p.role, p.email)}
                  style={{ transform: active ? "rotate(0deg)" : `rotate(${p.tilt})` }}
                  className={`stamp px-2.5 py-1 border-2 text-[10px] font-grotesk font-extrabold uppercase tracking-wider leading-none ${
                    active
                      ? "bg-brand text-white border-ink hard-ink-sm"
                      : "bg-transparent text-brand border-brand hover:bg-brand hover:text-white"
                  }`}
                  title={`Sign in as ${p.role}`}
                >
                  {p.surname}
                  <span className={`block text-[7.5px] font-mono-x tracking-[0.2em] mt-0.5 ${active ? "text-white/80" : "text-ink/50"}`}>
                    {p.stamp}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Live clock block */}
          <div className="hidden sm:flex flex-col items-end leading-none bg-ink text-paper px-3 py-1.5 hard-red-sm">
            <span className="font-mono-x text-[14px] font-bold tabular-nums tracking-tight text-white">
              {clock}
            </span>
            <span className="font-mono-x text-[8px] tracking-[0.25em] text-paper/60 uppercase mt-0.5">
              IST · Live
            </span>
          </div>

          {/* Sync */}
          <button
            onClick={onRefreshData}
            disabled={isLoading}
            className="lift flex items-center gap-1.5 bg-ink text-white border-2 border-ink px-2.5 py-1.5 text-[10px] font-grotesk font-extrabold uppercase tracking-wider hover:bg-brand hard-ink-sm"
            title="Sync ERP data"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? "animate-spin" : ""}`} />
            <span className="hidden md:inline">Sync</span>
          </button>

          {/* Bell */}
          <div className="relative">
            <button
              onClick={() => setBellOpen((v) => !v)}
              className="lift relative bg-paper border-2 border-ink w-9 h-9 flex items-center justify-center text-ink hover:bg-ink hover:text-white hard-ink-sm"
              aria-label="Notifications"
            >
              <Bell className="w-4 h-4" />
              <span className="absolute -top-1 -right-1 w-3 h-3 bg-brand border border-paper live-dot" />
            </button>

            {bellOpen && (
              <div className="absolute right-0 mt-2 w-80 bg-paper border-2 border-ink hard-ink text-ink z-50">
                <div className="flex items-center justify-between px-3 py-2 border-b-2 border-ink bg-ink text-white">
                  <span className="font-grotesk font-extrabold text-[11px] uppercase tracking-wider">
                    Bulletins · 3
                  </span>
                  <span className="font-mono-x text-[9px] text-paper/60">mark all read</span>
                </div>
                <ul className="divide-y divide-ink/10 text-[11px]">
                  <li className="p-3 hover:bg-paper-2">
                    <div className="flex items-center gap-2">
                      <span className="bg-brand text-white text-[8px] font-mono-x font-bold px-1.5 py-0.5 uppercase">
                        Shortage
                      </span>
                      <span className="font-grotesk font-bold">Attendance below 75%</span>
                    </div>
                    <p className="text-ink/65 mt-1">
                      D. Kim (MBA2024-105) flagged in Operations &amp; SCM. Bar from end-terms.
                    </p>
                  </li>
                  <li className="p-3 hover:bg-paper-2">
                    <div className="flex items-center gap-2">
                      <span className="bg-ink text-white text-[8px] font-mono-x font-bold px-1.5 py-0.5 uppercase">
                        New
                      </span>
                      <span className="font-grotesk font-bold">Case study posted</span>
                    </div>
                    <p className="text-ink/65 mt-1">
                      Prof. Rostova published “Pricing Dilemma — D2C FMCG” in MKT-301.
                    </p>
                  </li>
                  <li className="p-3 hover:bg-paper-2">
                    <div className="flex items-center gap-2">
                      <span className="bg-paper-3 text-ink text-[8px] font-mono-x font-bold px-1.5 py-0.5 uppercase border border-ink">
                        Capstone
                      </span>
                      <span className="font-grotesk font-bold">Milestone approved</span>
                    </div>
                    <p className="text-ink/65 mt-1">
                      “Go-to-Market for D2C Brand” cleared review at 96%.
                    </p>
                  </li>
                </ul>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Black scrolling ticker */}
      <div className="bg-ink text-paper border-t-2 border-ink overflow-hidden">
        <div className="flex items-stretch">
          <div className="shrink-0 bg-brand text-white px-3 py-1.5 font-grotesk font-extrabold text-[10px] uppercase tracking-[0.2em] flex items-center gap-2 border-r-2 border-ink">
            <span className="w-1.5 h-1.5 rounded-full bg-white live-dot" />
            Live Wire
          </div>
          <div className="relative flex-1 overflow-hidden py-1.5">
            <div className="marquee font-mono-x text-[11px] tracking-wider">
              {[0, 1].map((dup) => (
                <span key={dup} className="flex items-center" aria-hidden={dup === 1}>
                  {TICKER.map((t, i) => (
                    <span key={i} className="flex items-center px-5 text-paper/85">
                      <span className="text-brand mr-3">◆</span>
                      {t}
                    </span>
                  ))}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
