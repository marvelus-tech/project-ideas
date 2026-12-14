const DAILY_API = "https://api.daily.co/v1";

function dailyApiKey(): string {
  const key = process.env.DAILY_API_KEY;
  if (!key) throw new Error("DAILY_API_KEY is not configured");
  return key;
}

/** Stable private room name per connection (Daily allows UUID-like names). */
export function dailyRoomNameForConnection(connectionId: string): string {
  return `famfm-${connectionId}`.toLowerCase();
}

export async function ensureDailyRoom(roomName: string): Promise<string> {
  const apiKey = dailyApiKey();
  const headers = {
    Authorization: `Bearer ${apiKey}`,
    "Content-Type": "application/json",
  };

  const existing = await fetch(`${DAILY_API}/rooms/${encodeURIComponent(roomName)}`, {
    headers: { Authorization: `Bearer ${apiKey}` },
  });

  if (existing.ok) {
    const room = (await existing.json()) as { url: string };
    return room.url;
  }

  const exp = Math.floor(Date.now() / 1000) + 60 * 60 * 24 * 14;

  const create = await fetch(`${DAILY_API}/rooms`, {
    method: "POST",
    headers,
    body: JSON.stringify({
      name: roomName,
      privacy: "private",
      properties: {
        max_participants: 2,
        enable_chat: false,
        enable_screenshare: false,
        start_video_off: false,
        start_audio_off: false,
        exp,
      },
    }),
  });

  if (!create.ok) {
    const err = await create.text();
    throw new Error(`Daily room create failed: ${err}`);
  }

  const room = (await create.json()) as { url: string };
  return room.url;
}

export async function createDailyMeetingToken(options: {
  roomName: string;
  userName: string;
  userId: string;
}): Promise<string> {
  const apiKey = dailyApiKey();
  const exp = Math.floor(Date.now() / 1000) + 60 * 60 * 4;

  const res = await fetch(`${DAILY_API}/meeting-tokens`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      properties: {
        room_name: options.roomName,
        user_name: options.userName.slice(0, 80),
        user_id: options.userId,
        exp,
        enable_screenshare: false,
      },
    }),
  });

  if (!res.ok) {
    const err = await res.text();
    throw new Error(`Daily token failed: ${err}`);
  }

  const data = (await res.json()) as { token: string };
  return data.token;
}