-- Match the production trigger, which already preserves phone signup metadata.
create or replace function private.handle_new_user()
returns trigger language plpgsql security definer set search_path='' as $$
begin
  insert into public.profiles(id,full_name,date_of_birth,phone,country,city,region,role,membership_status)
  values(new.id,coalesce(new.raw_user_meta_data->>'full_name','Xubin XIS'),
    nullif(new.raw_user_meta_data->>'date_of_birth','')::date,
    coalesce(new.phone,new.raw_user_meta_data->>'phone'),
    new.raw_user_meta_data->>'country',new.raw_user_meta_data->>'city',new.raw_user_meta_data->>'region',
    case when lower(new.email)='adanawale1@gmail.com' then 'super_admin'::public.app_role else 'member'::public.app_role end,
    case when lower(new.email)='adanawale1@gmail.com' then 'verified' else 'pending' end);
  return new;
end;
$$;
revoke all on function private.handle_new_user() from public,anon,authenticated;
