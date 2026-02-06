-- Create trips table
create table public.trips (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users not null,
  title text not null,
  destination text not null,
  start_date date,
  end_date date,
  description text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Create tasks table
create table public.tasks (
  id uuid default gen_random_uuid() primary key,
  trip_id uuid references public.trips(id) on delete cascade not null,
  title text not null,
  description text,
  completed boolean default false not null,
  due_date date,
  category text not null check (category in ('accommodation', 'transportation', 'activity', 'food', 'other')),
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Create trip_members table
create table public.trip_members (
  id uuid default gen_random_uuid() primary key,
  trip_id uuid references public.trips(id) on delete cascade not null,
  user_id uuid references auth.users not null,
  role text not null check (role in ('owner', 'member')),
  fun_role text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  unique(trip_id, user_id)
);

-- Enable Row Level Security
alter table public.trips enable row level security;
alter table public.tasks enable row level security;
alter table public.trip_members enable row level security;

-- Create policies for trips
create policy "Users can view trips they are members of"
  on public.trips for select
  using (
    exists (
      select 1 from public.trip_members
      where trip_members.trip_id = trips.id
      and trip_members.user_id = auth.uid()
    )
  );

create policy "Users can insert their own trips"
  on public.trips for insert
  with check (auth.uid() = user_id);

create policy "Trip owners can update their trips"
  on public.trips for update
  using (
    exists (
      select 1 from public.trip_members
      where trip_members.trip_id = trips.id
      and trip_members.user_id = auth.uid()
      and trip_members.role = 'owner'
    )
  );

create policy "Trip owners can delete their trips"
  on public.trips for delete
  using (
    exists (
      select 1 from public.trip_members
      where trip_members.trip_id = trips.id
      and trip_members.user_id = auth.uid()
      and trip_members.role = 'owner'
    )
  );

-- Create policies for tasks
create policy "Trip members can view tasks"
  on public.tasks for select
  using (
    exists (
      select 1 from public.trip_members
      where trip_members.trip_id = tasks.trip_id
      and trip_members.user_id = auth.uid()
    )
  );

create policy "Trip members can insert tasks"
  on public.tasks for insert
  with check (
    exists (
      select 1 from public.trip_members
      where trip_members.trip_id = tasks.trip_id
      and trip_members.user_id = auth.uid()
    )
  );

create policy "Trip members can update tasks"
  on public.tasks for update
  using (
    exists (
      select 1 from public.trip_members
      where trip_members.trip_id = tasks.trip_id
      and trip_members.user_id = auth.uid()
    )
  );

create policy "Trip members can delete tasks"
  on public.tasks for delete
  using (
    exists (
      select 1 from public.trip_members
      where trip_members.trip_id = tasks.trip_id
      and trip_members.user_id = auth.uid()
    )
  );

-- Create policies for trip_members
create policy "Trip members can view other members"
  on public.trip_members for select
  using (
    exists (
      select 1 from public.trip_members tm
      where tm.trip_id = trip_members.trip_id
      and tm.user_id = auth.uid()
    )
  );

create policy "Trip owners can add members"
  on public.trip_members for insert
  with check (
    exists (
      select 1 from public.trip_members
      where trip_members.trip_id = trip_members.trip_id
      and trip_members.user_id = auth.uid()
      and trip_members.role = 'owner'
    )
    or
    (role = 'owner' and user_id = auth.uid())
  );

create policy "Trip owners can remove members"
  on public.trip_members for delete
  using (
    exists (
      select 1 from public.trip_members tm
      where tm.trip_id = trip_members.trip_id
      and tm.user_id = auth.uid()
      and tm.role = 'owner'
    )
  );

-- Create updated_at triggers
create or replace function public.handle_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

create trigger handle_trips_updated_at before update on public.trips
  for each row execute procedure public.handle_updated_at();

create trigger handle_tasks_updated_at before update on public.tasks
  for each row execute procedure public.handle_updated_at();

-- Create function to automatically add creator as owner when trip is created
create or replace function public.handle_new_trip()
returns trigger as $$
begin
  insert into public.trip_members (trip_id, user_id, role)
  values (new.id, new.user_id, 'owner');
  return new;
end;
$$ language plpgsql security definer;

create trigger handle_new_trip_trigger after insert on public.trips
  for each row execute procedure public.handle_new_trip();

-- Create indexes for better query performance
create index trips_user_id_idx on public.trips(user_id);
create index tasks_trip_id_idx on public.tasks(trip_id);
create index tasks_completed_idx on public.tasks(completed);
create index trip_members_trip_id_idx on public.trip_members(trip_id);
create index trip_members_user_id_idx on public.trip_members(user_id);
