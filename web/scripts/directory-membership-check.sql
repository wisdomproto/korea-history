-- Run after supabase-directory-membership.sql. Synthetic records are rolled back.
begin;
do $tests$
declare
  tag text := 'membership-check-'||gen_random_uuid()::text;
  op uuid := (select user_id from gcnote_private.member_readers limit 1);
  ids uuid[] := array[gen_random_uuid(),gen_random_uuid(),gen_random_uuid(),gen_random_uuid(),gen_random_uuid(),gen_random_uuid()];
  stamp timestamptz := now();
  trial_end timestamptz := stamp+interval '5 days';
  paid_end timestamptz := gcnote_private.add_store_months(trial_end,3);
  baseline jsonb; result jsonb;
begin
  if has_function_privilege('anon','gcnote_private.directory_membership(uuid,timestamptz,timestamptz)','execute')
    or has_function_privilege('authenticated','gcnote_private.directory_membership(uuid,timestamptz,timestamptz)','execute')
    then raise exception 'Private membership helper exposed'; end if;
  set local role authenticated;
  perform set_config('request.jwt.claim.sub',op::text,true);
  baseline := public.member_directory('','all',1,null,'joined_desc');
  reset role;

  for n in 1..6 loop
    insert into auth.users(id,email,created_at,is_anonymous,raw_app_meta_data)
      values(ids[n],tag||'-'||n||'@example.invalid',stamp-interval '2 days',false,'{"provider":"email"}');
    if n<6 then
      insert into public.membership_transactions(user_id,source,source_id,premium_until,created_at)
        values(ids[n],'trial','initial',case when n=4 then stamp-interval '4 months' else trial_end end,
          case when n=4 then stamp-interval '5 months' else stamp-interval '2 days' end);
      update public.profiles set premium_until=trial_end where id=ids[n];
    end if;
  end loop;
  -- Adjusted trial and refunded purchase both remain trial members.
  insert into public.membership_transactions(user_id,source,source_id,premium_until,created_at)
    values(ids[1],'adjustment','manual:test',trial_end+interval '1 day',stamp);
  update public.profiles set premium_until=trial_end+interval '1 day' where id=ids[1];

  insert into public.membership_transactions(user_id,source,source_id,purchase_months,premium_until,created_at)
    values(ids[2],'purchase','paid',3,paid_end,stamp-interval '1 day'),
      (ids[3],'purchase','refunded',3,paid_end,stamp-interval '1 day'),
      (ids[3],'adjustment','refunded',3,trial_end,stamp),
      (ids[4],'purchase','historical',3,stamp-interval '1 month',stamp-interval '4 months');
  update public.profiles set premium_until=paid_end where id=ids[2];
  update public.profiles set premium_until=stamp-interval '1 month' where id=ids[4];
  insert into public.membership_transactions(user_id,source,source_id,premium_until,created_at)
    values(ids[5],'referral','bonus',trial_end+interval '7 days',stamp);
  update public.profiles set premium_until=trial_end+interval '7 days' where id=ids[5];

  set local role authenticated;
  result := public.member_directory(tag,'all',1,null,'joined_desc');
  if result->>'total' is distinct from '6'
    or (result#>>'{counts,trial}')::int-(baseline#>>'{counts,trial}')::int<>2
    or (result#>>'{counts,paid}')::int-(baseline#>>'{counts,paid}')::int<>1
    or (result#>>'{counts,referral}')::int-(baseline#>>'{counts,referral}')::int<>1
    or (result#>>'{conversion,trial_started}')::int-(baseline#>>'{conversion,trial_started}')::int<>5
    or (result#>>'{conversion,converted}')::int-(baseline#>>'{conversion,converted}')::int<>2
    then raise exception 'Membership count or conversion mismatch'; end if;
  if public.member_directory(tag,'trial',1,null,'joined_desc')->>'total' is distinct from '2'
    or public.member_directory(tag,'paid',1,null,'joined_desc')->>'total' is distinct from '1'
    or public.member_directory(tag,'converted',1,null,'joined_desc')->>'total' is distinct from '2'
    or public.member_directory(tag,'referral',1,null,'joined_desc')->>'total' is distinct from '1'
    or public.member_directory('','all',1,ids[3],'joined_desc')->>'membership_kind' is distinct from 'trial'
    then raise exception 'Membership filter or history mismatch'; end if;
  perform set_config('request.jwt.claim.sub',ids[1]::text,true);
  begin
    perform public.member_directory(tag,'paid',1,null,'joined_desc');
    raise exception 'Unauthorized member accepted';
  exception when insufficient_privilege then null; end;
  reset role;
end;
$tests$;
rollback;
select 'membership directory checks passed' as result;
