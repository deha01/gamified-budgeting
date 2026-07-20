-- 005 as originally applied added dedup_key with a DEFAULT, which fills
-- existing rows — so its plaid backfill (WHERE dedup_key IS NULL) matched
-- nothing and plaid rows kept random UUID keys. Re-key them deterministically
-- so sandbox re-links dedup against existing rows.
-- Safe re: the unique constraint — the old (user_id, merchant_name, amount,
-- date) constraint guaranteed these tuples are distinct per user.
update transactions
set dedup_key = coalesce(merchant_name, '') || '|' || amount::text || '|' || date::text
where source = 'plaid';
