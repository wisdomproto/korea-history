do $launch$
declare
  src text := pg_get_functiondef('gcnote_private.grant_initial_trial(uuid)'::regprocedure);
  old_expr text := 'now() + interval ''168 hours''';
  new_expr text := 'greatest(now(), timestamptz ''2027-01-01 00:00+09'') + interval ''168 hours''';
begin
  if strpos(src, old_expr) > 0 then
    execute replace(src, old_expr, new_expr);
  elsif strpos(src, new_expr)=0 then
    raise exception 'Review trial function first';
  end if;
  with eligible as (
    select p.id from public.profiles p
    join public.membership_transactions t on t.user_id=p.id
    where t.source='trial' and t.source_id='initial'
      and t.created_at < timestamptz '2027-01-01 00:00+09'
      and t.premium_until=p.premium_until
      and p.premium_until < timestamptz '2027-01-08 00:00+09'
      and not exists (select 1 from public.membership_transactions m where m.user_id=p.id and m.source<>'trial')
    for update of p
  ), adjusted as (
    update public.membership_transactions t
    set premium_until=timestamptz '2027-01-08 00:00+09'
    from eligible e where t.user_id=e.id and t.source='trial' and t.source_id='initial'
    returning t.user_id, t.premium_until
  )
  update public.profiles p set premium_until=a.premium_until from adjusted a where p.id=a.user_id;
end $launch$;
select count(*) as members, count(*) filter(where premium_until=timestamptz '2027-01-08 00:00+09') as aligned,
  (select strpos(prosrc,'greatest(now(), timestamptz')>0 from pg_proc where oid='gcnote_private.grant_initial_trial(uuid)'::regprocedure) as scheduled
from public.profiles;
