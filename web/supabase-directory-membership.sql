-- Apply after supabase-directory-sort.sql. Existing RPC signatures and grants remain intact.
begin;
-- Source classification follows the same grant replay as the account screen.
-- Only the guarded directory functions can call this private helper.
create or replace function gcnote_private.directory_membership(member_id uuid, valid_until timestamptz, at_time timestamptz)
returns table(membership_kind text, trial_started boolean, converted boolean)
language plpgsql stable security invoker set search_path='' as $$
declare
  item record;
  expiry timestamptz;
  paid_until timestamptz;
  latest_grant text := 'adjusted';
  free_grant text := 'adjusted';
  purchased boolean := false;
begin
  trial_started := false;
  for item in
    select t.* from public.membership_transactions t
    where t.user_id=member_id
    order by t.created_at,t.id
  loop
    if item.source='trial' then
      trial_started := true;
      expiry := item.premium_until;
      paid_until := null;
      latest_grant := 'trial';
      free_grant := 'trial';
    elsif item.source='purchase' then
      if exists(select 1 from public.membership_transactions a
        where a.user_id=member_id and a.source='adjustment'
          and a.purchase_months is not null and a.source_id=item.source_id)
      then continue; end if;
      purchased := true;
      expiry := case when item.purchase_months is null then item.premium_until
        else gcnote_private.add_store_months(greatest(expiry,item.created_at),item.purchase_months) end;
      paid_until := expiry;
      latest_grant := 'paid';
    elsif item.source='referral' then
      expiry := greatest(expiry,item.created_at)+interval '168 hours';
      latest_grant := 'referral';
      free_grant := 'referral';
    elsif item.source='adjustment' and item.purchase_months is null then
      expiry := item.premium_until;
      paid_until := case when latest_grant='paid' then expiry
        when paid_until is not null then least(paid_until,expiry) end;
    end if;
  end loop;
  converted := trial_started and purchased;
  membership_kind := case when valid_until is null or valid_until<=at_time then 'inactive'
    when paid_until>at_time then 'paid' else free_grant end;
  return next;
end;
$$;
revoke all on function gcnote_private.directory_membership(uuid,timestamptz,timestamptz) from public,anon,authenticated,service_role;

create or replace function gcnote_private.sorted_directory(query_text text,filter_key text,page_no integer,
  detail_id uuid,sort_key text,proof text)
returns jsonb language plpgsql stable security definer set search_path='' as $$
declare
  q text := lower(trim(coalesce(query_text,'')));
  at_time timestamptz := statement_timestamp();
  today date := (at_time at time zone 'Asia/Seoul')::date;
  result jsonb;
begin
  if auth.uid() is not null then
    if not exists(select 1 from gcnote_private.member_readers where user_id=auth.uid())
      then raise insufficient_privilege; end if;
  elsif proof is null or length(proof)<>64 or not exists (
    select 1 from gcnote_private.directory_config where key_hash=encode(sha256(convert_to(proof,'UTF8')),'hex')
  ) then raise insufficient_privilege; end if;
  if detail_id is not null then
    select gcnote_private.directory_rows(query_text,filter_key,page_no,detail_id)
      || jsonb_build_object('membership_kind',k.membership_kind) into result
    from gcnote_private.directory_membership(detail_id,
      (select p.premium_until from public.profiles p where p.id=detail_id),at_time) k;
    return result;
  end if;
  if length(q)>254 or page_no is null or page_no not between 1 and 1000000
    or filter_key is null or filter_key not in ('all','active','soon','expired','none','pending','trial','paid','referral','adjusted','converted')
    or sort_key is null or sort_key not in ('study_desc','study_asc','grades_desc','grades_asc',
      'invites_desc','invites_asc','joined_desc','joined_asc','expiry_desc','expiry_asc')
    then raise invalid_parameter_value; end if;

  with members as (
    select u.id,coalesce(u.email,p.email) email,u.created_at,u.last_sign_in_at,
      u.raw_app_meta_data->>'provider' provider,p.premium_until,k.membership_kind,k.trial_started,k.converted,
      case when p.premium_until is null and u.raw_app_meta_data->>'provider'='email'
        and u.email_confirmed_at is null and u.last_sign_in_at is null then 'pending'
        when p.premium_until is null then 'none'
        when p.premium_until<=at_time then 'expired'
        when p.premium_until<=at_time + interval '72 hours' then 'soon'
        else 'active' end as status
    from auth.users u left join public.profiles p on p.id=u.id
    cross join lateral gcnote_private.directory_membership(u.id,p.premium_until,at_time) k
    where u.deleted_at is null and u.is_anonymous is not true
  ), matches as (
    select m.* from members m
    where (filter_key='all' or status=filter_key or (filter_key='active' and status='soon')
      or membership_kind=filter_key or (filter_key='converted' and converted))
      and (q='' or strpos(lower(m.email),q)>0 or starts_with(m.id::text,q)
        or exists(select 1 from gcnote_private.store_orders o where o.order_no=q and o.redeemed_by=m.id))
  ), activity as (
    select member,max(last_seen) as last_study_at,
      sum(grades) filter(where day between today-29 and today) as grade_count
    from gcnote_private.study_days group by member
  -- Match invite_status(): a paid-out referral stays credited after account deletion.
  -- Unclaimed tickets (link visits or incomplete sign-ups) don't count.
  ), rewards as (
    select user_id,count(*) as successes from public.membership_transactions
    where source='referral' group by user_id
  ), pending as (
    select inviter,count(*) as in_progress from gcnote_private.invitations
    where invitee is not null and rewarded_at is null group by inviter
  ), summary as (
    select m.*,a.last_study_at,coalesce(a.grade_count,0) as grades_30d,
      coalesce(r.successes,0) as invite_successes,
      coalesce(r.successes,0)+coalesce(p.in_progress,0) as invite_total
    from matches m left join activity a on a.member=m.id
    left join rewards r on r.user_id=m.id
    left join pending p on p.inviter=m.id
  ), ranked as (
    select s.*,row_number() over (order by
      case when sort_key='study_desc' then last_study_at end desc nulls last,
      case when sort_key='study_asc' then last_study_at end asc nulls last,
      case when sort_key='grades_desc' then grades_30d end desc,
      case when sort_key='grades_asc' then grades_30d end asc,
      case when sort_key='invites_desc' then invite_total end desc,
      case when sort_key='invites_asc' then invite_total end asc,
      case when sort_key in ('invites_desc','invites_asc') then invite_successes end desc,
      case when sort_key='expiry_desc' then premium_until end desc nulls last,
      case when sort_key='expiry_asc' then premium_until end asc nulls last,
      case when sort_key='joined_asc' then created_at end asc nulls last,
      created_at desc nulls last,id
    ) as position_no from summary s
  ), paged as (
    select * from ranked order by position_no limit 20 offset ((page_no-1)*20)
  )
  select jsonb_build_object(
    'counts',jsonb_build_object('all',count(*),'active',count(*) filter(where status in ('active','soon')),
      'soon',count(*) filter(where status='soon'),'expired',count(*) filter(where status='expired'),
      'pending',count(*) filter(where status='pending'),'none',count(*) filter(where status='none'),
      'trial',count(*) filter(where membership_kind='trial'),'paid',count(*) filter(where membership_kind='paid'),
      'referral',count(*) filter(where membership_kind='referral'),'adjusted',count(*) filter(where membership_kind='adjusted'),
      'converted',count(*) filter(where converted)),
    'conversion',jsonb_build_object('trial_started',count(*) filter(where trial_started),
      'converted',count(*) filter(where converted)),
    'total',(select count(*) from matches),
    'rows',coalesce((select jsonb_agg(to_jsonb(paged)-'position_no'-'trial_started'-'converted' order by position_no) from paged),'[]'::jsonb)
  ) into result from members;
  return result;
end;
$$;
notify pgrst,'reload schema';
commit;
