import { NextResponse } from "next/server";
import { getRoom, publicRoomState } from "../../../../lib/store";

export async function GET(req) {
  const { searchParams } = new URL(req.url);
  const code = searchParams.get("code");
  const playerId = searchParams.get("playerId");
  const room = await getRoom(code);
  if (!room) return NextResponse.json({ error: "Room not found." }, { status: 404 });
  return NextResponse.json({ state: publicRoomState(room, playerId) });
}
