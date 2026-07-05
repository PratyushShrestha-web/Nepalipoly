import { NextResponse } from "next/server";
import { createRoom, publicRoomState } from "../../../../lib/store";

export async function POST(req) {
  const body = await req.json().catch(() => ({}));
  const { room, playerId } = await createRoom(body.name);
  return NextResponse.json({ code: room.code, playerId, state: publicRoomState(room, playerId) });
}
