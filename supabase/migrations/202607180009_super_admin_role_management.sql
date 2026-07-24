create or replace function public.is_admin()
returns boolean language sql stable security invoker set search_path=''
as $$ select exists(select 1 from public.profiles p where p.id=(select auth.uid()) and p.role in ('staff','regional_leader','district_leader','national_executive','super_admin')) $$;

create or replace function public.super_admin_set_user_role(p_user_id uuid,p_role text)
returns table(user_id uuid,role text)
language plpgsql security definer set search_path=''
as $$
declare v_actor uuid := (select auth.uid()); v_old_role text;
begin
 if v_actor is null or not exists(select 1 from public.profiles p where p.id=v_actor and p.role='super_admin') then raise exception 'Super Admin keliya ayaa awoodaha beddeli kara'; end if;
 if p_role not in ('member','verified_member','staff','regional_leader','district_leader','candidate','national_executive','super_admin') then raise exception 'Awooddan lama aqoonsana'; end if;
 select p.role::text into v_old_role from public.profiles p where p.id=p_user_id;
 if v_old_role is null then raise exception 'Isticmaalaha lama helin'; end if;
 if p_user_id=v_actor and v_old_role='super_admin' and p_role<>'super_admin' and (select count(*) from public.profiles where role='super_admin')<=1 then raise exception 'Super Admin-ka ugu dambeeya lama hoos-dhigi karo'; end if;
 update public.profiles set role=p_role::public.app_role where id=p_user_id;
 insert into public.audit_logs(actor_id,action,entity_type,entity_id,details) values(v_actor,'user_role_changed','profile',p_user_id::text,jsonb_build_object('old_role',v_old_role,'new_role',p_role));
 return query select p.id,p.role::text from public.profiles p where p.id=p_user_id;
end $$;
revoke all on function public.super_admin_set_user_role(uuid,text) from public,anon,authenticated;
grant execute on function public.super_admin_set_user_role(uuid,text) to authenticated;
