-- Complete Migration to add trip members functionality with fun roles
-- Run this migration ONCE in your Supabase SQL editor
-- This replaces both migration-add-members.sql and migration-add-fun-role.sql

-- Create trip_members table
create table if not exists public.trip_members (
  id uuid default gen_random_uuid() primary key,
  trip_id uuid references public.trips(id) on delete cascade not null,
  user_id uuid references auth.users not null,
  role text not null check (role in ('owner', 'member')),
  fun_role text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  unique(trip_id, user_id)
);

-- Enable Row Level Security
alter table public.trip_members enable row level security;

-- Drop old trip policies
drop policy if exists "Users can view their own trips" on public.trips;
drop policy if exists "Users can insert their own trips" on public.trips;
drop policy if exists "Users can update their own trips" on public.trips;
drop policy if exists "Users can delete their own trips" on public.trips;

-- Drop old task policies
drop policy if exists "Users can view tasks for their trips" on public.tasks;
drop policy if exists "Users can insert tasks for their trips" on public.tasks;
drop policy if exists "Users can update tasks for their trips" on public.tasks;
drop policy if exists "Users can delete tasks for their trips" on public.tasks;

-- Create new trip policies
drop policy if exists "Users can view trips they are members of" on public.trips;
create policy "Users can view trips they are members of"
  on public.trips for select
  using (
    -- Allow viewing if user is a member OR if user is the creator
    auth.uid() = user_id
    or
    exists (
      select 1 from public.trip_members
      where trip_members.trip_id = trips.id
      and trip_members.user_id = auth.uid()
    )
  );

drop policy if exists "Users can insert their own trips" on public.trips;
create policy "Users can insert their own trips"
  on public.trips for insert
  with check (auth.uid() = user_id);

drop policy if exists "Trip owners can update their trips" on public.trips;
create policy "Trip owners can update their trips"
  on public.trips for update
  using (
    -- Allow update if user is the creator OR has owner role in trip_members
    auth.uid() = user_id
    or
    exists (
      select 1 from public.trip_members
      where trip_members.trip_id = trips.id
      and trip_members.user_id = auth.uid()
      and trip_members.role = 'owner'
    )
  );

drop policy if exists "Trip owners can delete their trips" on public.trips;
create policy "Trip owners can delete their trips"
  on public.trips for delete
  using (
    -- Allow delete if user is the creator OR has owner role in trip_members
    auth.uid() = user_id
    or
    exists (
      select 1 from public.trip_members
      where trip_members.trip_id = trips.id
      and trip_members.user_id = auth.uid()
      and trip_members.role = 'owner'
    )
  );

-- Create new task policies
drop policy if exists "Trip members can view tasks" on public.tasks;
create policy "Trip members can view tasks"
  on public.tasks for select
  using (
    exists (
      select 1 from public.trips
      where trips.id = tasks.trip_id
      and trips.user_id = auth.uid()
    )
    or
    exists (
      select 1 from public.trip_members
      where trip_members.trip_id = tasks.trip_id
      and trip_members.user_id = auth.uid()
    )
  );

drop policy if exists "Trip members can insert tasks" on public.tasks;
create policy "Trip members can insert tasks"
  on public.tasks for insert
  with check (
    exists (
      select 1 from public.trips
      where trips.id = tasks.trip_id
      and trips.user_id = auth.uid()
    )
    or
    exists (
      select 1 from public.trip_members
      where trip_members.trip_id = tasks.trip_id
      and trip_members.user_id = auth.uid()
    )
  );

drop policy if exists "Trip members can update tasks" on public.tasks;
create policy "Trip members can update tasks"
  on public.tasks for update
  using (
    exists (
      select 1 from public.trips
      where trips.id = tasks.trip_id
      and trips.user_id = auth.uid()
    )
    or
    exists (
      select 1 from public.trip_members
      where trip_members.trip_id = tasks.trip_id
      and trip_members.user_id = auth.uid()
    )
  );

drop policy if exists "Trip members can delete tasks" on public.tasks;
create policy "Trip members can delete tasks"
  on public.tasks for delete
  using (
    exists (
      select 1 from public.trips
      where trips.id = tasks.trip_id
      and trips.user_id = auth.uid()
    )
    or
    exists (
      select 1 from public.trip_members
      where trip_members.trip_id = tasks.trip_id
      and trip_members.user_id = auth.uid()
    )
  );

-- Create a helper function to check membership without triggering RLS recursion
create or replace function public.user_is_trip_member(p_trip_id uuid)
returns boolean as $$
begin
  return exists (
    select 1 from public.trip_members
    where trip_id = p_trip_id
    and user_id = auth.uid()
  );
end;
$$ language plpgsql security definer;

-- Create policies for trip_members
drop policy if exists "Trip members can view other members" on public.trip_members;
create policy "Trip members can view other members"
  on public.trip_members for select
  using (public.user_is_trip_member(trip_id));

drop policy if exists "Trip owners can add members" on public.trip_members;
create policy "Trip owners can add members"
  on public.trip_members for insert
  with check (
    -- Check if the current user is the trip owner via the trips table
    exists (
      select 1 from public.trips
      where trips.id = trip_id
      and trips.user_id = auth.uid()
    )
  );

drop policy if exists "Members can update their own profile" on public.trip_members;
create policy "Members can update their own profile"
  on public.trip_members for update
  using (user_id = auth.uid())
  with check (user_id = auth.uid());

drop policy if exists "Trip owners can remove members" on public.trip_members;
create policy "Trip owners can remove members"
  on public.trip_members for delete
  using (
    -- Check if the current user is the trip owner via the trips table
    exists (
      select 1 from public.trips
      where trips.id = trip_id
      and trips.user_id = auth.uid()
    )
  );

-- Create function to automatically add creator as owner when trip is created
create or replace function public.handle_new_trip()
returns trigger as $$
begin
  insert into public.trip_members (trip_id, user_id, role)
  values (new.id, new.user_id, 'owner');
  return new;
end;
$$ language plpgsql security definer;

drop trigger if exists handle_new_trip_trigger on public.trips;
create trigger handle_new_trip_trigger after insert on public.trips
  for each row execute procedure public.handle_new_trip();

-- Create indexes for better query performance
create index if not exists trip_members_trip_id_idx on public.trip_members(trip_id);
create index if not exists trip_members_user_id_idx on public.trip_members(user_id);

-- Migrate existing trips to trip_members
-- This adds the current trip owner as an owner member for all existing trips
insert into public.trip_members (trip_id, user_id, role)
select id, user_id, 'owner'
from public.trips
on conflict (trip_id, user_id) do nothing;
