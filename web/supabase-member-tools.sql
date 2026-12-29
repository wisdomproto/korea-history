-- After supabase-author-directory.sql and supabase-wrong-answers.sql.
begin;
create table public.member_messages (
  id uuid primary key,
  user_id uuid not null references public.profiles(id) on delete cascade,
  body text not null check (length(body) between 1 and 1000 and body ~ '[^[:space:]]'),
  created_at timestamptz not null default clock_timestamp(),
  read_at timestamptz
);
create index member_inbox on public.member_messages(user_id,created_at desc,id desc);
create index member_unread on public.member_messages(user_id) where read_at is null;
alter table public.member_messages enable row level security;
revoke all on public.member_messages from public,anon,authenticated;
grant select on public.member_messages to authenticated;
create policy inbox_self on public.member_messages for select to authenticated
  using (user_id=(select auth.uid()));

create table gcnote_private.study_days (
  member uuid not null references public.profiles(id) on delete cascade,
  day date not null,
  grades integer not null,
  notes integer not null,
  last_seen timestamptz not null,
  primary key(member,day)
);
alter table gcnote_private.study_days enable row level security;
revoke all on gcnote_private.study_days from public,anon,authenticated;

create function gcnote_private.record_study(owner_id uuid, kind text)
returns void language plpgsql security definer set search_path='' as $$
declare today date := (now() at time zone 'Asia/Seoul')::date;
begin
  if auth.uid() is null or owner_id is distinct from auth.uid() or coalesce((auth.jwt()->>'is_anonymous')::boolean,false)
    then raise insufficient_privilege; end if;
  if kind is null or kind not in ('grade','note') then raise invalid_parameter_value; end if;
  insert into gcnote_private.study_days as s(member,day,grades,notes,last_seen)
    values(owner_id,today,(kind='grade')::int,(kind='note')::int,now())
    on conflict(member,day) do update set grades=s.grades+excluded.grades,
      notes=s.notes+excluded.notes, last_seen=greatest(s.last_seen,excluded.last_seen);
  delete from gcnote_private.study_days where member=owner_id and day<today-29;
end;
$$;
create function public.record_study(owner_id uuid, kind text)
returns void language sql security invoker set search_path='' as $$
  select gcnote_private.record_study(owner_id,kind)
$$;

create function gcnote_private.read_member_message(message_id uuid)
returns timestamptz language plpgsql security definer set search_path='' as $$
declare stamp timestamptz;
begin
  if auth.uid() is null then raise insufficient_privilege; end if;
  update public.member_messages set read_at=coalesce(read_at,now())
    where id=message_id and user_id=auth.uid() returning read_at into stamp;
  return stamp;
end;
$$;
create function public.read_member_message(message_id uuid)
returns timestamptz language sql security invoker set search_path='' as $$
  select gcnote_private.read_member_message(message_id)
$$;
revoke all on function public.record_study(uuid,text),gcnote_private.record_study(uuid,text),
  public.read_member_message(uuid),gcnote_private.read_member_message(uuid) from public,anon,authenticated;
grant execute on function public.record_study(uuid,text),gcnote_private.record_study(uuid,text),
  public.read_member_message(uuid),gcnote_private.read_member_message(uuid) to authenticated;

-- The browser never receives proof. Only the authenticated author server sends it.
create function gcnote_private.author_member_action(target uuid, action text, request_id uuid,
  content text, expected_until timestamptz, proof text)
returns jsonb language plpgsql security definer set search_path='' as $$
declare
  prev timestamptz; expiry timestamptz; saved public.member_messages%rowtype;
  today date := (now() at time zone 'Asia/Seoul')::date;
begin
  if proof is null or length(proof)<>64 or not exists (
    select 1 from gcnote_private.directory_config where key_hash=encode(sha256(convert_to(proof,'UTF8')),'hex')
  ) then raise insufficient_privilege; end if;
  if not exists(select 1 from auth.users where id=target and deleted_at is null and is_anonymous is not true)
    then return '{"error":"missing"}'; end if;
  if action='overview' then
    return jsonb_build_object(
      'days', (select coalesce(jsonb_agg(jsonb_build_object('day',day,'grades',grades,'notes',notes,
        'last',last_seen) order by day desc),'[]') from gcnote_private.study_days where member=target and day>=today-29),
      'today',today,
      'review', (select jsonb_build_object('saved',count(*),'resolved',count(*) filter(where answer->>'resolved'='true'))
        from gcnote_review.answers where owner_id=target and answer is not null),
      'messages', (select coalesce(jsonb_agg(to_jsonb(m) order by created_at desc,id desc),'[]')
        from (select id,body,created_at,read_at from public.member_messages where user_id=target order by created_at desc,id desc limit 10) m)
    );
  end if;
  if request_id is null or content is null then raise invalid_parameter_value; end if;
  select premium_until into prev from public.profiles where id=target for update;
  if not found then return '{"error":"missing"}'; end if;
  if action='message' then
    insert into public.member_messages(id,user_id,body) values(request_id,target,btrim(content))
      on conflict(id) do nothing;
    select * into strict saved from public.member_messages where id=request_id and user_id=target and body=btrim(content);
    return jsonb_build_object('id',saved.id);
  elsif action='expiry' then
    if content !~ '^20[0-9]{2}-[0-9]{2}-[0-9]{2}$' then raise invalid_parameter_value; end if;
    expiry := ((content::date + 1)::timestamp at time zone 'Asia/Seoul') - interval '1 microsecond';
    if exists(select 1 from public.membership_transactions where user_id=target and source='adjustment'
      and source_id='manual:'||request_id::text and premium_until=expiry)
      then return jsonb_build_object('until',prev); end if;
    if prev is distinct from expected_until then return '{"error":"changed"}'; end if;
    if prev is distinct from expiry then
      insert into public.membership_transactions(user_id,source,source_id,previous_until,premium_until,created_at)
        values(target,'adjustment','manual:'||request_id::text,prev,expiry,clock_timestamp());
      update public.profiles set premium_until=expiry where id=target;
    end if;
    return jsonb_build_object('until',expiry);
  end if;
  raise invalid_parameter_value;
end;
$$;
create function public.author_member_action(target uuid, action text, request_id uuid,
  content text, expected_until timestamptz, proof text)
returns jsonb language sql security invoker set search_path='' as $$
  select gcnote_private.author_member_action(target,action,request_id,content,expected_until,proof)
$$;
revoke all on function public.author_member_action(uuid,text,uuid,text,timestamptz,text),
  gcnote_private.author_member_action(uuid,text,uuid,text,timestamptz,text) from public,anon,authenticated,service_role;
grant execute on function public.author_member_action(uuid,text,uuid,text,timestamptz,text),
  gcnote_private.author_member_action(uuid,text,uuid,text,timestamptz,text) to anon;
notify pgrst,'reload schema';
commit;
