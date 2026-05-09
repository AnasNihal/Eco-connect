import type { MessageWithMember } from "@/types/server";
import { DEMO_CHANNEL_ID, DEMO_MEMBER_ID } from "@/lib/demo";

const store = globalThis as typeof globalThis & {
  __ecoConnectDemoMessages?: MessageWithMember[];
};

export function getDemoMessages() {
  if (!store.__ecoConnectDemoMessages) {
    store.__ecoConnectDemoMessages = [
      {
        id: "demo-message-1",
        content: "This is the no-auth preview. Supabase can be wired back in after you check the UI.",
        file_url: null,
        member_id: DEMO_MEMBER_ID,
        channel_id: DEMO_CHANNEL_ID,
        deleted: false,
        reactions: { "✅": ["demo-profile"] },
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
        member: {
          id: DEMO_MEMBER_ID,
          role: "ADMIN",
          profile: {
            id: "demo-profile",
            name: "Demo User",
            image_url: null,
            email: "demo@eco-connect.local",
          },
        },
      },
    ];
  }

  return store.__ecoConnectDemoMessages;
}

export function addDemoMessage(content: string, fileUrl?: string | null) {
  const message: MessageWithMember = {
    id: crypto.randomUUID(),
    content,
    file_url: fileUrl ?? null,
    member_id: DEMO_MEMBER_ID,
    channel_id: DEMO_CHANNEL_ID,
    deleted: false,
    reactions: {},
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
    member: {
      id: DEMO_MEMBER_ID,
      role: "ADMIN",
      profile: {
        id: "demo-profile",
        name: "Demo User",
        image_url: null,
        email: "demo@eco-connect.local",
      },
    },
  };

  getDemoMessages().push(message);
  return message;
}

export function deleteDemoMessage(messageId: string) {
  const message = getDemoMessages().find((item) => item.id === messageId);
  if (message) {
    message.content = "This message has been deleted.";
    message.file_url = null;
    message.deleted = true;
  }
  return message ?? { id: messageId, deleted: true };
}

export function reactToDemoMessage(messageId: string, emoji: string) {
  const message = getDemoMessages().find((item) => item.id === messageId);
  if (!message) return { id: messageId, reactions: { [emoji]: ["demo-profile"] } };

  const reactions =
    message.reactions && typeof message.reactions === "object" && !Array.isArray(message.reactions)
      ? (message.reactions as Record<string, string[]>)
      : {};
  const users = new Set(reactions[emoji] ?? []);
  if (users.has("demo-profile")) users.delete("demo-profile");
  else users.add("demo-profile");
  reactions[emoji] = [...users];
  message.reactions = reactions;
  return { id: messageId, reactions };
}
