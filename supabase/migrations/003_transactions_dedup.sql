-- The dedup unique constraint used by Plaid sync + manual Add exists on the
-- deployed DB but was never tracked in a migration. Add it idempotently so a
-- DB built from migrations alone matches production.
do $$
begin
  if not exists (select 1 from pg_constraint where conname = 'transactions_dedup') then
    alter table transactions
      add constraint transactions_dedup unique (user_id, merchant_name, amount, date);
  end if;
end $$;
