-- Migration to add itinerary/events functionality
-- Run this in your Supabase SQL editor

-- Create itinerary_events table
create table if not exists public.itinerary_events (
  id uuid default gen_random_uuid() primary key,
  trip_id uuid references public.trips(id) on delete cascade not null,
  title text not null,
  description text,
  location text,
  category text not null check (category in ('food', 'sightseeing', 'travel', 'accommodation', 'activity', 'entertainment', 'shopping', 'other')),
  start_time timestamp with time zone not null,
  end_time timestamp with time zone,
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Enable Row Level Security
alter table public.itinerary_events enable row level security;

-- Trip members can view events
drop policy if exists "Trip members can view events" on public.itinerary_events;
create policy "Trip members can view events"
  on public.itinerary_events for select
  using (
    exists (
      select 1 from public.trip_members
      where trip_members.trip_id = itinerary_events.trip_id
      and trip_members.user_id = auth.uid()
    )
  );

-- Trip members can create events
drop policy if exists "Trip members can create events" on public.itinerary_events;
create policy "Trip members can create events"
  on public.itinerary_events for insert
  with check (
    exists (
      select 1 from public.trip_members
      where trip_members.trip_id = itinerary_events.trip_id
      and trip_members.user_id = auth.uid()
    )
  );

-- Trip members can update events
drop policy if exists "Trip members can update events" on public.itinerary_events;
create policy "Trip members can update events"
  on public.itinerary_events for update
  using (
    exists (
      select 1 from public.trip_members
      where trip_members.trip_id = itinerary_events.trip_id
      and trip_members.user_id = auth.uid()
    )
  );

-- Trip members can delete events
drop policy if exists "Trip members can delete events" on public.itinerary_events;
create policy "Trip members can delete events"
  on public.itinerary_events for delete
  using (
    exists (
      select 1 from public.trip_members
      where trip_members.trip_id = itinerary_events.trip_id
      and trip_members.user_id = auth.uid()
    )
  );

-- Create indexes for better performance
create index if not exists itinerary_events_trip_id_idx on public.itinerary_events(trip_id);
create index if not exists itinerary_events_start_time_idx on public.itinerary_events(start_time);
create index if not exists itinerary_events_category_idx on public.itinerary_events(category);
