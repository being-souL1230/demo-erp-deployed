import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";

export const metadata: Metadata = {
  title: "VSCMS ERP — Dr. Virendra Swarup College of Management Studies",
  description:
    "Academic operations console for Dr. Virendra Swarup College of Management Studies (B-School). Attendance, courses, assignments, capstone projects, fees and campus notices.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body className="font-sans antialiased">{children}</body>
    </html>
  );
}
