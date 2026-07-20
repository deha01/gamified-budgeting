-- The root layout routes to onboarding when the user has no bank_items row,
-- but bank_items had no client SELECT policy, so the check always came back
-- empty and every app launch redirected to onboarding.
--
-- Let clients see that their bank items exist WITHOUT exposing
-- plaid_access_token: row-level policy for ownership + column-level grants so
-- only safe columns are readable. Edge functions use service_role and are
-- unaffected.

revoke select on table bank_items from anon, authenticated;
grant select (id, user_id, institution_name, created_at) on table bank_items to authenticated;

do $$
begin
  if not exists (
    select 1 from pg_policies
    where tablename = 'bank_items' and policyname = 'Users read own bank items'
  ) then
    create policy "Users read own bank items"
      on bank_items for select using (auth.uid() = user_id);
  end if;
end $$;
