-- Only synthetic accounts. The test proof exists solely in this rolled-back transaction.
begin;
do $checks$
declare
  a uuid:=gen_random_uuid(); b uuid:=gen_random_uuid(); msg uuid:=gen_random_uuid();
  edit uuid:=gen_random_uuid(); proof text:=encode(extensions.gen_random_bytes(32),'hex');
  initial timestamptz; result jsonb; stamp timestamptz;
begin
  insert into auth.users(id,created_at,is_anonymous) values (a,now(),false),(b,now(),false);
  select premium_until into strict initial from public.profiles where id=a;
  update gcnote_private.directory_config set key_hash=encode(sha256(convert_to(proof,'UTF8')),'hex');
  if not found then raise exception 'Directory not configured'; end if;
  set local role anon;
  if has_table_privilege('public.member_messages','select') then raise exception 'Anon read'; end if;
  begin
    perform public.author_member_action(a,'message',msg,'test',null,null);
    raise exception 'Missing proof accepted';
  exception when insufficient_privilege then null; end;
  perform public.author_member_action(a,'message',msg,'test',null,proof);
  perform public.author_member_action(a,'message',msg,'test',null,proof);
  result:=public.author_member_action(a,'expiry',edit,'2028-02-29',initial,proof);
  if (result->>'until')::timestamptz is distinct from '2028-02-29 23:59:59.999999+09'::timestamptz
    then raise exception 'KST expiry'; end if;
  perform public.author_member_action(a,'expiry',edit,'2028-02-29',initial,proof);
  if public.author_member_action(a,'expiry',gen_random_uuid(),'2027-01-01',initial,proof)->>'error' is distinct from 'changed'
    then raise exception 'Concurrent edit'; end if;
  reset role;
  if (select count(*) from public.membership_transactions where user_id=a and source='adjustment')<>1
     or gcnote_private.store_recalculate(a) is distinct from (result->>'until')::timestamptz
    then raise exception 'Ledger replay'; end if;
  set local role authenticated;
  perform set_config('request.jwt.claim.sub',b::text,true);
  if has_function_privilege('public.author_member_action(uuid,text,uuid,text,timestamptz,text)','execute')
    or has_table_privilege('public.member_messages','insert') or has_table_privilege('public.member_messages','update')
    or exists(select 1 from public.member_messages where id=msg) or public.read_member_message(msg) is not null
    then raise exception 'Cross-account access'; end if;
  begin
    perform public.record_study(a,'grade');
    raise exception 'Cross-account tracking';
  exception when insufficient_privilege then null; end;
  perform set_config('request.jwt.claim.sub',a::text,true);
  perform public.record_study(a,'grade');
  perform public.record_study(a,'note');
  if (select count(*) from public.member_messages where user_id=a and read_at is null)<>1
    then raise exception 'Unread / duplicate'; end if;
  stamp:=public.read_member_message(msg);
  if stamp is null or public.read_member_message(msg) is distinct from stamp
    or exists(select 1 from public.member_messages where id=msg and read_at is null)
    then raise exception 'Read state'; end if;
  reset role;
  set local role anon;
  result:=public.author_member_action(a,'overview',null,null,null,proof);
  if result#>>'{days,0,grades}' is distinct from '1' or result#>>'{days,0,notes}' is distinct from '1'
     or result#>>'{messages,0,read_at}' is null then raise exception 'Overview'; end if;
  reset role;
end;
$checks$;
rollback;
