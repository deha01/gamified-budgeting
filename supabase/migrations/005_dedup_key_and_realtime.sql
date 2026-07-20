-- 1) Dedup restructure: the old (user_id, merchant_name, amount, date) unique
--    constraint was added to dedup Plaid sandbox re-links, but it also silently
--    swallows legitimate manual entries (two $5 coffees logged the same day).
--    Replace it with an explicit dedup_key: Plaid rows get a deterministic
--    merchant|amount|date key (same re-link protection), manual rows get a
--    unique key so they always insert.
-- NOTE: add the column *without* a default first — ADD COLUMN ... DEFAULT
-- fills existing rows immediately, which would make the plaid backfill below
-- match nothing (see migration 006, which corrected exactly that on the
-- deployed DB).
alter table transactions add column if not exists dedup_key text;

update transactions
set dedup_key = coalesce(merchant_name, '') || '|' || amount::text || '|' || date::text
where source = 'plaid';

update transactions set dedup_key = id::text where dedup_key is null;

alter table transactions alter column dedup_key set not null;
alter table transactions alter column dedup_key set default gen_random_uuid()::text;

do $$
begin
  if exists (select 1 from pg_constraint where conname = 'transactions_dedup') then
    alter table transactions drop constraint transactions_dedup;
  end if;
  if not exists (select 1 from pg_constraint where conname = 'transactions_dedup_key') then
    alter table transactions add constraint transactions_dedup_key unique (user_id, dedup_key);
  end if;
end $$;

-- 2) Realtime: character_state was never added to the realtime publication, so
--    the app's postgres_changes subscription never received mood updates.
do $$
begin
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and tablename = 'character_state'
  ) then
    alter publication supabase_realtime add table character_state;
  end if;
end $$;
