-- Apply once after supabase-member-directory.sql. Populate directory_config
-- separately with only the SHA-256 hex digest of a random 32-byte hex proof.
-- Only the Railway server gets MEMBER_DIRECTORY_CONFIG {url,publishableKey,proof}.
begin;
create table gcnote_private.directory_config (
  singleton boolean primary key default true check(singleton),
  key_hash text not null check(key_hash ~ '^[0-9a-f]{64}$')
);
alter table gcnote_private.directory_config enable row level security;
revoke all on gcnote_private.directory_config from public, anon, authenticated;

-- Extract the existing query once, preserving pagination, filters and columns.
-- Only the two guarded functions below can invoke it.
do $migration$
declare
  src text;
  start_guard integer;
  end_guard integer;
begin
  select prosrc into strict src from pg_proc where oid='gcnote_private.member_directory(text,text,integer,uuid)'::regprocedure;
  start_guard := strpos(src,'if auth.uid() is null');
  end_guard := strpos(src,'if length(q)');
  if start_guard=0 or end_guard<=start_guard or strpos(substr(src,start_guard,end_guard-start_guard),'member_readers')=0 then
    raise exception 'Unexpected directory definition';
  end if;
  execute format('create function gcnote_private.directory_rows(query_text text, filter_key text, page_no integer, detail_id uuid) returns jsonb language plpgsql stable security invoker set search_path = %L as %L', '', left(src,start_guard-1)||substr(src,end_guard));
end;
$migration$;
revoke all on function gcnote_private.directory_rows(text,text,integer,uuid) from public, anon, authenticated, service_role;

create or replace function gcnote_private.member_directory(query_text text, filter_key text, page_no integer, detail_id uuid)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
begin
  if auth.uid() is null or not exists (select 1 from gcnote_private.member_readers where user_id=auth.uid()) then
    raise insufficient_privilege;
  end if;
  return gcnote_private.directory_rows(query_text,filter_key,page_no,detail_id);
end;
$$;
create function gcnote_private.author_directory(query_text text, filter_key text, page_no integer, detail_id uuid, proof text)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
begin
  if proof is null or length(proof)<>64 or not exists (
    select 1 from gcnote_private.directory_config where key_hash=encode(sha256(convert_to(proof,'UTF8')),'hex')
  ) then raise insufficient_privilege; end if;
  return gcnote_private.directory_rows(query_text,filter_key,page_no,detail_id);
end;
$$;
create function public.author_directory(query_text text, filter_key text, page_no integer, detail_id uuid, proof text)
returns jsonb language sql stable security invoker set search_path = '' as $$
  select gcnote_private.author_directory(query_text,filter_key,page_no,detail_id,proof)
$$;
revoke all on function public.author_directory(text,text,integer,uuid,text),gcnote_private.author_directory(text,text,integer,uuid,text) from public,anon,authenticated,service_role;
grant execute on function public.author_directory(text,text,integer,uuid,text),gcnote_private.author_directory(text,text,integer,uuid,text) to anon;
do $check$
begin
  if has_function_privilege('anon','gcnote_private.directory_rows(text,text,integer,uuid)','execute') or has_table_privilege('anon','gcnote_private.directory_config','select') then raise exception 'Excess privileges'; end if;
  begin
    perform public.author_directory('','all',1,null,repeat('0',64));
    raise exception 'Invalid proof accepted';
  exception when insufficient_privilege then null; end;
  perform set_config('request.jwt.claim.sub',(select user_id::text from gcnote_private.member_readers limit 1),true);
  perform public.member_directory('','all',1,null);
end;
$check$;
notify pgrst, 'reload schema';
commit;
