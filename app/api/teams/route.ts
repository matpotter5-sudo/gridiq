import { NextResponse } from "next/server";

export async function GET() {
  const apiKey = process.env.SPORTSDATA_API_KEY;

  if (!apiKey) {
    return NextResponse.json(
      { error: "SPORTSDATA_API_KEY is not configured." },
      { status: 500 },
    );
  }

  try {
    const response = await fetch(
      `https://api.sportsdata.io/v3/nfl/scores/json/Teams?key=${apiKey}`,
      {
        next: { revalidate: 86400 },
      },
    );

    if (!response.ok) {
      throw new Error(`SportsData API responded with status ${response.status}`);
    }

    const teams = await response.json();
    return NextResponse.json(teams);
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to fetch NFL teams.";
    return NextResponse.json(
      { error: `Unable to fetch teams: ${message}` },
      { status: 500 },
    );
  }
}
