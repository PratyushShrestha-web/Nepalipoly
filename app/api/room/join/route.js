import { NextResponse } from "next/server";
import { joinRoom, publicRoomState } from "../../../../lib/store";

export async function POST(req) {
  const body = await req.json().catch(() => ({}));
  const result = await joinRoom(body.code, body.name);
  if (result.error) return NextResponse.json({ error: result.error }, { status: 400 });
  return NextResponse.json({
    code: result.room.code,
    playerId: result.playerId,
    state: publicRoomState(result.room, result.playerId),
  });
}
