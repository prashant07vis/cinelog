import { NextRequest, NextResponse } from "next/server";
import { tmdb, TmdbError } from "@/lib/tmdb";

// Only these TMDB endpoints may be called from the browser.
const ALLOWED = ["search", "movie", "trending", "discover"];

export async function GET(
  req: NextRequest,
  ctx: { params: Promise<{ path: string[] }> }
) {
  const { path } = await ctx.params;
  if (!ALLOWED.includes(path[0])) {
    return NextResponse.json({ error: "Not allowed" }, { status: 403 });
  }
  const params: Record<string, string> = {};
  req.nextUrl.searchParams.forEach((v, k) => {
    if (k !== "api_key") params[k] = v;
  });
  try {
    const data = await tmdb("/" + path.join("/"), params, 300);
    return NextResponse.json(data);
  } catch (e) {
    const status = e instanceof TmdbError ? e.status : 500;
    return NextResponse.json({ error: e instanceof Error ? e.message : "Error" }, { status });
  }
}
