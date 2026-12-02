create extension if not exists "pgcrypto";

create table profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  discord_id text unique, discord_username text, discord_avatar text,
  roblox_id text unique, roblox_username text, roblox_avatar text,
  roblox_verified boolean not null default false,
  display_name text,
  role text not null default 'actor' check (role in ('actor','client','both')),
  bio text, tags text[] not null default '{}',
  hourly_rate int not null default 0,
  completed_orders int not null default 0,
  created_at timestamptz not null default now()
);

create table contracts (
  id uuid primary key default gen_random_uuid(),
  client_id uuid not null references profiles(id) on delete cascade,
  title text not null, briefing text,
  role_type text not null,
  spots_total int not null check (spots_total between 1 and 100),
  spots_filled int not null default 0,
  reward_type text not null check (reward_type in ('robux','nitro','service','free')),
  reward_amount int, reward_label text,
  gear_required text, requirements text[] not null default '{}',
  scheduled_at timestamptz, timezone text not null default 'UTC',
  status text not null default 'open' check (status in ('open','closed','completed')),
  created_at timestamptz not null default now()
);
create index on contracts(status, created_at desc);

create table applications (
  id uuid primary key default gen_random_uuid(),
  contract_id uuid not null references contracts(id) on delete cascade,
  actor_id uuid not null references profiles(id) on delete cascade,
  message text, gear_listed text[] not null default '{}',
  status text not null default 'pending' check (status in ('pending','accepted','rejected')),
  created_at timestamptz not null default now(),
  unique (contract_id, actor_id)
);

alter table profiles enable row level security;
alter table contracts enable row level security;
alter table applications enable row level security;

create policy "profiles_read" on profiles for select using (true);
create policy "profiles_insert" on profiles for insert with check (auth.uid() = id);
create policy "profiles_update" on profiles for update using (auth.uid() = id);

create policy "contracts_read" on contracts for select using (true);
create policy "contracts_insert" on contracts for insert with check (auth.uid() = client_id);
create policy "contracts_update" on contracts for update using (auth.uid() = client_id);
create policy "contracts_delete" on contracts for delete using (auth.uid() = client_id);

create policy "apps_read" on applications for select using (
  auth.uid() = actor_id or exists (select 1 from contracts c where c.id = contract_id and c.client_id = auth.uid())
);
create policy "apps_insert" on applications for insert with check (auth.uid() = actor_id);
create policy "apps_update" on applications for update using (
  exists (select 1 from contracts c where c.id = contract_id and c.client_id = auth.uid())
);

create or replace function handle_new_user() returns trigger language plpgsql security definer as $$
begin
  insert into profiles (id, display_name, discord_username, discord_avatar)
  values (new.id, coalesce(new.raw_user_meta_data->>'full_name', new.raw_user_meta_data->>'name'),
          new.raw_user_meta_data->>'preferred_username', new.raw_user_meta_data->>'avatar_url')
  on conflict (id) do nothing;
  return new;
end; $$;

create trigger on_auth_user_created after insert on auth.users
  for each row execute function handle_new_user();