-- Apply once after supabase-membership.sql. Capture only the two approved operators.
begin;
create table gcnote_private.member_readers (
  user_id uuid primary key references gcnote_private.store_operators(user_id) on delete cascade
);
alter table gcnote_private.member_readers enable row level security;
revoke all on gcnote_private.member_readers from public, anon, authenticated;
insert into gcnote_private.member_readers select user_id from gcnote_private.store_operators;
do $$begin
  if (select count(*) from gcnote_private.member_readers) <> 2 then
    raise exception 'Review the member reader list before rollout';
  end if;
end$$;

create function gcnote_private.member_directory(query_text text, filter_key text, page_no integer, detail_id uuid)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare
  q text := lower(trim(coalesce(query_text,'')));
  at_time timestamptz := statement_timestamp();
  result jsonb;
begin
  if auth.uid() is null or not exists (
    select 1 from gcnote_private.member_readers where user_id=auth.uid()
  ) then raise insufficient_privilege; end if;
  if length(q)>254 or page_no is null or page_no not between 1 and 1000000
    or filter_key is null or filter_key not in ('all','active','soon','expired','none') then
    raise invalid_parameter_value;
  end if;

  if detail_id is not null then
    select jsonb_build_object(
      'total',(select count(*) from public.membership_transactions where user_id=detail_id),
      'rows',coalesce(jsonb_agg(to_jsonb(t) order by t.created_at desc,t.id desc),'[]'::jsonb)
    ) into result from (
      select m.id,m.created_at,m.source,m.purchase_months,m.previous_until,m.premium_until,o.order_no
      from public.membership_transactions m
      left join gcnote_private.store_orders o on o.id::text=m.source_id and o.redeemed_by=m.user_id
        and m.source in ('purchase','adjustment')
      where m.user_id=detail_id
      order by m.created_at desc,m.id desc limit 20 offset ((page_no-1)*20)
    ) t;
    return result;
  end if;

  with members as (
    select u.id,coalesce(u.email,p.email) email,u.created_at,u.last_sign_in_at,
      u.raw_app_meta_data->>'provider' provider,p.premium_until,
      case when p.premium_until is null then 'none'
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
  ), paged as (
    select * from matches order by created_at desc,id limit 20 offset ((page_no-1)*20)
  )
  select jsonb_build_object(
    'counts',jsonb_build_object('all',count(*),'active',count(*) filter(where status in ('active','soon')),
      'soon',count(*) filter(where status='soon'),'expired',count(*) filter(where status='expired'),
      'none',count(*) filter(where status='none')),
    'total',(select count(*) from matches),
    'rows',coalesce((select jsonb_agg(to_jsonb(paged) order by created_at desc,id) from paged),'[]'::jsonb)
  ) into result from members;
  return result;
end;
$$;
create function public.member_directory(query_text text,filter_key text,page_no integer,detail_id uuid)
returns jsonb language sql stable security invoker set search_path = '' as $$
  select gcnote_private.member_directory(query_text,filter_key,page_no,detail_id)
$$;
revoke all on function public.member_directory(text,text,integer,uuid),
  gcnote_private.member_directory(text,text,integer,uuid) from public,anon,authenticated;
grant execute on function public.member_directory(text,text,integer,uuid),
  gcnote_private.member_directory(text,text,integer,uuid) to authenticated;
notify pgrst, 'reload schema';
commit;
