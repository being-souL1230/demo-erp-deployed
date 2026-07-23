import { NextResponse } from "next/server";
import { db } from "@/db";
import { feeRecords } from "@/db/schema";
import { eq, desc } from "drizzle-orm";
import { ensureSeedData } from "@/lib/seed-data";

export async function GET() {
  await ensureSeedData();
  try {
    const records = await db.select().from(feeRecords).orderBy(desc(feeRecords.id));
    const totalDue = records.reduce((acc, r) => acc + Number(r.amountDue || 0), 0);
    const totalPaid = records.reduce((acc, r) => acc + Number(r.amountPaid || 0), 0);
    const outstanding = totalDue - totalPaid;

    return NextResponse.json({
      records,
      summary: {
        totalDue,
        totalPaid,
        outstanding,
        paidCount: records.filter((r) => r.status === "paid").length,
        partialCount: records.filter((r) => r.status === "partial").length,
        overdueCount: records.filter((r) => r.status === "overdue").length,
      },
    });
  } catch (error) {
    return NextResponse.json({ error: String(error) }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { studentId, amountPaid } = body;

    const existing = await db.select().from(feeRecords).where(eq(feeRecords.studentId, Number(studentId)));
    if (existing.length === 0) {
      return NextResponse.json({ error: "Record not found" }, { status: 404 });
    }

    const rec = existing[0];
    const newPaid = Number(rec.amountDue); // Pay in full
    const [updated] = await db
      .update(feeRecords)
      .set({
        amountPaid: String(newPaid),
        status: "paid",
        lastPaymentDate: new Date().toISOString().slice(0, 10),
      })
      .where(eq(feeRecords.id, rec.id))
      .returning();

    return NextResponse.json({ success: true, record: updated });
  } catch (error) {
    return NextResponse.json({ error: String(error) }, { status: 500 });
  }
}
