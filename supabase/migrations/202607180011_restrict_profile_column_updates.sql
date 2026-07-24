revoke update on public.profiles from authenticated;
grant update(full_name,phone,country,city,region,occupation,education_level,avatar_path) on public.profiles to authenticated;
