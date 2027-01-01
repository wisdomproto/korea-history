-- Apply after supabase-member-tools.sql. Leave the previous RPC signatures in
-- place for open tabs and for deployments still running the previous build.
begin;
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
    return gcnote_private.directory_rows(query_text,filter_key,page_no,detail_id);
  end if;
  if length(q)>254 or page_no is null or page_no not between 1 and 1000000
    or filter_key is null or filter_key not in ('all','active','soon','expired','none','pending')
    or sort_key is null or sort_key not in ('study_desc','study_asc','grades_desc','grades_asc',
      'invites_desc','invites_asc','joined_desc','joined_asc','expiry_desc','expiry_asc')
    then raise invalid_parameter_value; end if;

  with members as (
    select u.id,coalesce(u.email,p.email) email,u.created_at,u.last_sign_in_at,
      u.raw_app_meta_data->>'provider' provider,p.premium_until,
      case when p.premium_until is null and u.raw_app_meta_data->>'provider'='email'
        and u.email_confirmed_at is null and u.last_sign_in_at is null then 'pending'
        when p.premium_until is null then 'none'
        when p.premium_until<=at_time then 'expired'
        when p.premium_until<=at_time + interval '72 hours' then 'soon'
        else 'active' end as status
    from auth.users u left join public.profiles p on p.id=u.id
    where u.deleted_at is null and u.is_anonymous is not true
  ), matches as (
    select m.* from members m
    where (filter_key='all' or status=filter_key or (filter_key='active' and status='soon'))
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
      'pending',count(*) filter(where status='pending'),'none',count(*) filter(where status='none')),
    'total',(select count(*) from matches),
    'rows',coalesce((select jsonb_agg(to_jsonb(paged)-'position_no' order by position_no) from paged),'[]'::jsonb)
  ) into result from members;
  return result;
end;
$$;
create or replace function public.member_directory(query_text text,filter_key text,page_no integer,detail_id uuid,sort_key text)
returns jsonb language sql stable security invoker set search_path='' as $$
  select gcnote_private.sorted_directory(query_text,filter_key,page_no,detail_id,sort_key,null)
$$;
create or replace function public.author_directory(query_text text,filter_key text,page_no integer,detail_id uuid,proof text,sort_key text)
returns jsonb language sql stable security invoker set search_path='' as $$
  select gcnote_private.sorted_directory(query_text,filter_key,page_no,detail_id,sort_key,proof)
$$;
revoke all on function gcnote_private.sorted_directory(text,text,integer,uuid,text,text),
  public.member_directory(text,text,integer,uuid,text),
  public.author_directory(text,text,integer,uuid,text,text) from public,anon,authenticated,service_role;
grant execute on function gcnote_private.sorted_directory(text,text,integer,uuid,text,text) to anon,authenticated;
grant execute on function public.member_directory(text,text,integer,uuid,text) to authenticated;
grant execute on function public.author_directory(text,text,integer,uuid,text,text) to anon;
notify pgrst,'reload schema';
commit;
