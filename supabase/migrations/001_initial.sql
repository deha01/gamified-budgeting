-- Mood enum
create type mood_state as enum ('thriving', 'good', 'neutral', 'anxious', 'critical');

-- Profiles (extends auth.users)
create table profiles (
  id              uuid primary key references auth.users(id) on delete cascade,
  display_name    text,
  monthly_budget  numeric(10,2) not null default 1000,
  currency        text not null default 'USD',
  streak_days     smallint not null default 0,
  last_opened_date date,
  created_at      timestamptz not null default now()
);
alter table profiles enable row level security;
create policy "Users can read own profile"
  on profiles for select using (auth.uid() = id);
create policy "Users can update own profile"
  on profiles for update using (auth.uid() = id);

-- Auto-create profile on signup
create or replace function handle_new_user()
returns trigger language plpgsql security definer as $$
begin
  insert into profiles (id, display_name)
  values (new.id, new.raw_user_meta_data->>'display_name');
  return new;
end;
$$;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure handle_new_user();

-- Bank items
create table bank_items (
  id                  uuid primary key default gen_random_uuid(),
  user_id             uuid not null references profiles(id) on delete cascade,
  plaid_access_token  text not null,
  plaid_item_id       text not null unique,
  institution_name    text,
  cursor              text,
  created_at          timestamptz not null default now()
);
alter table bank_items enable row level security;
-- No client-facing policy: edge functions use service role key

-- Transactions
create table transactions (
  id                    uuid primary key default gen_random_uuid(),
  user_id               uuid not null references profiles(id) on delete cascade,
  bank_item_id          uuid not null references bank_items(id) on delete cascade,
  plaid_transaction_id  text not null unique,
  amount                numeric(10,2) not null,
  merchant_name         text,
  category              text,
  date                  date not null
);
alter table transactions enable row level security;
create policy "Users can read own transactions"
  on transactions for select using (auth.uid() = user_id);

-- Character state (one row per user)
create table character_state (
  id               uuid primary key default gen_random_uuid(),
  user_id          uuid not null unique references profiles(id) on delete cascade,
  health           smallint not null default 80,
  mood             mood_state not null default 'good',
  last_message     text,
  last_message_at  timestamptz,
  updated_at       timestamptz not null default now()
);
alter table character_state enable row level security;
create policy "Users can read own character state"
  on character_state for select using (auth.uid() = user_id);

-- Character messages (history)
create table character_messages (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references profiles(id) on delete cascade,
  message     text not null,
  mood        mood_state not null,
  created_at  timestamptz not null default now()
);
alter table character_messages enable row level security;
create policy "Users can read own messages"
  on character_messages for select using (auth.uid() = user_id);
