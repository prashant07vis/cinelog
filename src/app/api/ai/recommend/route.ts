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
  const key = process.env.GROQ_API_KEY;
  if (!key) {
    return NextResponse.json({ error: "GROQ_API_KEY is missing in .env.local" }, { status: 500 });
  }
  const body = (await req.json().catch(() => null)) as { prompt?: string } | null;
  const prompt = body?.prompt?.trim();
  if (!prompt || prompt.length > 500) {
    return NextResponse.json({ error: "Write a request of up to 500 characters." }, { status: 400 });
  }

  const res = await fetch("https://api.groq.com/openai/v1/chat/completions", {
    method: "POST",
    headers: { "content-type": "application/json", authorization: `Bearer ${key}` },
    body: JSON.stringify({
      model: process.env.GROQ_MODEL || "openai/gpt-oss-120b",
      max_completion_tokens: 2000,
      reasoning_effort: "low",
      messages: [
        { role: "system", content: SYSTEM },
        { role: "user", content: prompt },
      ],
    }),
  });
  if (!res.ok) {
    return NextResponse.json({ error: res.status === 429 ? "AI is busy, try again in a minute." : `AI request failed (${res.status})` }, { status: 502 });
  }

  const data = await res.json();
  const text: string = data.choices?.[0]?.message?.content ?? "";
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