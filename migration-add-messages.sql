-- Migration to add messages/chat functionality
-- Run this in your Supabase SQL editor

-- Create messages table
create table if not exists public.messages (
  id uuid default gen_random_uuid() primary key,
  trip_id uuid references public.trips(id) on delete cascade not null,
  user_id uuid references auth.users(id) on delete cascade not null,
  content text not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Enable Row Level Security
alter table public.messages enable row level security;

-- Create policies for messages

-- Trip members can view messages
drop policy if exists "Trip members can view messages" on public.messages;
create policy "Trip members can view messages"
  on public.messages for select
  using (
    exists (
      select 1 from public.trip_members
      where trip_members.trip_id = messages.trip_id
      and trip_members.user_id = auth.uid()
    )
  );

-- Trip members can send messages
drop policy if exists "Trip members can send messages" on public.messages;
create policy "Trip members can send messages"
  on public.messages for insert
  with check (
    auth.uid() = user_id
    and exists (
      select 1 from public.trip_members
      where trip_members.trip_id = messages.trip_id
      and trip_members.user_id = auth.uid()
    )
  );

-- Users can delete their own messages
drop policy if exists "Users can delete own messages" on public.messages;
create policy "Users can delete own messages"
  on public.messages for delete
  using (auth.uid() = user_id);

-- Create indexes for better performance
create index if not exists messages_trip_id_idx on public.messages(trip_id);
create index if not exists messages_user_id_idx on public.messages(user_id);
create index if not exists messages_created_at_idx on public.messages(created_at);

-- Enable realtime for messages (optional - for live updates)
alter publication supabase_realtime add table public.messages;
