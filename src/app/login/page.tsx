"use client";

import React, { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import Seal from "@/components/Seal";
import { LogIn, ShieldCheck, BookOpen, GraduationCap, AlertTriangle } from "lucide-react";
import { ToastProvider, useToast } from "@/components/Toast";

type Role = "admin" | "faculty" | "student";

const PRESETS: Record<
  Role,
  {
    email: string;
    password: string;
    name: string;
    title: string;
    stamp: string;
    tilt: string;
    icon: React.ComponentType<{ className?: string }>;
  }
> = {
  admin: {
    email: "director@vscms.edu",
    password: "admin",
    name: "Dr. Aradhana Verma",
    title: "Director · Office of the Director",
    stamp: "ADMIN",
    tilt: "-2.5deg",
    icon: ShieldCheck,
  },
  faculty: {
    email: "e.rostova@vscms.edu",
    password: "faculty",
    name: "Prof. Elena Rostova",
    title: "Professor of Marketing",
    stamp: "FACULTY",
    tilt: "1.8deg",
    icon: BookOpen,
  },
  student: {
    email: "aarav.r@vscms.edu",
    password: "student",
    name: "Aarav Rivera",
    title: "MBA Scholar · Business Analytics",
    stamp: "SCHOLAR",
    tilt: "-1.2deg",
    icon: GraduationCap,
  },
};

function LoginPageInner() {
  const router = useRouter();
  const search = useSearchParams();
  const { showToast } = useToast();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showPw, setShowPw] = useState(false);

  // If the user already has a session cookie from a prior sign-in, skip the login page.
  useEffect(() => {
    const savedEmail = typeof window !== "undefined" ? window.localStorage.getItem("vscms-user-email") : null;
    if (savedEmail && !email) {
      // Don't auto-fill password for safety, but jump straight in.
      fetch(`/api/auth/me?email=${encodeURIComponent(savedEmail)}`)
        .then((r) => r.json())
        .then((d) => {
          if (d.user) router.replace("/");
        })
        .catch(() => {});
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim().toLowerCase(), password }),
      });
      const data = await res.json();
      if (!res.ok || !data.user) {
        setError(data.error || "Sign-in failed");
        showToast(data.error || "Sign-in failed", "error");
        return;
      }
      window.localStorage.setItem("vscms-user-email", data.user.email);
      showToast(`Signed in as ${data.user.fullName}`, "success");
      router.replace("/");
    } catch (err) {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const quickSignIn = async (role: Role) => {
    const p = PRESETS[role];
    setEmail(p.email);
    setPassword(p.password);
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: p.email, password: p.password }),
      });
      const data = await res.json();
      if (!res.ok || !data.user) {
        setError(data.error || "Sign-in failed");
        return;
      }
      window.localStorage.setItem("vscms-user-email", data.user.email);
      showToast(`Signed in as ${data.user.fullName}`, "success");
      router.replace("/");
    } catch (err) {
      setError("Network error.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative min-h-screen w-full flex items-center justify-center p-4 md:p-8 z-10">
      {/* Decorative corner stamps for the page */}
      <div className="pointer-events-none absolute top-4 left-4 font-mono-x text-[10px] tracking-[0.3em] uppercase text-ink/55">
        Form VSCMS-01 · Access to Academic ERP
      </div>
      <div className="pointer-events-none absolute top-4 right-4 hidden md:flex items-center gap-2">
        <span className="inline-block h-3 w-3 bg-brand live-dot border border-ink" />
        <span className="font-mono-x text-[10px] tracking-[0.3em] uppercase text-ink/70">
          Term II · 2025 · Live
        </span>
      </div>
      <div className="pointer-events-none absolute bottom-4 left-4 hidden md:block font-serif-i text-[13px] text-ink/55">
        Dr. Virendra Swarup College of Management Studies
      </div>
      <div className="pointer-events-none absolute bottom-4 right-4 font-mono-x text-[10px] tracking-[0.3em] uppercase text-ink/55 rotate-[-4deg] bg-paper border-2 border-ink px-2 py-0.5 hard-red-sm">
        Confidential
      </div>

      <div className="w-full max-w-5xl grid grid-cols-1 lg:grid-cols-[1fr_1.1fr] border-2 border-ink hard-red bg-paper">
        {/* Left: brand / seal / copy */}
        <div className="relative bg-ink text-paper p-7 md:p-9 overflow-hidden">
          {/* red danger stripe top */}
          <div className="absolute top-0 left-0 right-0 h-1.5 hazard" />
          <div className="flex items-start justify-between">
            <div className="bg-paper p-1.5 hard-red-sm inline-block">
              <Seal size={86} />
            </div>
            <span
              className="bg-brand text-white text-[9px] font-mono-x font-bold px-2 py-1 tracking-[0.25em] uppercase hard-ink-sm"
              style={{ transform: "rotate(-3deg)" }}
            >
              B-School
            </span>
          </div>

          <div className="mt-7">
            <div className="font-mono-x text-[10px] tracking-[0.3em] uppercase text-paper/55">
              Official · Secured Portal
            </div>
            <h1 className="font-display text-[52px] md:text-[66px] leading-[0.9] uppercase text-white mt-2">
              Sign the
              <br />
              <span className="text-brand">Register</span>
            </h1>
            <p className="font-serif-i text-paper/80 text-[14px] mt-3 max-w-[30ch]">
              Access the academic operations console — attendance, courses,
              case-studies, capstone consulting, fees and campus bulletins.
            </p>
          </div>

          {/* credential reference card */}
          <div className="mt-7 border-2 border-paper/25 p-4 bg-ink-soft">
            <div className="flex items-center justify-between mb-2">
              <span className="font-mono-x text-[9px] tracking-[0.28em] uppercase text-paper/60">
                Demo credentials
              </span>
              <span className="font-mono-x text-[9px] tracking-[0.2em] uppercase text-brand">
                Term II · 2025
              </span>
            </div>
            <ul className="space-y-2 text-[11px] font-mono-x">
              {(["admin", "faculty", "student"] as Role[]).map((r) => (
                <li key={r} className="flex items-center justify-between gap-3 border-b border-dashed border-paper/15 pb-1.5 last:border-none last:pb-0">
                  <span className="uppercase text-paper/80 font-bold tracking-wider w-20">{r}</span>
                  <span className="text-paper/70 flex-1 truncate">{PRESETS[r].email}</span>
                  <span className="text-brand font-bold tracking-wider bg-paper/10 px-1.5 py-0.5">
                    {PRESETS[r].password}
                  </span>
                </li>
              ))}
            </ul>
          </div>

          <div className="mt-6 text-[10px] font-mono-x text-paper/40 tracking-[0.2em] uppercase flex items-center gap-2">
            <span className="h-px w-8 bg-paper/40" />
            Single sign-on rollout: Trimester III
          </div>
        </div>

        {/* Right: form */}
        <div className="p-7 md:p-9 relative">
          <div className="flex items-center justify-between mb-6">
            <div>
              <div className="font-mono-x text-[10px] tracking-[0.3em] uppercase text-ink/55">
                Please authenticate
              </div>
              <h2 className="font-grotesk font-extrabold uppercase text-[26px] tracking-tight leading-none mt-1">
                ERP <span className="text-brand">Console</span>
              </h2>
            </div>
            <Link
              href="/"
              className="font-mono-x text-[10px] uppercase tracking-wider text-ink/60 hover:text-brand border-b border-dashed border-ink/40"
            >
              ← Back to home
            </Link>
          </div>

          {/* Quick rubber-stamp role buttons */}
          <div className="mb-5">
            <div className="font-mono-x text-[9px] tracking-[0.28em] uppercase text-ink/55 mb-2">
              1-click sign in
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              {(["admin", "faculty", "student"] as Role[]).map((r) => {
                const p = PRESETS[r];
                const Icon = p.icon;
                return (
                  <button
                    key={r}
                    type="button"
                    onClick={() => quickSignIn(r)}
                    disabled={loading}
                    style={{ transform: `rotate(${p.tilt})` }}
                    className="stamp group relative bg-paper text-ink border-2 border-ink hard-ink-sm hover:hard-red p-2.5 text-left disabled:opacity-60"
                  >
                    <div className="flex items-center gap-2">
                      <div className="w-7 h-7 bg-ink text-white flex items-center justify-center shrink-0">
                        <Icon className="w-3.5 h-3.5" />
                      </div>
                      <div className="min-w-0">
                        <div className="font-grotesk font-extrabold uppercase text-[11px] tracking-tight leading-tight truncate">
                          {p.stamp}
                        </div>
                        <div className="font-mono-x text-[8.5px] text-ink/55 truncate leading-tight">
                          {p.email.split("@")[0]}
                        </div>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex items-center gap-3 mb-4">
            <span className="h-px flex-1 bg-ink/20" />
            <span className="font-mono-x text-[9px] tracking-[0.3em] uppercase text-ink/50">
              or sign in manually
            </span>
            <span className="h-px flex-1 bg-ink/20" />
          </div>

          <form onSubmit={submit} className="space-y-4">
            <div>
              <label className="block font-mono-x text-[10px] uppercase tracking-[0.25em] text-ink/60 mb-1.5">
                Institutional email
              </label>
              <input
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="firstname.lastname@vscms.edu"
                className="w-full bg-white border-2 border-ink px-3 py-2.5 font-mono-x text-[13px] text-ink placeholder:text-ink/40 focus:outline-none focus:border-brand hard-ink-sm"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="font-mono-x text-[10px] uppercase tracking-[0.25em] text-ink/60">
                  Passphrase
                </label>
                <button
                  type="button"
                  onClick={() => setShowPw((v) => !v)}
                  className="font-mono-x text-[9px] uppercase tracking-[0.2em] text-ink/50 hover:text-brand"
                >
                  {showPw ? "hide" : "show"}
                </button>
              </div>
              <input
                type={showPw ? "text" : "password"}
                autoComplete="current-password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="admin / faculty / student"
                className="w-full bg-white border-2 border-ink px-3 py-2.5 font-mono-x text-[13px] text-ink placeholder:text-ink/40 focus:outline-none focus:border-brand hard-ink-sm"
              />
            </div>

            {error && (
              <div className="bg-brand text-white border-2 border-ink hard-ink-sm p-2.5 flex items-start gap-2 text-[11px] font-grotesk font-bold">
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            <div className="flex items-center justify-between pt-2">
              <label className="flex items-center gap-2 text-[11px] font-grotesk font-bold text-ink/80 select-none">
                <input type="checkbox" defaultChecked className="accent-brand w-3.5 h-3.5 border-2 border-ink" />
                Remember this browser
              </label>
              <button
                type="submit"
                disabled={loading}
                className="lift inline-flex items-center gap-2 bg-brand text-white border-2 border-ink px-5 py-2.5 font-grotesk font-extrabold uppercase tracking-wider text-[12px] hard-ink-sm hover:bg-brand-dark disabled:opacity-60"
              >
                <LogIn className="w-4 h-4" />
                {loading ? "Signing in…" : "Enter console"}
              </button>
            </div>
          </form>

          <div className="mt-6 pt-4 border-t-2 border-dashed border-ink/25 flex items-center justify-between">
            <span className="font-serif-i text-[11px] text-ink/60">
              Forgot your passphrase? Contact the IT office.
            </span>
            <span className="font-mono-x text-[9px] tracking-[0.25em] uppercase text-ink/50">
              v2.4 · Spring 2025
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

function LoginFallback() {
  return (
    <div className="min-h-screen w-full flex items-center justify-center p-8 z-10 bg-paper">
      <div className="border-2 border-ink hard-red bg-paper px-6 py-4 flex items-center gap-3">
        <span className="inline-block w-3 h-3 bg-brand live-dot" />
        <span className="font-mono-x text-xs tracking-[0.3em] uppercase">
          Loading sign-in…
        </span>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <ToastProvider>
      <Suspense fallback={<LoginFallback />}>
        <LoginPageInner />
      </Suspense>
    </ToastProvider>
  );
}
