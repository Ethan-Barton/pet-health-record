import { NextResponse } from "next/server";
import { timingSafeEqual } from "node:crypto";
import { runReminderJob } from "@/lib/reminder-job";

/** Called daily by Vercel Cron (see vercel.json), which sends the CRON_SECRET bearer token. */
export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET;
  const header = request.headers.get("authorization") ?? "";
  const expected = `Bearer ${secret}`;
  const authorized =
    !!secret &&
    header.length === expected.length &&
    timingSafeEqual(Buffer.from(header), Buffer.from(expected));
  if (!authorized) return new NextResponse("Unauthorized", { status: 401 });

  const result = await runReminderJob();
  console.info("Reminder job", result);
  return NextResponse.json(result);
}
