-- Run inside a transaction. No real member details are returned.
begin;
do $test$
declare
  tag text := 'sort-'||gen_random_uuid()::text;
  member_id uuid;
  inviter_id uuid;
  ticket_id uuid := gen_random_uuid();
  op uuid := (select user_id from gcnote_private.member_readers limit 1);
  today date := (now() at time zone 'Asia/Seoul')::date;
  stamp timestamptz := now()-interval '1 day';
  first_page jsonb; next_page jsonb; result jsonb;
  proof text := encode(extensions.gen_random_bytes(32),'hex');
begin
  for n in 1..23 loop
    member_id:=gen_random_uuid();
    insert into auth.users(id,email,created_at,is_anonymous)
      values(member_id,tag||'-'||n||'@example.invalid',now()-n*interval '1 day',false);
    if n<23 then
      insert into gcnote_private.study_days(member,day,grades,notes,last_seen)
        values(member_id,today-1,n,1,stamp+n*interval '1 second'),
          (member_id,today-29,1,0,stamp-interval '28 days'),
          (member_id,today-30,1000,0,stamp-interval '29 days');
    end if;
    if n<=2 then
      update public.profiles set premium_until=now()+(5+n)*interval '1 day' where id=member_id;
    end if;
  end loop;
  update auth.users set raw_app_meta_data='{"provider":"email"}'::jsonb
    where email in (tag||'-1@example.invalid',tag||'-23@example.invalid');
  select id into strict inviter_id from auth.users where email=tag||'-22@example.invalid';
  insert into gcnote_private.invitations(ticket,inviter,invitee,rewarded_at)
    select ticket_id,inviter_id,id,now() from auth.users where email=tag||'-1@example.invalid';
  insert into public.membership_transactions(user_id,source,source_id,premium_until)
    values(inviter_id,'referral',ticket_id::text,now()+interval '7 days');
  insert into gcnote_private.invitations(inviter,invitee)
    select inviter_id,id from auth.users where email=tag||'-2@example.invalid';
  insert into gcnote_private.invitations(inviter) values(inviter_id);
  update gcnote_private.directory_config set key_hash=encode(sha256(convert_to(proof,'UTF8')),'hex') where singleton;
  set local role anon;
  begin
    perform public.author_directory(tag,'all',1,null,null,'grades_desc');
    raise exception 'Missing proof accepted';
  exception when insufficient_privilege then null; end;
  first_page:=public.author_directory(tag,'all',1,null,proof,'grades_desc');
  next_page:=public.author_directory(tag,'all',2,null,proof,'grades_desc');
  if first_page->>'total' is distinct from '23' or jsonb_array_length(first_page->'rows')<>20
    or first_page#>>'{rows,0,grades_30d}' is distinct from '23'
    or first_page#>>'{rows,19,grades_30d}' is distinct from '4'
    or next_page#>>'{rows,0,grades_30d}' is distinct from '3'
    or next_page#>>'{rows,2,grades_30d}' is distinct from '0'
    then raise exception 'Page boundary / 30 day count'; end if;
  result:=public.author_directory(tag,'all',1,null,proof,'grades_asc');
  if result#>>'{rows,0,grades_30d}' is distinct from '0' then raise exception 'Grades asc'; end if;
  result:=public.author_directory(tag,'all',1,null,proof,'invites_desc');
  if result#>>'{rows,0,id}' is distinct from inviter_id::text
    or result#>>'{rows,0,invite_total}' is distinct from '2'
    or result#>>'{rows,0,invite_successes}' is distinct from '1'
    or result#>>'{rows,0,grades_30d}' is distinct from '23'
    or result#>>'{rows,1,invite_total}' is distinct from '0'
    then raise exception 'Invite counts, duplicate joins, unclaimed tickets or grades'; end if;
  result:=public.author_directory(tag,'active',1,null,proof,'study_desc');
  if result->>'total' is distinct from '2' or result#>>'{rows,0,grades_30d}' is distinct from '3'
    then raise exception 'Filtered study desc'; end if;
  result:=public.author_directory(tag,'pending',1,null,proof,'joined_desc');
  if result->>'total' is distinct from '1' or result#>>'{rows,0,status}' is distinct from 'pending'
    or result#>>'{rows,0,id}' is distinct from member_id::text
    then raise exception 'Pending email only'; end if;
  if public.author_directory(tag,'none',1,null,proof,'joined_desc')->>'total' is distinct from '20'
    then raise exception 'Pending must not count as no pass'; end if;
  reset role;
  set local role authenticated;
  perform set_config('request.jwt.claim.sub',member_id::text,true);
  begin
    perform public.member_directory(tag,'all',1,null,'grades_asc');
    raise exception 'Unauthorized user';
  exception when insufficient_privilege then null; end;
  perform set_config('request.jwt.claim.sub',op::text,true);
  result:=public.member_directory(tag,'all',2,null,'invites_asc');
  if result#>>'{rows,2,id}' is distinct from inviter_id::text then raise exception 'Invite page boundary'; end if;
  result:=public.member_directory(tag,'active',1,null,'invites_desc');
  if result#>>'{rows,0,invite_total}' is distinct from '0' then raise exception 'Invite filter'; end if;
  result:=public.member_directory(tag,'all',1,null,'study_asc');
  if result#>>'{rows,0,grades_30d}' is distinct from '2' then raise exception 'Study asc'; end if;
  result:=public.member_directory(tag,'all',2,null,'study_asc');
  if result#>>'{rows,2,id}' is distinct from member_id::text or result#>>'{rows,2,last_study_at}' is not null
    then raise exception 'Missing activity last'; end if;
  if public.member_directory(tag,'all',1,null,'joined_asc')#>>'{rows,0,id}' is distinct from member_id::text
    or public.member_directory(tag,'all',1,null,'joined_desc')#>>'{rows,0,grades_30d}' is distinct from '2'
    or public.member_directory(tag,'all',1,null,'expiry_asc')#>>'{rows,0,grades_30d}' is distinct from '2'
    or public.member_directory(tag,'all',1,null,'expiry_desc')#>>'{rows,0,grades_30d}' is distinct from '3'
    then raise exception 'Joined / expiry sort'; end if;
  if jsonb_typeof(public.member_directory('','all',1,member_id,'study_desc')->'rows') is distinct from 'array'
    then raise exception 'History'; end if;
  reset role;
end;
$test$;
rollback;
