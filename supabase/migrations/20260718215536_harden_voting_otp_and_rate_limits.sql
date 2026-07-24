-- Failed OTP attempts must return normally so their counters are committed.
drop function if exists public.cast_election_vote(uuid,uuid,text);
create function public.cast_election_vote(p_election_id uuid,p_candidate_id uuid,p_otp text)
returns table(receipt text,cast_at timestamptz)
language plpgsql security definer set search_path=''
as $$
declare
  v_user_id uuid := (select auth.uid()); v_receipt text; v_cast_at timestamptz := now();
  v_code_id uuid; v_attempts smallint;
begin
  if v_user_id is null then raise exception 'Waa inaad soo gashaa si aad u codeyso'; end if;
  if not exists(select 1 from public.profiles p where p.id=v_user_id and p.membership_status='verified') then raise exception 'Xubinimadaada wali lama xaqiijin'; end if;
  if not exists(select 1 from public.elections e where e.id=p_election_id and e.status='open' and v_cast_at between e.starts_at and e.ends_at) then raise exception 'Doorashadani hadda ma furna'; end if;
  if not exists(select 1 from public.election_candidates c where c.id=p_candidate_id and c.election_id=p_election_id) then raise exception 'Musharraxan kama tirsana doorashadan'; end if;
  select c.id,c.attempts into v_code_id,v_attempts from public.election_voting_codes c
    where c.election_id=p_election_id and c.voter_id=v_user_id and c.used_at is null and c.expires_at>v_cast_at
    order by c.created_at desc limit 1 for update;
  if v_code_id is null then return query select 'ERROR:OTP sax ah oo shaqaynaya lama helin'::text,null::timestamptz; return; end if;
  if not exists(select 1 from public.election_voting_codes c where c.id=v_code_id and c.code_hash=encode(extensions.digest(p_otp,'sha256'),'hex')) then
    update public.election_voting_codes set attempts=least(attempts+1,5),used_at=case when attempts>=4 then v_cast_at else used_at end where id=v_code_id;
    insert into public.audit_logs(actor_id,action,entity_type,entity_id,details) values(v_user_id,'invalid_vote_code','election',p_election_id::text,jsonb_build_object('attempt',v_attempts+1));
    return query select (case when v_attempts>=4 then 'ERROR:OTP-ga waa la xiray kadib 5 isku-day oo khaldan' else 'ERROR:OTP-ga waa khalad' end)::text,null::timestamptz; return;
  end if;
  begin
    insert into public.election_participation(election_id,voter_id,voted_at) values(p_election_id,v_user_id,v_cast_at);
  exception when unique_violation then
    return query select 'ERROR:Waxaad horay uga codeysay doorashadan'::text,null::timestamptz; return;
  end;
  update public.election_voting_codes set used_at=v_cast_at where id=v_code_id;
  v_receipt:=encode(extensions.digest(gen_random_uuid()::text||clock_timestamp()::text,'sha256'),'hex');
  insert into public.ballots(election_id,election_candidate_id,receipt_hash,cast_at) values(p_election_id,p_candidate_id,v_receipt,v_cast_at);
  insert into public.election_tallies(election_id,election_candidate_id,vote_count,updated_at) values(p_election_id,p_candidate_id,1,v_cast_at)
    on conflict(election_id,election_candidate_id) do update set vote_count=public.election_tallies.vote_count+1,updated_at=excluded.updated_at;
  return query select v_receipt,v_cast_at;
end $$;
revoke all on function public.cast_election_vote(uuid,uuid,text) from public,anon,authenticated;
grant execute on function public.cast_election_vote(uuid,uuid,text) to authenticated;

create or replace function public.issue_portal_voting_code(p_election_id uuid) returns text
language plpgsql security definer set search_path=''
as $$
declare
  v_user uuid := (select auth.uid()); v_code text; v_now timestamptz:=now(); v_bytes bytea; v_number bigint;
begin
  if v_user is null or not exists(select 1 from public.profiles p where p.id=v_user and p.membership_status='verified') then raise exception 'Xubin la xaqiijiyey keliya ayaa heli kara code'; end if;
  if not exists(select 1 from public.elections e where e.id=p_election_id and e.status='open' and v_now between e.starts_at and e.ends_at) then raise exception 'Doorashadu hadda ma furna'; end if;
  if exists(select 1 from public.election_participation ep where ep.election_id=p_election_id and ep.voter_id=v_user) then raise exception 'Waxaad horay uga codeysay doorashadan'; end if;
  if (select count(*) from public.election_voting_codes c where c.election_id=p_election_id and c.voter_id=v_user and c.created_at>v_now-interval '15 minutes')>=3 then raise exception 'Code badan ayaa la codsaday. Sug 15 daqiiqo'; end if;
  if (select count(*) from public.election_voting_codes c where c.election_id=p_election_id and c.voter_id=v_user and c.created_at>v_now-interval '24 hours')>=10 then raise exception 'Xadka code-ka maalinlaha ah waa la gaaray'; end if;
  v_bytes:=extensions.gen_random_bytes(4);
  v_number:=get_byte(v_bytes,0)::bigint*16777216+get_byte(v_bytes,1)::bigint*65536+get_byte(v_bytes,2)::bigint*256+get_byte(v_bytes,3)::bigint;
  v_code:=lpad((v_number%1000000)::text,6,'0');
  update public.election_voting_codes set used_at=v_now where election_id=p_election_id and voter_id=v_user and used_at is null;
  insert into public.election_voting_codes(election_id,voter_id,code_hash,expires_at) values(p_election_id,v_user,encode(extensions.digest(v_code,'sha256'),'hex'),v_now+interval '10 minutes');
  insert into public.audit_logs(actor_id,action,entity_type,entity_id,details) values(v_user,'portal_vote_code_issued','election',p_election_id::text,'{"channel":"secure_member_portal"}');
  return v_code;
end $$;
revoke all on function public.issue_portal_voting_code(uuid) from public,anon,authenticated;
grant execute on function public.issue_portal_voting_code(uuid) to authenticated;
