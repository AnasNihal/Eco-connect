# Eco Connect

Eco Connect is a Next.js 15 App Router chat workspace using the free-tier stack from the migration plan: Supabase Auth, Supabase PostgreSQL, Supabase Realtime, Supabase Storage, LiveKit Cloud, TanStack Query v5, Zustand 5, Zod, shadcn/ui, Tailwind CSS, and Vercel.

## Setup

1. Install dependencies:

```bash
npm install --legacy-peer-deps
```

2. Create a Supabase project and run `supabase/schema.sql` in the Supabase SQL editor.

3. Create public Supabase Storage buckets:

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

6. Generate real Supabase types after setting the project id:

```bash
npm run db:types
```

## Notes

- Supabase Row Level Security policies live in `supabase/schema.sql`.
- Socket.io, Clerk, UploadThing, Prisma runtime usage, axios, uuid, and react-dropzone have been removed.
- Realtime chat uses Supabase Postgres changes, typing indicators use Supabase Presence, and voice/video uses LiveKit tokens from `app/api/livekit/route.ts`.
