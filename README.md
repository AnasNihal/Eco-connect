# Eco Connect

A Next.js chat workspace with persistent messages, live typing indicators and voice or video calls.

## How a conversation works

| User action | Implementation | Code |
| --- | --- | --- |
| Send a message | The API handles writes. Supabase Postgres changes notify connected clients. | [Messages API](app/api/messages/route.ts) |
| Start typing | Supabase Presence carries temporary activity separately from chat history. | [Realtime hook](hooks/use-chat-realtime.ts) |
| Join a call | A server route issues a LiveKit token for the session. | [LiveKit route](app/api/livekit/route.ts) |

The [database schema](supabase/schema.sql) includes row-level security policies. The client uses TypeScript, TanStack Query and Zustand.

## Setup

1. Install dependencies:

```bash
npm install --legacy-peer-deps
```

2. Create a Supabase project and run `supabase/schema.sql` in the Supabase SQL editor.

3. For a demo with non-sensitive files, create these public Supabase Storage buckets:

```text
server-images
message-files
avatars
```

4. Copy `.env.local.example` to `.env.local` and fill in Supabase and LiveKit values.

5. Start the app:

```bash
npm run dev
```

6. To regenerate database types, replace `YOUR_PROJECT_ID` in the package script with your Supabase project ID first:

```bash
npm run db:types
```

## Local checks

```bash
npm run typecheck
npm run lint
npm run build
```
