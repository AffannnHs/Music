create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  existing_count int;
  new_role text;
begin
  if lower(new.email) = lower('affannnhs03@gmail.com') then
    new_role := 'super_admin';
  else
    select count(*) into existing_count from public.profiles;
    if existing_count = 0 then
      new_role := 'super_admin';
    else
      new_role := 'user';
    end if;
  end if;

  insert into public.profiles (id, email, role)
  values (new.id, new.email, new_role)
  on conflict (id) do nothing;

  return new;
end;
$$;

update public.profiles
set role = 'super_admin'
where lower(email) = lower('affannnhs03@gmail.com');

