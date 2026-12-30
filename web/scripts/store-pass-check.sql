-- Execute after supabase-membership.sql. Synthetic users and orders are rolled back.
begin;
do $checks$
declare
  op uuid:=gen_random_uuid(); buyer uuid:=gen_random_uuid(); other_user uuid:=gen_random_uuid();
  num text:=floor(random()*9000000000000000+1000000000000000)::bigint::text;
  pass jsonb; second_pass jsonb; result jsonb; code text; old_code text;
  trial timestamptz:=greatest(now(),timestamptz '2027-01-01 00:00+09')+interval '168 hours'; expiry timestamptz;
begin
  if gcnote_private.add_store_months('2027-11-30 15:12+09',3) <> '2028-02-29 15:12+09'::timestamptz
    or gcnote_private.add_store_months('2026-08-31 00:30+09',6) <> '2027-02-28 00:30+09'::timestamptz
    or gcnote_private.add_store_months('2028-02-29 13:10+09',12) <> '2029-02-28 13:10+09'::timestamptz
    then raise exception 'calendar'; end if;
  insert into auth.users(id,created_at,email_confirmed_at,last_sign_in_at,is_anonymous)
    values(op,now(),now(),now(),false),(buyer,now(),now(),now(),false),(other_user,now(),now(),now(),false);
  insert into gcnote_private.store_operators values(op);
  expiry:=gcnote_private.add_store_months(trial,3);
  set local role anon;
  if has_function_privilege('public.store_redeem(text,boolean,uuid)','execute') then raise exception 'anon'; end if;
  set local role authenticated;
  perform set_config('request.jwt.claim.sub',buyer::text,true);
  if public.store_operator() or has_table_privilege('gcnote_private.store_orders','select') then raise exception 'permissions'; end if;
  begin
    perform public.store_order('issue',num,6,null);
    raise exception 'buyer can issue';
  exception when insufficient_privilege then null; end;
  perform set_config('request.jwt.claim.sub',op::text,true);
  if public.store_order('issue',num,0,null)->>'error' is distinct from 'invalid' then raise exception 'pdf only'; end if;
  if public.store_order('issue',num,1,null)->>'error' is distinct from 'invalid' then raise exception 'unsupported duration'; end if;
  pass:=public.store_order('issue',num||'4',3,null);
  if (pass->>'months')::int is distinct from 3 or pass->>'code' is null then raise exception 'PDF issue'; end if;
  perform set_config('request.jwt.claim.sub',buyer::text,true);
  result:=public.store_redeem(pass->>'code',false,buyer);
  if (result->>'premium_until')::timestamptz is distinct from expiry
    or (select premium_until from public.get_membership()) is distinct from trial then raise exception 'PDF preview'; end if;
  result:=public.store_redeem(pass->>'code',true,buyer);
  if (result->>'premium_until')::timestamptz is distinct from expiry
    or public.store_redeem(pass->>'code',true,buyer)->>'error' is distinct from 'already' then raise exception 'PDF grant'; end if;
  perform set_config('request.jwt.claim.sub',op::text,true);
  result:=public.store_order('cancel',num||'4',null,2);
  if (result->>'adjusted_until')::timestamptz is distinct from trial then raise exception 'PDF cancel'; end if;
  pass:=public.store_order('issue',num,6,null);
  old_code:=pass->>'code';
  if old_code is null or public.store_order('issue',num,12,null)->>'error' is distinct from 'duplicate'
    then raise exception 'duplicate'; end if;
  pass:=public.store_order('reissue',num,null,1);
  code:=pass->>'code';
  if code is null or code=old_code or public.store_order('lookup',num,null,null)->>'code' is not null then raise exception 'reissue'; end if;
  second_pass:=public.store_order('issue',num||'1',12,null);
  perform set_config('request.jwt.claim.sub',buyer::text,true);
  if public.store_redeem(old_code,true,buyer)->>'error' is distinct from 'invalid' then raise exception 'revoked'; end if;
  begin
    perform public.store_redeem(code,true,other_user);
    raise exception 'wrong account';
  exception when insufficient_privilege then null; end;
  result:=public.store_redeem(lower(replace(code,'-',' ')),false,buyer);
  if (result->>'months')::int is distinct from 6 or (select premium_until from public.get_membership()) is distinct from trial
    then raise exception 'preview'; end if;
  result:=public.store_redeem(code,true,buyer);
  if result->>'applied' is distinct from 'true' or public.store_redeem(code,true,buyer)->>'error' is distinct from 'already'
    then raise exception 'double grant'; end if;
  perform set_config('request.jwt.claim.sub',other_user::text,true);
  if public.store_redeem(code,true,other_user)->>'error' is distinct from 'used' then raise exception 'other user'; end if;
  perform set_config('request.jwt.claim.sub',buyer::text,true);
  result:=public.store_redeem(second_pass->>'code',true,buyer);
  reset role;
  expiry:=gcnote_private.add_store_months(gcnote_private.add_store_months(trial,6),12);
  if (result->>'premium_until')::timestamptz is distinct from expiry then raise exception 'stack'; end if;
  update public.profiles set premium_until=expiry+interval '168 hours' where id=buyer;
  insert into public.membership_transactions(user_id,source,source_id,previous_until,premium_until,created_at)
    values(buyer,'referral','bonus',expiry,expiry+interval '168 hours',clock_timestamp());
  update public.profiles set premium_until=now()-interval '1 day' where id=other_user;
  set local role authenticated;
  perform set_config('request.jwt.claim.sub',op::text,true);
  if public.store_order('cancel',num,null,2)->>'error' is distinct from 'changed'
    or public.store_order('reissue',num,null,3)->>'error' is distinct from 'used' then raise exception 'stale'; end if;
  result:=public.store_order('cancel',num,null,3);
  reset role;
  if (result->>'adjusted_until')::timestamptz is distinct from gcnote_private.add_store_months(trial,12)+interval '168 hours'
    then raise exception 'refund recalculation'; end if;
  set local role authenticated;
  result:=public.store_order('cancel',num||'1',null,2);
  if (result->>'adjusted_until')::timestamptz is distinct from trial+interval '168 hours'
    or public.store_order('cancel',num,null,4)->>'error' is distinct from 'cancelled' then raise exception 'refund twice'; end if;
  pass:=public.store_order('issue',num||'2',6,null);
  perform public.store_order('cancel',num||'2',null,1);
  second_pass:=public.store_order('issue',num||'3',12,null);
  perform set_config('request.jwt.claim.sub',other_user::text,true);
  if public.store_redeem(pass->>'code',true,other_user)->>'error' is distinct from 'invalid' then raise exception 'cancel unused'; end if;
  result:=public.store_redeem(second_pass->>'code',true,other_user);
  reset role;
  if (result->>'premium_until')::timestamptz is null or (result->>'premium_until')::timestamptz < gcnote_private.add_store_months(now(),12)
    then raise exception 'expired member'; end if;
end $checks$;
rollback;
select 'passed' as store_checks;
