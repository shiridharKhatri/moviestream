import type { NextRequest } from "next/server";
import { moods, type Mood } from "@/lib/moods";
import { handFor } from "@/lib/picks";

export async function GET(request: NextRequest) {
  const mood = request.nextUrl.searchParams.get("mood") ?? "";
  if (!Object.hasOwn(moods, mood)) return Response.json({ error: "Unknown mood" }, { status: 400 });
  return Response.json(await handFor(mood as Mood));
}
