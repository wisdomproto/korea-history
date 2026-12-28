-- Run in a test project after supabase-member-directory.sql. No member data is printed.
begin;
do $check$
declare
  op uuid; other_id uuid:=gen_random_uuid(); info jsonb;
begin
  if has_function_privilege('anon','public.member_directory(text,text,integer,uuid)','execute')
    or has_table_privilege('authenticated','gcnote_private.member_readers','select')
    then raise exception 'Unexpected direct access'; end if;
  select user_id into strict op from gcnote_private.member_readers limit 1;
  insert into auth.users(id,created_at,is_anonymous) values(other_id,now(),false);
  insert into gcnote_private.store_operators(user_id) values(other_id);
  set local role authenticated;
  perform set_config('request.jwt.claim.sub',other_id::text,true);
  begin
    perform public.member_directory('','all',1,null);
    raise exception 'An unapproved operator was allowed to list members';
  exception when insufficient_privilege then null; end;
  begin
    perform public.member_directory('','all',1,op);
    raise exception 'An unapproved operator was allowed to see history';
  exception when insufficient_privilege then null; end;
  perform set_config('request.jwt.claim.sub',op::text,true);
  info:=public.member_directory(other_id::text,'all',1,null);
  if (info->>'total')::int is distinct from 1 or (info#>>'{rows,0,id}')::uuid is distinct from other_id
    then raise exception 'Member ID search failed'; end if;
  if jsonb_typeof(public.member_directory('','all',1,other_id)->'rows') is distinct from 'array'
    then raise exception 'History lookup failed'; end if;
  reset role;
end;
$check$;
rollback;
