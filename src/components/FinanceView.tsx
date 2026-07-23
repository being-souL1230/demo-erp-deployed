"use client";

import React, { useState, useEffect } from "react";
import {
  CreditCard,
  CheckCircle2,
  AlertTriangle,
  Clock,
  Download,
  Printer,
  DollarSign,
} from "lucide-react";
import { FeeRecord, UserProfile } from "@/types/erp";
import { useToast } from "./Toast";

interface FinanceViewProps {
  currentUser: UserProfile;
}

export default function FinanceView({ currentUser }: FinanceViewProps) {
  const { showToast } = useToast();
  const [feeRecords, setFeeRecords] = useState<FeeRecord[]>([]);
  const [summary, setSummary] = useState<any>(null);
  const [selectedReceipt, setSelectedReceipt] = useState<FeeRecord | null>(null);

  const fetchFinance = async () => {
    try {
      const res = await fetch("/api/finance");
      const data = await res.json();
      if (data.records) {
        setFeeRecords(data.records);
        setSummary(data.summary);
      }
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchFinance();
  }, []);

  const handlePay = async (studentId: number) => {
    try {
      const res = await fetch("/api/finance", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ studentId }),
      });
      if (res.ok) {
        showToast("Tuition payment processed! Digital receipt generated.", "success");
        fetchFinance();
      }
    } catch (err) {
      showToast("Payment failed", "error");
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-slate-900/90 border border-slate-800 p-5 rounded-2xl">
        <div>
          <div className="flex items-center gap-2">
            <CreditCard className="w-5 h-5 text-indigo-400" />
            <h1 className="text-xl font-bold text-white tracking-tight">
              Fee & Tuition Finance Ledger
            </h1>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Automated student billing, semester tuition receipts, and defaulter tracking.
          </p>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-4 rounded-xl bg-slate-900/90 border border-slate-800 flex items-center justify-between">
          <div>
            <span className="text-[10px] font-bold uppercase text-slate-400">Total Billed</span>
            <div className="text-xl font-black text-white">
              ${summary?.totalDue ? Number(summary.totalDue).toLocaleString() : "47,600"}
            </div>
          </div>
          <div className="w-8 h-8 rounded-lg bg-indigo-500/10 text-indigo-400 flex items-center justify-center font-bold">
            $
          </div>
        </div>

        <div className="p-4 rounded-xl bg-slate-900/90 border border-slate-800 flex items-center justify-between">
          <div>
            <span className="text-[10px] font-bold uppercase text-emerald-400">Collected</span>
            <div className="text-xl font-black text-emerald-400">
              ${summary?.totalPaid ? Number(summary.totalPaid).toLocaleString() : "40,800"}
            </div>
          </div>
          <CheckCircle2 className="w-6 h-6 text-emerald-400/80" />
        </div>

        <div className="p-4 rounded-xl bg-slate-900/90 border border-slate-800 flex items-center justify-between">
          <div>
            <span className="text-[10px] font-bold uppercase text-rose-400">Outstanding</span>
            <div className="text-xl font-black text-rose-400">
              ${summary?.outstanding ? Number(summary.outstanding).toLocaleString() : "6,800"}
            </div>
          </div>
          <AlertTriangle className="w-6 h-6 text-rose-400/80" />
        </div>
      </div>

      {/* Table */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-2xl overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-950/80 text-slate-400 font-bold uppercase tracking-wider text-[10px] border-b border-slate-800">
              <tr>
                <th className="py-3 px-4">Student & Roll No</th>
                <th className="py-3 px-4">Amount Due</th>
                <th className="py-3 px-4">Amount Paid</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {feeRecords.map((f) => (
                <tr key={f.id} className="hover:bg-slate-800/40 transition-colors">
                  <td className="py-3 px-4">
                    <div className="font-bold text-white">{f.studentName}</div>
                    <div className="text-[11px] text-slate-400 font-mono">{f.rollNumber}</div>
                  </td>

                  <td className="py-3 px-4 font-mono text-slate-200">${f.amountDue}</td>
                  <td className="py-3 px-4 font-mono text-emerald-400">${f.amountPaid}</td>

                  <td className="py-3 px-4">
                    <span
                      className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded ${
                        f.status === "paid"
                          ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/30"
                          : f.status === "partial"
                          ? "bg-amber-500/20 text-amber-300 border border-amber-500/30"
                          : "bg-rose-500/20 text-rose-300 border border-rose-500/30"
                      }`}
                    >
                      {f.status}
                    </span>
                  </td>

                  <td className="py-3 px-4 text-right">
                    <div className="flex items-center justify-end gap-2">
                      {f.status !== "paid" ? (
                        <button
                          onClick={() => handlePay(f.studentId)}
                          className="px-3 py-1 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold"
                        >
                          Record Payment
                        </button>
                      ) : (
                        <button
                          onClick={() => setSelectedReceipt(f)}
                          className="px-3 py-1 rounded-xl bg-slate-800 hover:bg-slate-700 text-indigo-300 text-xs font-semibold"
                        >
                          Receipt
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Digital Receipt Modal */}
      {selectedReceipt && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-md p-6 shadow-2xl">
            <div className="border-b border-slate-800 pb-4 text-center">
              <span className="text-xs font-bold uppercase tracking-wider text-indigo-400">
                VSCMS
              </span>
              <h2 className="text-lg font-bold text-white mt-1">Official Tuition Receipt</h2>
            </div>

            <div className="space-y-3 py-4 text-xs">
              <div className="flex justify-between text-slate-300">
                <span className="text-slate-400">Student:</span>
                <span className="font-bold text-white">{selectedReceipt.studentName}</span>
              </div>
              <div className="flex justify-between text-slate-300">
                <span className="text-slate-400">Roll Number:</span>
                <span className="font-mono text-white">{selectedReceipt.rollNumber}</span>
              </div>
              <div className="flex justify-between text-slate-300">
                <span className="text-slate-400">Amount Paid:</span>
                <span className="font-bold text-emerald-400">${selectedReceipt.amountPaid}</span>
              </div>
              <div className="flex justify-between text-slate-300">
                <span className="text-slate-400">Status:</span>
                <span className="text-emerald-400 font-bold uppercase">PAID IN FULL</span>
              </div>
            </div>

            <div className="flex justify-end pt-2">
              <button
                onClick={() => setSelectedReceipt(null)}
                className="px-4 py-2 rounded-xl bg-slate-800 text-white text-xs font-bold"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
