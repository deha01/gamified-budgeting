-- The deployed DB has handle_new_user hardened with `set search_path = ''`
-- (see NEXTSTEPS.md) but the fix was never captured in a migration. Recreate
-- the function so a DB built from migrations matches production.
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id, display_name)
  values (new.id, new.raw_user_meta_data->>'display_name');
  return new;
end;
$$;
