create or replace function public.admin_set_membership_status(p_member_id uuid,p_status text)
returns table(member_id uuid,membership_status text,membership_number text)
language plpgsql
security definer
set search_path=''
as $$
declare v_actor uuid:=(select auth.uid());
begin
 if v_actor is null or not exists(select 1 from public.profiles p where p.id=v_actor and p.role in ('national_executive','super_admin')) then raise exception 'Ma lihid awoodda xaqiijinta xubnaha'; end if;
 if p_status not in ('pending','verified','rejected','suspended') then raise exception 'Xaaladda xubinnimadu sax ma aha'; end if;
 if not exists(select 1 from public.profiles p where p.id=p_member_id) then raise exception 'Xubinta lama helin'; end if;
 update public.profiles set membership_status=p_status where id=p_member_id;
 insert into public.audit_logs(actor_id,action,entity_type,entity_id,details) values(v_actor,'membership_status_changed','profile',p_member_id::text,jsonb_build_object('status',p_status));
 return query select p.id,p.membership_status,p.membership_number from public.profiles p where p.id=p_member_id;
end $$;
revoke all on function public.admin_set_membership_status(uuid,text) from public,anon,authenticated;
grant execute on function public.admin_set_membership_status(uuid,text) to authenticated;
