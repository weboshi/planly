-- Migration to add fun_role field to trip_members
-- Run this migration in your Supabase SQL editor after running migration-add-members.sql

alter table public.trip_members
add column if not exists fun_role text;

-- Add policy to allow members to update their own fun_role
drop policy if exists "Members can update their own profile" on public.trip_members;
create policy "Members can update their own profile"
  on public.trip_members for update
  using (user_id = auth.uid())
  with check (user_id = auth.uid());
