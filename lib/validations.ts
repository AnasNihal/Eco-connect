import { z } from "zod";

export const createServerSchema = z.object({
  name: z.string().min(1, "Server name required").max(100),
  imageUrl: z.string().url("Must be a valid URL").optional().or(z.literal("")),
});

export const editServerSchema = z.object({
  name: z.string().min(1).max(100),
  imageUrl: z.string().url().optional().or(z.literal("")),
});

export const createChannelSchema = z.object({
  name: z
    .string()
    .min(1, "Channel name required")
    .max(100)
    .refine((value) => value.toLowerCase() !== "general", "Name cannot be 'general'"),
  type: z.enum(["TEXT", "AUDIO", "VIDEO"]),
  serverId: z.string().uuid().optional(),
});

export const sendMessageSchema = z.object({
  content: z.string().min(1).max(2000),
  fileUrl: z.string().url().optional().or(z.literal("")),
  channelId: z.string().uuid(),
  memberId: z.string().uuid(),
});

export const editMessageSchema = z.object({
  content: z.string().min(1).max(2000),
});

export const messageReactionSchema = z.object({
  emoji: z.string().min(1).max(32),
});

export const memberRoleSchema = z.object({
  role: z.enum(["ADMIN", "MODERATOR", "GUEST"]),
});

export const profileStatusSchema = z.object({
  status: z.enum(["online", "away", "dnd", "invisible"]),
});

export type CreateServerInput = z.infer<typeof createServerSchema>;
export type CreateChannelInput = z.infer<typeof createChannelSchema>;
export type SendMessageInput = z.infer<typeof sendMessageSchema>;
