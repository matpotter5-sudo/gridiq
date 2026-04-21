import { NextResponse } from "next/server";
import { TOP_PLAYERS } from "@/lib/playerDatabase";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const player = TOP_PLAYERS[id];

  if (!player) {
    return NextResponse.json({ error: "Player not found" }, { status: 404 });
  }

  return NextResponse.json(player);
}
