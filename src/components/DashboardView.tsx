"use client";

import React from "react";
import {
  Users,
  CalendarCheck,
  BookOpen,
  CreditCard,
  ArrowUpRight,
  ShieldAlert,
  Clock,
  MapPin,
} from "lucide-react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
} from "recharts";
import { UserProfile } from "@/types/erp";
import { NavTab } from "./Sidebar";

interface DashboardViewProps {
  stats: any;
  currentUser: UserProfile;
  onNavigate: (tab: NavTab) => void;
}

const RED = "#e40d12";
const RED_DARK = "#a9080c";
const INK = "#0b0b0b";
const PAPER = "#f3edd9";

export default function DashboardView({ stats, currentUser, onNavigate }: DashboardViewProps) {
  const summary = stats?.summary || {
    totalStudents: 1840,
    totalFaculty: 96,
    activeCourses: 28,
    totalProjects: 42,
    avgAttendance: 88.5,
    feeCollectionRate: 94,
  };

  const weekly = stats?.charts?.weeklyAttendanceData || [
    { day: "MON", value: 92 },
    { day: "TUE", value: 88 },
    { day: "WED", value: 95 },
    { day: "THU", value: 84 },
    { day: "FRI", value: 90 },
    { day: "SAT", value: 72 },
  ];
  // Normalize weekly shape (seed returns cs/overall; map to a single value bar)
  const weeklyBars = weekly.map((w: any) => ({
    day: w.day,
    value: typeof w.value === "number" ? w.value : Math.round((w.overall || w.cs || 90)),
  }));

  const grades = stats?.charts?.gradeDistribution || [
    { grade: "O  (90+)", count: 42, tone: RED },
    { grade: "A  (80–89)", count: 68, tone: RED_DARK },
    { grade: "B  (70–79)", count: 35, tone: INK },
    { grade: "C  (60–69)", count: 12, tone: "#555" },
    { grade: "F  (<60)", count: 4, tone: "#9a9385" },
  ];
  const gradeMax = Math.max(...grades.map((g: any) => g.count));

  const projBreak = stats?.charts?.projectBreakdown || [
    { status: "Completed", count: 8, color: INK },
    { status: "In Review", count: 6, color: RED },
    { status: "In Progress", count: 22, color: RED_DARK },
    { status: "Ideation", count: 6, color: "#9a9385" },
  ];

  const alerts = stats?.lowAttendanceAlerts || [];

  const firstName = currentUser.fullName.split(" ").pop() || currentUser.fullName;

  const kpis = [
    {
      idx: "01",
      label: "Enrolled Scholars",
      value: summary.totalStudents.toLocaleString(),
      sub: "MBA · BBA · PGDM",
      delta: "+4.2% vs Term I",
      icon: Users,
      theme: "ink" as const,
      go: "students" as NavTab,
    },
    {
      idx: "02",
      label: "Avg Attendance",
      value: `${summary.avgAttendance}%`,
      sub: "75% is the bar",
      delta: `${alerts.length} below threshold`,
      icon: CalendarCheck,
      theme: "paper" as const,
      go: "attendance" as NavTab,
    },
    {
      idx: "03",
      label: "Active Courses",
      value: String(summary.activeCourses),
      sub: "Across 5 streams",
      delta: "Trimester II",
      icon: BookOpen,
      theme: "ink" as const,
      go: "courses" as NavTab,
    },
    {
      idx: "04",
      label: "Fees Collected",
      value: `${summary.feeCollectionRate}%`,
      sub: "₹40.8L of ₹47.6L",
      delta: "3 accounts overdue",
      icon: CreditCard,
      theme: "paper" as const,
      go: "finance" as NavTab,
    },
  ];

  return (
    <div className="space-y-6 relative z-10">
      {/* Editorial masthead */}
      <section className="flex flex-col md:flex-row md:items-end justify-between gap-5 border-b-2 border-ink pb-5">
        <div>
          <div className="flex items-center gap-3 text-[10px] font-mono-x uppercase tracking-[0.3em] text-ink/60">
            <span className="bg-ink text-white px-2 py-0.5">VSCMS</span>
            <span className="text-brand font-bold">Spring Trimester · 2025</span>
          </div>
          <h1 className="font-display text-ink text-[44px] md:text-[68px] leading-[0.9] mt-3 uppercase">
            Academic
            <br />
            Operations<span className="text-brand">.</span>
          </h1>
          <p className="font-serif-i text-ink/70 text-[15px] mt-2 max-w-md">
            The real-time ledger for the B-School — attendance, courses, cases and capstones,
            reconciled to the minute. Welcome back, {firstName}.
          </p>
        </div>

        {/* Rotated live stamp */}
        <div className="shrink-0 self-start md:self-auto">
          <div
            className="relative w-28 h-28 rounded-full border-[3px] border-ink bg-paper hard-ink flex items-center justify-center text-center"
            style={{ transform: "rotate(-9deg)" }}
          >
            <div className="absolute inset-2 rounded-full border border-dashed border-ink/40" />
            <div className="leading-none">
              <div className="font-mono-x text-[8px] tracking-[0.25em] text-ink/60">TERM · II</div>
              <div className="font-display text-brand text-[26px] my-0.5">LIVE</div>
              <div className="flex items-center justify-center gap-1 font-mono-x text-[8px] tracking-[0.2em] text-ink/70">
                <span className="w-1.5 h-1.5 rounded-full bg-brand live-dot" />
                SYNCED
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Shortage band */}
      {alerts.length > 0 && (
        <section className="bg-brand text-white hard-ink p-4 flex flex-col md:flex-row md:items-center gap-4">
          <div className="flex items-center gap-3 shrink-0">
            <ShieldAlert className="w-7 h-7" />
            <div>
              <div className="font-display text-[22px] uppercase leading-none">Shortage Alert</div>
              <div className="font-mono-x text-[10px] tracking-[0.2em] text-white/80 mt-1">
                {alerts.length} SCHOLAR{alerts.length > 1 ? "S" : ""} BELOW 75% · BAR FROM END-TERMS
              </div>
            </div>
          </div>
          <div className="flex flex-wrap gap-2 md:ml-4">
            {alerts.map((s: any) => (
              <button
                key={s.id}
                onClick={() => onNavigate("attendance")}
                className="stamp bg-white text-brand border-2 border-ink px-2.5 py-1 text-[11px] font-grotesk font-extrabold uppercase tracking-wide flex items-center gap-2"
                style={{ transform: "rotate(-1deg)" }}
              >
                {s.fullName}
                <span className="font-mono-x text-[10px] bg-ink text-white px-1">
                  {s.attendanceRate}%
                </span>
              </button>
            ))}
          </div>
        </section>
      )}

      {/* KPI tiles */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {kpis.map((k) => {
          const Icon = k.icon;
          const ink = k.theme === "ink";
          return (
            <button
              key={k.idx}
              onClick={() => onNavigate(k.go)}
              className={`lift text-left p-4 border-2 border-ink relative overflow-hidden ${
                ink ? "bg-ink text-paper hard-red" : "bg-paper text-ink hard-ink"
              }`}
            >
              <div className="flex items-start justify-between">
                <span
                  className={`font-mono-x text-[10px] tracking-[0.25em] ${
                    ink ? "text-paper/50" : "text-ink/50"
                  }`}
                >
                  [{k.idx}]
                </span>
                <Icon className={`w-4 h-4 ${ink ? "text-brand" : "text-brand"}`} />
              </div>
              <div
                className={`mt-2 text-[10px] font-grotesk font-extrabold uppercase tracking-[0.18em] ${
                  ink ? "text-paper/70" : "text-ink/70"
                }`}
              >
                {k.label}
              </div>
              <div className="font-display text-[44px] leading-none mt-1">{k.value}</div>
              <div
                className={`mt-2 flex items-center justify-between text-[10px] font-mono-x ${
                  ink ? "text-paper/55" : "text-ink/55"
                }`}
              >
                <span>{k.sub}</span>
                <span className={`flex items-center gap-1 ${ink ? "text-brand-soft" : "text-brand"}`}>
                  {k.delta}
                  <ArrowUpRight className="w-3 h-3" />
                </span>
              </div>
              {/* corner tick */}
              <div
                className={`absolute top-0 right-0 w-0 h-0 border-t-[22px] border-l-[22px] border-t-brand border-l-transparent`}
                aria-hidden
              />
            </button>
          );
        })}
      </section>

      {/* Charts row */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Weekly attendance bars */}
        <div className="lg:col-span-2 bg-paper border-2 border-ink hard-ink p-5">
          <div className="flex items-end justify-between border-b-2 border-ink pb-3">
            <div>
              <div className="font-mono-x text-[10px] tracking-[0.25em] text-ink/55 uppercase">
                Fig. 01
              </div>
              <h2 className="font-grotesk font-extrabold uppercase text-[18px] tracking-tight mt-0.5">
                Weekly Attendance Index
              </h2>
            </div>
            <div className="text-right">
              <div className="font-display text-[28px] text-brand leading-none">
                {summary.avgAttendance}%
              </div>
              <div className="font-mono-x text-[9px] tracking-[0.2em] text-ink/55 uppercase">
                6-day mean
              </div>
            </div>
          </div>

          <div className="h-60 mt-4">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={weeklyBars} margin={{ top: 8, right: 4, left: -22, bottom: 0 }}>
                <CartesianGrid vertical={false} stroke="#0b0b0b" strokeOpacity={0.12} />
                <XAxis
                  dataKey="day"
                  tick={{ fill: INK, fontSize: 10, fontFamily: "JetBrains Mono", fontWeight: 700 }}
                  axisLine={{ stroke: INK, strokeWidth: 2 }}
                  tickLine={false}
                />
                <YAxis
                  domain={[60, 100]}
                  tick={{ fill: INK, fontSize: 10, fontFamily: "JetBrains Mono" }}
                  axisLine={{ stroke: INK, strokeWidth: 2 }}
                  tickLine={false}
                />
                <Tooltip
                  cursor={{ fill: "rgba(228,13,18,0.08)" }}
                  contentStyle={{
                    background: INK,
                    border: `2px solid ${INK}`,
                    borderRadius: 0,
                    color: "#fff",
                    fontFamily: "JetBrains Mono",
                    fontSize: 11,
                  }}
                  labelStyle={{ color: PAPER }}
                />
                <Bar dataKey="value" radius={[2, 2, 0, 0]} maxBarSize={46}>
                  {weeklyBars.map((_: any, i: number) => (
                    <Cell key={i} fill={i === weeklyBars.length - 1 ? INK : RED} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Capstone donut — echoes the seal */}
        <div className="bg-ink text-paper border-2 border-ink hard-red p-5 flex flex-col">
          <div className="flex items-end justify-between border-b-2 border-paper/20 pb-3">
            <div>
              <div className="font-mono-x text-[10px] tracking-[0.25em] text-paper/50 uppercase">
                Fig. 02
              </div>
              <h2 className="font-grotesk font-extrabold uppercase text-[18px] tracking-tight mt-0.5 text-white">
                Capstone Mix
              </h2>
            </div>
          </div>

          <div className="relative flex-1 min-h-[200px]">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={projBreak}
                  dataKey="count"
                  nameKey="status"
                  innerRadius={58}
                  outerRadius={84}
                  paddingAngle={2}
                  stroke={INK}
                  strokeWidth={2}
                >
                  {projBreak.map((entry: any, i: number) => (
                    <Cell key={i} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    background: PAPER,
                    border: `2px solid ${INK}`,
                    borderRadius: 0,
                    color: INK,
                    fontFamily: "JetBrains Mono",
                    fontSize: 11,
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
              <span className="font-display text-[34px] text-white leading-none">
                {summary.totalProjects}
              </span>
              <span className="font-mono-x text-[9px] tracking-[0.25em] text-paper/60 uppercase mt-1">
                Projects
              </span>
            </div>
          </div>

          <ul className="mt-3 grid grid-cols-2 gap-x-3 gap-y-1.5 text-[10px] font-mono-x">
            {projBreak.map((p: any) => (
              <li key={p.status} className="flex items-center gap-2 text-paper/80">
                <span className="w-2.5 h-2.5 shrink-0" style={{ background: p.color, border: "1px solid #fff3" }} />
                <span className="truncate">{p.status}</span>
                <span className="ml-auto text-white font-bold">{p.count}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Lower row: grade bars | timetable | bulletin */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Grade distribution — custom ruled bars */}
        <div className="bg-paper border-2 border-ink hard-ink p-5">
          <div className="border-b-2 border-ink pb-3">
            <div className="font-mono-x text-[10px] tracking-[0.25em] text-ink/55 uppercase">Fig. 03</div>
            <h2 className="font-grotesk font-extrabold uppercase text-[16px] tracking-tight mt-0.5">
              Grade Spread · Mid-terms
            </h2>
          </div>
          <ul className="mt-4 space-y-3">
            {grades.map((g: any) => (
              <li key={g.grade}>
                <div className="flex items-center justify-between text-[11px] font-mono-x mb-1">
                  <span className="font-bold text-ink">{g.grade}</span>
                  <span className="text-ink/60">{g.count} scholars</span>
                </div>
                <div className="h-3 bg-paper-3 border border-ink/30 relative">
                  <div
                    className="h-full"
                    style={{
                      width: `${Math.max(4, (g.count / gradeMax) * 100)}%`,
                      background: g.tone,
                    }}
                  />
                </div>
              </li>
            ))}
          </ul>
        </div>

        {/* Today's timetable — ruled ledger rows */}
        <div className="bg-paper border-2 border-ink hard-ink p-5">
          <div className="flex items-center justify-between border-b-2 border-ink pb-3">
            <div>
              <div className="font-mono-x text-[10px] tracking-[0.25em] text-ink/55 uppercase">
                Today
              </div>
              <h2 className="font-grotesk font-extrabold uppercase text-[16px] tracking-tight mt-0.5 flex items-center gap-2">
                <Clock className="w-4 h-4 text-brand" /> Lecture Ledger
              </h2>
            </div>
            <span className="font-mono-x text-[9px] tracking-[0.2em] text-ink/50">MON</span>
          </div>

          <ul className="mt-3 divide-y divide-ink/15">
            {[
              { code: "FM-201", title: "Financial Management", who: "Dr. A. Verma", room: "LH-1", time: "09:00", tone: RED },
              { code: "MKT-301", title: "Marketing Strategy", who: "Prof. E. Rostova", room: "LH-3", time: "11:00", tone: INK },
              { code: "BA-401", title: "Business Analytics", who: "Dr. R. Iyer", room: "Lab-2", time: "14:00", tone: RED_DARK },
              { code: "OB-201", title: "Organizational Behaviour", who: "Dr. M. Vance", room: "LH-2", time: "16:00", tone: INK },
            ].map((c) => (
              <li key={c.code} className="py-2.5 flex items-center gap-3 group">
                <span
                  className="shrink-0 font-mono-x font-bold text-white text-[10px] px-1.5 py-1 leading-none text-center"
                  style={{ background: c.tone }}
                >
                  {c.time}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="font-mono-x text-[10px] font-bold text-brand">{c.code}</span>
                    <span className="font-grotesk font-bold text-[12px] text-ink truncate">{c.title}</span>
                  </div>
                  <div className="text-[10px] text-ink/55 font-mono-x mt-0.5 flex items-center gap-2">
                    <span>{c.who}</span>
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="w-2.5 h-2.5" /> {c.room}
                    </span>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </div>

        {/* Bulletin */}
        <div className="bg-paper border-2 border-ink hard-ink p-5 flex flex-col">
          <div className="flex items-center justify-between border-b-2 border-ink pb-3">
            <h2 className="font-grotesk font-extrabold uppercase text-[16px] tracking-tight">
              Campus Bulletin
            </h2>
            <button
              onClick={() => onNavigate("announcements")}
              className="font-mono-x text-[10px] font-bold text-brand uppercase tracking-wider hover:underline flex items-center gap-1"
            >
              All <ArrowUpRight className="w-3 h-3" />
            </button>
          </div>

          <ul className="mt-3 space-y-3 flex-1">
            {[
              { cat: "ACADEMIC", tone: "bg-ink text-white", title: "Mid-term timetable released", when: "Today" },
              { cat: "EVENT", tone: "bg-brand text-white", title: "Case-O-Mania 2025 · ₹2.5L prize pool", when: "Yesterday" },
              { cat: "PLACEMENT", tone: "bg-paper-3 text-ink border border-ink", title: "HUL summer internship drive", when: "2d ago" },
            ].map((n, i) => (
              <li key={i} className="border-l-[3px] border-brand pl-3">
                <div className="flex items-center justify-between">
                  <span className={`text-[8.5px] font-mono-x font-bold px-1.5 py-0.5 uppercase tracking-wider ${n.tone}`}>
                    {n.cat}
                  </span>
                  <span className="font-mono-x text-[9px] text-ink/50">{n.when}</span>
                </div>
                <p className="font-grotesk font-bold text-[12.5px] text-ink mt-1 leading-snug">{n.title}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </div>
  );
}
