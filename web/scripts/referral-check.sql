-- Run after supabase-membership.sql in the SQL editor. No permanent changes.
begin;
insert into gcnote_private.referral_config(key_hash)
values (encode(sha256(convert_to('test-only','UTF8')), 'hex'))
on conflict (singleton) do update set key_hash=excluded.key_hash;
do $test$
declare
  a uuid := gen_random_uuid(); b uuid := gen_random_uuid(); c uuid := gen_random_uuid();
  d uuid := gen_random_uuid(); t uuid; t2 uuid; code text; n int;
begin
  insert into auth.users(id,created_at,email_confirmed_at,last_sign_in_at,is_anonymous)
  values (a,now()-interval '1 day',now(),now(),false),(b,now(),now(),now(),false),
    (c,now(),now(),now(),false),(d,now()-interval '1 day',now(),now(),false);
  select referral_code into code from public.profiles where id=a;
  set local role anon;
  if has_function_privilege('public.claim_invite(uuid)','execute') then raise exception 'anon grant'; end if;
  t:=public.start_invite(code,'test-only');
  t2:=public.start_invite(code,'test-only');
  if t is null or t=t2 then raise exception 'bad ticket'; end if;
  set local role authenticated;
  perform set_config('request.jwt.claim.sub',a::text,true);
  if public.claim_invite(t) then raise exception 'self'; end if;
  perform set_config('request.jwt.claim.sub',d::text,true);
  if public.claim_invite(t) then raise exception 'existing'; end if;
  perform set_config('request.jwt.claim.sub',b::text,true);
  if not public.claim_invite(t) or not public.claim_invite(t) or public.claim_invite(t2) then raise exception 'binding'; end if;
  begin
    perform public.record_invite_answer('fake','invalid');
    raise exception 'accepted untrusted answer';
  exception when insufficient_privilege then null; end;
  for i in 1..9 loop
    n:=public.record_invite_answer(i::text,'test-only');
  end loop;
  if n<>9 or public.record_invite_answer('9','test-only')<>9 then raise exception 'duplicate'; end if;
  perform set_config('request.jwt.claim.sub',a::text,true);
  if (public.invite_status()->>'pending')::int<>1 or (public.invite_status()->>'successes')::int<>0
    then raise exception 'early award'; end if;
  perform set_config('request.jwt.claim.sub',b::text,true);
  perform public.record_invite_answer('10','test-only');
  perform public.record_invite_answer('11','test-only');
  perform set_config('request.jwt.claim.sub',a::text,true);
  if (select premium_until from public.get_membership()) is distinct from now()+interval '336 hours'
    or (public.invite_status()->>'successes')::int<>1 then raise exception 'extension'; end if;
  reset role;
  update public.profiles set premium_until=now()-interval '2 days' where id=a;
  set local role authenticated;
  perform set_config('request.jwt.claim.sub',c::text,true);
  if public.claim_invite(t) or not public.claim_invite(t2) then raise exception 'reuse'; end if;
  for i in 1..10 loop
    perform public.record_invite_answer(i::text,'test-only');
  end loop;
  perform set_config('request.jwt.claim.sub',a::text,true);
  if (select premium_until from public.get_membership()) is distinct from now()+interval '168 hours'
    or (public.invite_status()->>'successes')::int<>2 then raise exception 'reactivation'; end if;
  reset role;
end $test$;
rollback;
select 'passed' as referral_checks;
