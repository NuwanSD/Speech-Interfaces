import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getOrCreateDefaultUser } from "@/lib/user";

export const dynamic = "force-dynamic";


// GET past journal entries
export async function GET() {
  try {
    const user = await getOrCreateDefaultUser();

    const entries = await prisma.journalEntry.findMany({
      where: { userId: user.id },
      orderBy: { date: "desc" },
    });

    return NextResponse.json(entries);
  } catch (error: any) {
    console.error("GET Journal Error:", error);
    return NextResponse.json({ error: error.message || "Failed to retrieve journal entries" }, { status: 500 });
  }
}

// POST new journal entry
export async function POST(req: Request) {
  try {
    const user = await getOrCreateDefaultUser();
    const { content } = await req.json();

    if (!content || !content.trim()) {
      return NextResponse.json({ error: "Journal content cannot be empty" }, { status: 400 });
    }

    const newEntry = await prisma.journalEntry.create({
      data: {
        userId: user.id,
        content: content.trim(),
      },
    });

    return NextResponse.json(newEntry);
  } catch (error: any) {
    console.error("POST Journal Error:", error);
    return NextResponse.json({ error: error.message || "Failed to save journal entry" }, { status: 500 });
  }
}
