import { NextRequest, NextResponse } from "next/server";
import { searchMovies } from "@/lib/tmdb";
import type { MovieSummary } from "@/types/tmdb";

interface Pick {
  title: string;
  year?: number | string;
  reason?: string;
}

const SYSTEM = `You are a film expert inside a movie app. Given a request, suggest up to 8 real films.
Reply with ONLY a JSON array, no markdown, no commentary. Each item: {"title": string, "year": number, "reason": string}.
"reason" is one short sentence explaining why it fits the request. Use the original release year.`;

export async function POST(req: NextRequest) {
  const key = process.env.ANTHROPIC_API_KEY;
  if (!key) {
    return NextResponse.json({ error: "ANTHROPIC_API_KEY is missing in .env.local" }, { status: 500 });
  }
  const body = (await req.json().catch(() => null)) as { prompt?: string } | null;
  const prompt = body?.prompt?.trim();
  if (!prompt || prompt.length > 500) {
    return NextResponse.json({ error: "Write a request of up to 500 characters." }, { status: 400 });
  }

  const res = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: {
      "content-type": "application/json",
      "x-api-key": key,
      "anthropic-version": "2023-06-01",
    },
    body: JSON.stringify({
      model: process.env.ANTHROPIC_MODEL || "claude-sonnet-5-5",
      max_tokens: 1000,
      system: SYSTEM,
      messages: [{ role: "user", content: prompt }],
    }),
  });
  if (!res.ok) {
    return NextResponse.json({ error: `AI request failed (${res.status})` }, { status: 502 });
  }

  const data = await res.json();
  const text: string = (data.content ?? [])
    .map((b: { type: string; text?: string }) => (b.type === "text" ? b.text : ""))
    .join("");
  const match = text.match(/\[[\s\S]*\]/);
  let picks: Pick[] = [];
  try {
    picks = match ? (JSON.parse(match[0]) as Pick[]) : [];
  } catch {
    picks = [];
  }

  const results = await Promise.all(
    picks.slice(0, 8).map(async (p) => {
      try {
        const found = await searchMovies(p.title);
        const exact =
          found.results.find((m) => p.year && m.release_date?.startsWith(String(p.year))) ||
          found.results[0];
        return exact ? { movie: exact as MovieSummary, reason: p.reason ?? "" } : null;
      } catch {
        return null;
      }
    })
  );

  return NextResponse.json({ results: results.filter(Boolean) });
}
