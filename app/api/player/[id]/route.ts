import { NextResponse } from "next/server";

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function GET(_request: Request, context: RouteContext) {
  const apiKey = process.env.SPORTSDATA_API_KEY;

  if (!apiKey) {
    return NextResponse.json(
      { error: "SPORTSDATA_API_KEY is not configured." },
      { status: 500 },
    );
  }

  try {
    const { id } = await context.params;
    const response = await fetch(
      `https://api.sportsdata.io/v3/nfl/scores/json/Player/${id}?key=${apiKey}`,
      { next: { revalidate: 86400 } },
    );

    if (!response.ok) {
      throw new Error(`SportsData API responded with status ${response.status}`);
    }

    const player = await response.json();
    return NextResponse.json(player);
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to fetch player data.";
    return NextResponse.json(
      { error: `Unable to fetch player profile: ${message}` },
      { status: 500 },
    );
  }
}
