-- Migration to add pending invites functionality
-- Run this migration in your Supabase SQL editor after running migration-complete.sql

-- Create pending_invites table
create table if not exists public.pending_invites (
  id uuid default gen_random_uuid() primary key,
  trip_id uuid references public.trips(id) on delete cascade not null,
  email text not null,
  invited_by uuid references auth.users not null,
  fun_role text,
  status text not null check (status in ('pending', 'accepted', 'declined')) default 'pending',
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  expires_at timestamp with time zone default (now() + interval '7 days') not null,
  unique(trip_id, email)
);

-- Enable Row Level Security
alter table public.pending_invites enable row level security;

-- Create policies for pending_invites
drop policy if exists "Trip members can view invites" on public.pending_invites;
create policy "Trip members can view invites"
  on public.pending_invites for select
  using (
    -- Allow viewing if user is trip creator or member
    exists (
      select 1 from public.trips
      where trips.id = trip_id
      and trips.user_id = auth.uid()
    )
    or
    exists (
      select 1 from public.trip_members
      where trip_members.trip_id = pending_invites.trip_id
      and trip_members.user_id = auth.uid()
    )
  );

drop policy if exists "Trip owners can create invites" on public.pending_invites;
create policy "Trip owners can create invites"
  on public.pending_invites for insert
  with check (
    -- Only trip owners can create invites
    exists (
      select 1 from public.trips
      where trips.id = trip_id
      and trips.user_id = auth.uid()
    )
  );

drop policy if exists "Trip owners can delete invites" on public.pending_invites;
create policy "Trip owners can delete invites"
  on public.pending_invites for delete
  using (
    -- Only trip owners can delete invites
    exists (
      select 1 from public.trips
      where trips.id = trip_id
      and trips.user_id = auth.uid()
    )
  );

drop policy if exists "Invited users can update their invite" on public.pending_invites;
create policy "Invited users can update their invite"
  on public.pending_invites for update
  using (
    -- Allow update if the current user's email matches the invite email
    exists (
      select 1 from auth.users
      where users.id = auth.uid()
      and users.email = pending_invites.email
    )
  )
  with check (
    exists (
      select 1 from auth.users
      where users.id = auth.uid()
      and users.email = pending_invites.email
    )
  );

-- Create index for better query performance
create index if not exists pending_invites_trip_id_idx on public.pending_invites(trip_id);
create index if not exists pending_invites_email_idx on public.pending_invites(email);
create index if not exists pending_invites_status_idx on public.pending_invites(status);

-- Create function to automatically accept invite when user signs up
create or replace function public.handle_new_user()
returns trigger as $$
begin
  -- Accept any pending invites for this user's email
  update public.pending_invites
  set status = 'accepted'
  where email = new.email
  and status = 'pending'
  and expires_at > now();

  -- Add user to trips they were invited to
  insert into public.trip_members (trip_id, user_id, role, fun_role)
  select trip_id, new.id, 'member', fun_role
  from public.pending_invites
  where email = new.email
  and status = 'accepted'
  on conflict (trip_id, user_id) do nothing;

  return new;
end;
$$ language plpgsql security definer;

drop trigger if exists handle_new_user_trigger on auth.users;
create trigger handle_new_user_trigger after insert on auth.users
  for each row execute procedure public.handle_new_user();
