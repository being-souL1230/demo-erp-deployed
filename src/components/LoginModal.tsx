"use client";

import React, { useState } from "react";
import { X, LogIn, ShieldCheck, BookOpen, GraduationCap } from "lucide-react";
import { UserProfile } from "@/types/erp";
import { useToast } from "./Toast";
import Seal from "./Seal";

interface LoginModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectUser: (user: UserProfile) => void;
}

const ACCOUNTS = [
  {
    role: "admin" as const,
    email: "director@vscms.edu",
    name: "Dr. Aradhana Verma",
    title: "Director · Admin Office",
    icon: ShieldCheck,
  },
  {
    role: "faculty" as const,
    email: "e.rostova@vscms.edu",
    name: "Prof. Elena Rostova",
    title: "Professor · Marketing Mgmt.",
    icon: BookOpen,
  },
  {
    role: "student" as const,
    email: "aarav.r@vscms.edu",
    name: "Aarav Rivera",
    title: "MBA Scholar · Business Analytics",
    icon: GraduationCap,
  },
];

export default function LoginModal({ isOpen, onClose, onSelectUser }: LoginModalProps) {
  const { showToast } = useToast();
  const [emailInput, setEmailInput] = useState("");
  const [loading, setLoading] = useState(false);

  if (!isOpen) return null;

  const handleLogin = async (email: string) => {
    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();
      if (data.user) {
        onSelectUser(data.user);
        showToast(`Signed in as ${data.user.fullName}`, "success");
        onClose();
      } else {
        showToast("No account matched", "error");
      }
    } catch {
      showToast("Authentication error", "error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-ink/85 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-paper border-2 border-ink hard-ink w-full max-w-md relative">
        {/* Header bar */}
        <div className="bg-ink text-white px-5 py-3 flex items-center justify-between border-b-2 border-ink">
          <span className="font-mono-x text-[10px] tracking-[0.3em] uppercase text-paper/70">
            VSCMS · Secure Sign-in
          </span>
          <button onClick={onClose} className="text-paper/70 hover:text-white p-1" aria-label="Close">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5">
          {/* Seal + name */}
          <div className="flex items-center gap-4 pb-4 border-b-2 border-ink/15">
            <div className="bg-white p-1 border-2 border-ink hard-red-sm shrink-0">
              <Seal size={68} />
            </div>
            <div>
              <div className="font-display text-[26px] leading-none text-brand">VSCMS</div>
              <div className="font-grotesk font-extrabold uppercase text-[10px] tracking-[0.1em] text-ink mt-1 leading-tight">
                Dr. Virendra Swarup
                <br />
                College of Mgmt. Studies
              </div>
              <div className="font-serif-i text-ink/60 text-[11px] mt-1">Sign in to the ERP console</div>
            </div>
          </div>

          {/* Demo personas as stamps */}
          <div className="mt-4">
            <div className="font-mono-x text-[9px] tracking-[0.3em] uppercase text-ink/50 mb-2">
              1-Click Demo Profiles
            </div>
            <div className="space-y-2">
              {ACCOUNTS.map((a, i) => {
                const Icon = a.icon;
                return (
                  <button
                    key={a.email}
                    onClick={() => handleLogin(a.email)}
                    style={{ transform: `rotate(${i % 2 === 0 ? -0.6 : 0.6}deg)` }}
                    className="stamp w-full text-left bg-white border-2 border-ink hard-ink-sm hover:hard-red p-3 flex items-center justify-between gap-3"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-9 h-9 bg-ink text-white flex items-center justify-center shrink-0">
                        <Icon className="w-4 h-4" />
                      </div>
                      <div className="min-w-0">
                        <div className="font-grotesk font-extrabold uppercase text-[12px] tracking-tight truncate text-ink">
                          {a.name}
                        </div>
                        <div className="font-mono-x text-[10px] text-ink/55 truncate">{a.title}</div>
                      </div>
                    </div>
                    <span className="flex items-center gap-1 text-brand shrink-0">
                      <LogIn className="w-4 h-4" />
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Manual */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (emailInput.trim()) handleLogin(emailInput.trim());
            }}
            className="mt-4 pt-4 border-t-2 border-ink/15 space-y-2"
          >
            <div className="font-mono-x text-[9px] tracking-[0.3em] uppercase text-ink/50">
              Institutional Email
            </div>
            <div className="flex gap-2">
              <input
                type="email"
                placeholder="you@vscms.edu"
                value={emailInput}
                onChange={(e) => setEmailInput(e.target.value)}
                className="flex-1 bg-white border-2 border-ink px-3 py-2 text-[12px] font-mono-x text-ink placeholder:text-ink/40 focus:outline-none focus:border-brand"
              />
              <button
                type="submit"
                disabled={loading}
                className="bg-brand text-white border-2 border-ink px-4 py-2 font-grotesk font-extrabold uppercase text-[11px] tracking-wider hard-ink-sm hover:bg-brand-dark disabled:opacity-60"
              >
                {loading ? "…" : "Enter"}
              </button>
            </div>
            <p className="font-serif-i text-[10.5px] text-ink/55">
              Demo build — any seeded @vscms.edu address works.
            </p>
          </form>
        </div>
      </div>
    </div>
  );
}
