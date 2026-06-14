import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getOrCreateDefaultUser } from "@/lib/user";

export const dynamic = "force-dynamic";


// GET last 7 mood logs
export async function GET() {
  try {
    const user = await getOrCreateDefaultUser();
    
    // Fetch 7 most recent mood logs, ordered by date ascending
    const moodLogs = await prisma.moodLog.findMany({
      where: { userId: user.id },
      orderBy: { date: "desc" },
      take: 7,
    });

    // Reverse them to get chronological order (oldest to newest)
    return NextResponse.json(moodLogs.reverse());
  } catch (error: any) {
    console.error("GET Moods Error:", error);
    return NextResponse.json({ error: error.message || "Failed to retrieve mood logs" }, { status: 500 });
  }
}

// POST a new mood log
export async function POST(req: Request) {
  try {
    const user = await getOrCreateDefaultUser();
    const { moodScore, moodLabel, emoji } = await req.json();

    if (!moodScore || !moodLabel || !emoji) {
      return NextResponse.json({ error: "Missing required mood parameters" }, { status: 400 });
    }

    const newLog = await prisma.moodLog.create({
      data: {
        userId: user.id,
        moodScore: Number(moodScore),
        moodLabel,
        emoji,
      },
    });

    return NextResponse.json(newLog);
  } catch (error: any) {
    console.error("POST Moods Error:", error);
    return NextResponse.json({ error: error.message || "Failed to create mood log" }, { status: 500 });
  }
}
