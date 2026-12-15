import { NextRequest, NextResponse } from "next/server";

interface RoomState {
  code: string;
  topicId: string;
  activeIndex: number;
  hostRole: "A" | "B";
  players: { A?: string; B?: string };
  updatedAt: number;
}

// In-memory store (persists across requests in the same server instance)
const rooms = new Map<string, RoomState>();

function cleanupOldRooms() {
  const now = Date.now();
  for (const [code, room] of rooms.entries()) {
    if (now - room.updatedAt > 1000 * 60 * 60 * 4) {
      rooms.delete(code);
    }
  }
}

function generateRoomCode(): string {
  const num = Math.floor(1000 + Math.random() * 9000);
  return `SD-${num}`;
}

export async function GET(req: NextRequest) {
  cleanupOldRooms();
  const code = req.nextUrl.searchParams.get("code")?.trim().toUpperCase();
  if (!code) {
    return NextResponse.json({ error: "Missing room code" }, { status: 400 });
  }
  const room = rooms.get(code);
  if (!room) {
    return NextResponse.json({ error: "Room not found" }, { status: 404 });
  }
  return NextResponse.json({ room });
}

export async function POST(req: NextRequest) {
  cleanupOldRooms();
  try {
    const body = await req.json();
    const action = body.action as "create" | "join" | "update";

    if (action === "create") {
      let code = generateRoomCode();
      while (rooms.has(code)) code = generateRoomCode();
      const role: "A" | "B" = body.role === "B" ? "B" : "A";
      const playerName = String(body.playerName || "اللاعب 1").slice(0, 20);
      const room: RoomState = {
        code,
        topicId: String(body.topicId || "cafe"),
        activeIndex: 0,
        hostRole: role,
        players: { [role]: playerName },
        updatedAt: Date.now(),
      };
      rooms.set(code, room);
      return NextResponse.json({ room });
    }

    const code = String(body.code || "").trim().toUpperCase();
    const room = rooms.get(code);
    if (!room) {
      return NextResponse.json({ error: "الغرفة غير موجودة أو انتهت صلاحيتها" }, { status: 404 });
    }

    if (action === "join") {
      const preferredRole: "A" | "B" =
        body.role === "A" || body.role === "B"
          ? body.role
          : room.players.A
          ? "B"
          : "A";
      const playerName = String(body.playerName || "اللاعب 2").slice(0, 20);
      room.players[preferredRole] = playerName;
      room.updatedAt = Date.now();
      return NextResponse.json({ room, assignedRole: preferredRole });
    }

    if (action === "update") {
      if (typeof body.topicId === "string") room.topicId = body.topicId;
      if (typeof body.activeIndex === "number") room.activeIndex = body.activeIndex;
      room.updatedAt = Date.now();
      return NextResponse.json({ room });
    }

    return NextResponse.json({ error: "Invalid action" }, { status: 400 });
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }
}
