create extension if not exists "pgcrypto";

create table public.profiles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references auth.users(id) on delete cascade,
  name text not null,
  image_url text,
  email text not null unique,
  status text default 'online' check (status in ('online', 'away', 'dnd', 'invisible')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.servers (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  image_url text,
  invite_code text not null unique default encode(gen_random_bytes(6), 'hex'),
  profile_id uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create type member_role as enum ('ADMIN', 'MODERATOR', 'GUEST');

create table public.members (
  id uuid primary key default gen_random_uuid(),
  role member_role not null default 'GUEST',
  profile_id uuid not null references public.profiles(id) on delete cascade,
  server_id uuid not null references public.servers(id) on delete cascade,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique(profile_id, server_id)
);

create type channel_type as enum ('TEXT', 'AUDIO', 'VIDEO');

create table public.channels (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  type channel_type not null default 'TEXT',
  profile_id uuid not null references public.profiles(id) on delete cascade,
  server_id uuid not null references public.servers(id) on delete cascade,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.messages (
  id uuid primary key default gen_random_uuid(),
  content text not null,
  file_url text,
  member_id uuid not null references public.members(id) on delete cascade,
  channel_id uuid not null references public.channels(id) on delete cascade,
  deleted boolean not null default false,
  reactions jsonb default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.conversations (
  id uuid primary key default gen_random_uuid(),
  member_one_id uuid not null references public.members(id) on delete cascade,
  member_two_id uuid not null references public.members(id) on delete cascade,
  created_at timestamptz not null default now(),
  unique(member_one_id, member_two_id)
);

create table public.direct_messages (
  id uuid primary key default gen_random_uuid(),
  content text not null,
  file_url text,
  member_id uuid not null references public.members(id) on delete cascade,
  conversation_id uuid not null references public.conversations(id) on delete cascade,
  deleted boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.channel_reads (
  member_id uuid references public.members(id) on delete cascade,
  channel_id uuid references public.channels(id) on delete cascade,
  last_read_at timestamptz not null default now(),
  primary key (member_id, channel_id)
);

create index on public.members(profile_id);
create index on public.members(server_id);
create index on public.channels(server_id);
create index on public.messages(channel_id);
create index on public.messages(created_at desc);
create index on public.messages using gin(to_tsvector('english', content));
create index on public.direct_messages(conversation_id);
create index on public.direct_messages(created_at desc);

alter publication supabase_realtime add table public.messages;
alter publication supabase_realtime add table public.direct_messages;
alter publication supabase_realtime add table public.members;

alter table public.profiles enable row level security;
create policy "profiles_select" on public.profiles for select using (true);
create policy "profiles_insert" on public.profiles for insert with check (auth.uid() = user_id);
create policy "profiles_update" on public.profiles for update using (auth.uid() = user_id);

alter table public.servers enable row level security;
create policy "servers_select" on public.servers for select
  using (id in (select server_id from public.members where profile_id in (
    select id from public.profiles where user_id = auth.uid()
  )));
create policy "servers_insert" on public.servers for insert with check (
  profile_id in (select id from public.profiles where user_id = auth.uid())
);
create policy "servers_update" on public.servers for update using (
  profile_id in (select id from public.profiles where user_id = auth.uid())
);
create policy "servers_delete" on public.servers for delete using (
  profile_id in (select id from public.profiles where user_id = auth.uid())
);

alter table public.members enable row level security;
create policy "members_select" on public.members for select using (
  server_id in (select server_id from public.members where profile_id in (
    select id from public.profiles where user_id = auth.uid()
  ))
);

alter table public.channels enable row level security;
create policy "channels_select" on public.channels for select using (
  server_id in (select server_id from public.members where profile_id in (
    select id from public.profiles where user_id = auth.uid()
  ))
);

alter table public.messages enable row level security;
create policy "messages_select" on public.messages for select using (
  channel_id in (select id from public.channels where server_id in (
    select server_id from public.members where profile_id in (
      select id from public.profiles where user_id = auth.uid()
    )
  ))
);

create policy "authenticated upload server-images"
on storage.objects for insert
to authenticated
with check (bucket_id = 'server-images');

create policy "authenticated upload message-files"
on storage.objects for insert
to authenticated
with check (bucket_id = 'message-files');

create policy "public read all buckets"
on storage.objects for select
to public
using (true);
