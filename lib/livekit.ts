import { AccessToken } from "livekit-server-sdk";

export async function createLivekitToken(room: string, identity: string) {
  const token = new AccessToken(process.env.LIVEKIT_API_KEY!, process.env.LIVEKIT_API_SECRET!, {
    identity,
    ttl: "1h",
  });

  token.addGrant({ roomJoin: true, room, canPublish: true, canSubscribe: true });
  return token.toJwt();
}
