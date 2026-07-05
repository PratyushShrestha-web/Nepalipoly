import { NextResponse } from "next/server";
import { performAction, publicRoomState } from "../../../../lib/store";

export async function POST(req) {
  const body = await req.json().catch(() => ({}));
  const { code, playerId, action, payload } = body;
  const result = await performAction(code, playerId, action, payload);
  if (result.error) return NextResponse.json({ error: result.error }, { status: 400 });
  return NextResponse.json({ state: publicRoomState(result.room, playerId) });
}
