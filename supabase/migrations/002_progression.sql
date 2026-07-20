-- Progression: XP, badges, friendships, manual transactions

-- profiles: total XP (level derived in app: floor(total_xp/1000)+1)
alter table profiles add column if not exists total_xp integer not null default 0;
alter table profiles add column if not exists share_code text unique;

-- transactions: allow manual rows (no Plaid linkage)
alter table transactions alter column bank_item_id drop not null;
alter table transactions alter column plaid_transaction_id drop not null;
alter table transactions add column if not exists source text not null default 'plaid'
  check (source in ('plaid', 'manual'));
alter table transactions add column if not exists is_income boolean not null default false;

-- Let users insert their own manual transactions (Plaid rows still written by service role).
create policy "Users insert own manual transactions"
  on transactions for insert
  with check (auth.uid() = user_id and source = 'manual');

-- friendships: one accepted row per direction (insert both directions on accept)
create table friendships (
  user_id    uuid not null references profiles(id) on delete cascade,
  friend_id  uuid not null references profiles(id) on delete cascade,
  status     text not null default 'accepted' check (status in ('pending','accepted')),
  created_at timestamptz not null default now(),
  primary key (user_id, friend_id)
);
alter table friendships enable row level security;
create policy "Users read own friendships"
  on friendships for select using (auth.uid() = user_id);

-- xp_events: append-only ledger; powers total XP and weekly leaderboard
create table xp_events (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references profiles(id) on delete cascade,
  amount      integer not null,
  reason      text not null,
  dedup_key   text,                 -- e.g. 'checkin:2026-06-20', 'streak7'
  created_at  timestamptz not null default now(),
  unique (user_id, dedup_key)
);
alter table xp_events enable row level security;
create policy "Users read own xp"
  on xp_events for select using (auth.uid() = user_id);
create policy "Friends read each other xp"
  on xp_events for select using (
    exists (select 1 from friendships f
            where f.status = 'accepted' and f.friend_id = auth.uid() and f.user_id = xp_events.user_id)
  );

-- badges (static catalog) + user_badges (earned)
create table badges (
  key         text primary key,
  name        text not null,
  description text not null
);
insert into badges (key, name, description) values
  ('first_week',   'First week',   '7-day check-in streak'),
  ('under_budget', 'Under budget', 'Finished a month under budget'),
  ('no_spend',     'No-spend day', 'A whole day at $0 spend'),
  ('level_5',      'Level 5',      'Reached level 5'),
  ('level_10',     'Level 10',     'Reached level 10')
on conflict (key) do nothing;

create table user_badges (
  user_id    uuid not null references profiles(id) on delete cascade,
  badge_key  text not null references badges(key),
  earned_at  timestamptz not null default now(),
  primary key (user_id, badge_key)
);
alter table user_badges enable row level security;
create policy "Users read own badges"
  on user_badges for select using (auth.uid() = user_id);
create policy "Friends read each other badges"
  on user_badges for select using (
    exists (select 1 from friendships f
            where f.status = 'accepted' and f.friend_id = auth.uid() and f.user_id = user_badges.user_id)
  );

-- Let friends read each other's profile (for leaderboard names/levels)
create policy "Friends read each other profile"
  on profiles for select using (
    exists (select 1 from friendships f
            where f.status = 'accepted' and f.friend_id = auth.uid() and f.user_id = profiles.id)
  );

-- Assign a share code to existing + new profiles
update profiles set share_code = upper(substr(md5(id::text), 1, 6)) where share_code is null;
alter table profiles alter column share_code set default upper(substr(md5(gen_random_uuid()::text), 1, 6));
