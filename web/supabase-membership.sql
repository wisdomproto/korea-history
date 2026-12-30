-- Apply to the existing gcnote project after supabase-setup.sql.
-- profiles already exists in production and is the canonical entitlement record.
begin;

create schema if not exists gcnote_private;
revoke all on schema gcnote_private from public, anon, authenticated;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text,
  premium_until timestamptz,
  referral_code text unique,
  referred_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;
drop policy if exists "profiles self select" on public.profiles;
create policy "profiles self select" on public.profiles
  for select to authenticated using ((select auth.uid()) = id);
drop policy if exists "profiles self update" on public.profiles;
revoke all on public.profiles from public, anon, authenticated;
grant select on public.profiles to authenticated;

create table if not exists public.membership_transactions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  source text not null check (source in ('trial', 'referral', 'purchase', 'adjustment')),
  source_id text not null,
  previous_until timestamptz,
  premium_until timestamptz not null,
  created_at timestamptz not null default now(),
  unique (user_id, source, source_id)
);
create index if not exists membership_transactions_user_created_idx
  on public.membership_transactions (user_id, created_at desc);
alter table public.membership_transactions enable row level security;
drop policy if exists "membership transactions self select" on public.membership_transactions;
create policy "membership transactions self select" on public.membership_transactions
  for select to authenticated using ((select auth.uid()) = user_id);
revoke all on public.membership_transactions from public, anon, authenticated;
grant select on public.membership_transactions to authenticated;

-- Internal only. Serialize grants on the profile and preserve legacy expiries.
create or replace function gcnote_private.grant_initial_trial(member_id uuid)
returns void language plpgsql security definer set search_path = '' as $$
declare
  prior_until timestamptz;
  next_until timestamptz;
begin
  select premium_until into prior_until from public.profiles where id = member_id for update;
  if not found or exists (select 1 from public.membership_transactions
      where user_id = member_id and source = 'trial' and source_id = 'initial') then
    return;
  end if;
  next_until := coalesce(prior_until, greatest(now(), timestamptz '2027-01-01 00:00+09') + interval '168 hours');
  insert into public.membership_transactions (user_id, source, source_id, premium_until)
  values (member_id, 'trial', 'initial', next_until);
  update public.profiles set premium_until = next_until where id = member_id;
end;
$$;
revoke all on function gcnote_private.grant_initial_trial(uuid) from public, anon, authenticated;

create or replace function gcnote_private.handle_new_user()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if new.is_anonymous then return new; end if;
  insert into public.profiles (id, email, referral_code)
  values (new.id, new.email, left(replace(gen_random_uuid()::text, '-', ''), 16))
  on conflict (id) do update set email = excluded.email;

  -- Email-less Kakao users have no confirmed_at. Require a successful sign-in
  -- and a server-created identity, never a provider claimed in user metadata.
  if new.confirmed_at is not null or (new.last_sign_in_at is not null and exists (
    select 1 from auth.identities where user_id = new.id and provider = 'kakao'
  )) then
    perform gcnote_private.grant_initial_trial(new.id);
  end if;
  return new;
end;
$$;
revoke all on function gcnote_private.handle_new_user() from public, anon, authenticated;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert or update of email_confirmed_at, phone_confirmed_at, email, is_anonymous
  on auth.users for each row execute function gcnote_private.handle_new_user();

create or replace trigger on_kakao_first_login after update of last_sign_in_at on auth.users
for each row when (old.last_sign_in_at is null and new.last_sign_in_at is not null and new.confirmed_at is null)
execute function gcnote_private.handle_new_user();

select gcnote_private.grant_initial_trial(u.id) from auth.users u
where not u.is_anonymous and u.last_sign_in_at is not null and u.confirmed_at is null
and exists (select 1 from auth.identities where user_id = u.id and provider = 'kakao');

-- The previous trigger function is no longer used and cannot be invoked by clients.
do $$ begin
  if to_regprocedure('public.handle_new_user()') is not null then
    execute 'revoke all on function public.handle_new_user() from public, anon, authenticated';
  end if;
end $$;

-- Backfill any previously granted trial without changing its expiry.
insert into public.membership_transactions (user_id, source, source_id, premium_until)
select id, 'trial', 'initial', premium_until from public.profiles
where premium_until is not null
on conflict (user_id, source, source_id) do nothing;

-- Evaluated using the database clock and the authenticated user's RLS policies.
create or replace function public.get_membership()
returns table (premium_until timestamptz, is_premium boolean, remaining_days integer, server_now timestamptz)
language sql stable security invoker set search_path = ''
as $$
  select p.premium_until,
    coalesce(p.premium_until > now(), false),
    greatest(0, ceil(extract(epoch from (p.premium_until - now())) / 86400)::integer),
    now()
  from public.profiles p where p.id = (select auth.uid());
$$;
revoke all on function public.get_membership() from public, anon, authenticated;
grant execute on function public.get_membership() to authenticated;

-- Friend invitations. Never include a user's account ID in a shared URL.
update public.profiles set referral_code = left(replace(gen_random_uuid()::text, '-', ''), 16)
where referral_code is null or referral_code = 'gc_' || replace(id::text, '-', '');
create unique index if not exists profiles_invite_code_idx on public.profiles (referral_code);

-- Provision the SHA-256 fingerprint of the server-only REFERRAL_SERVER_KEY
-- separately from this script. No service-role credentials are needed.
create table if not exists gcnote_private.referral_config (
  singleton boolean primary key default true check (singleton),
  key_hash text not null check (key_hash ~ '^[0-9a-f]{64}$')
);
create table if not exists gcnote_private.invitations (
  ticket uuid primary key default gen_random_uuid(),
  inviter uuid not null references public.profiles(id) on delete cascade,
  invitee uuid unique references public.profiles(id) on delete cascade,
  started_at timestamptz not null default now(),
  solved text[] not null default '{}',
  rewarded_at timestamptz,
  check (invitee <> inviter and cardinality(solved) <= 10)
);
create index if not exists invitations_pending on gcnote_private.invitations(inviter)
  where invitee is not null and rewarded_at is null;
create index if not exists invitations_unclaimed on gcnote_private.invitations(started_at)
  where invitee is null;
alter table gcnote_private.referral_config enable row level security;
alter table gcnote_private.invitations enable row level security;
revoke all on gcnote_private.referral_config, gcnote_private.invitations from public, anon, authenticated;

create or replace function gcnote_private.check_referral_server(proof text)
returns void language plpgsql set search_path = '' as $$
begin
  if not exists (select 1 from gcnote_private.referral_config
    where key_hash = encode(sha256(convert_to(proof,'UTF8')), 'hex')) then
    raise insufficient_privilege;
  end if;
end;
$$;
revoke all on function gcnote_private.check_referral_server(text) from public, anon, authenticated;

-- Create a ticket before OAuth starts. A pre-existing account cannot become a new referral.
create or replace function gcnote_private.start_invite(code text, proof text)
returns uuid language plpgsql security definer set search_path = '' as $$
declare result uuid;
begin
  perform gcnote_private.check_referral_server(proof);
  delete from gcnote_private.invitations where invitee is null and started_at < now() - interval '24 hours';
  insert into gcnote_private.invitations(inviter)
    select p.id from public.profiles p where p.referral_code = code
    and exists (select 1 from public.membership_transactions m where m.user_id=p.id and m.source='trial')
    returning ticket into result;
  return result;
end;
$$;

create or replace function gcnote_private.claim_invite(invite_ticket uuid)
returns boolean language plpgsql security definer set search_path = '' as $$
declare member_id uuid := auth.uid(); owner_id uuid;
begin
  if member_id is null then return false; end if;
  perform 1 from public.profiles where id=member_id for update;
  if exists (select 1 from gcnote_private.invitations where invitee=member_id and ticket=invite_ticket)
    then return true; end if;
  if exists (select 1 from public.profiles where id=member_id and referred_by is not null)
    or exists (select 1 from gcnote_private.invitations where invitee=member_id) then return false; end if;
  update gcnote_private.invitations i set invitee=member_id
    where ticket=invite_ticket and invitee is null and inviter<>member_id
    and started_at > now() - interval '24 hours'
    and exists (select 1 from auth.users u where u.id=member_id and not u.is_anonymous
      and u.created_at >= i.started_at and u.last_sign_in_at is not null)
    and exists (select 1 from public.membership_transactions m where m.user_id=member_id and m.source='trial')
    returning inviter into owner_id;
  if not found then return false; end if;
  update public.profiles set referred_by=owner_id where id=member_id;
  return true;
end;
$$;

-- Only the question ID reaches Postgres. Next.js validates the selected option.
create or replace function gcnote_private.record_invite_answer(question_key text, proof text)
returns integer language plpgsql security definer set search_path = '' as $$
declare
  entry gcnote_private.invitations%rowtype;
  prior_until timestamptz;
  next_until timestamptz;
  member_id uuid := auth.uid();
begin
  perform gcnote_private.check_referral_server(proof);
  if member_id is null or question_key is null or length(question_key) not between 1 and 180 then return null; end if;
  select * into entry from gcnote_private.invitations where invitee=member_id for update;
  if not found then return null; end if;
  if entry.rewarded_at is not null then return 10; end if;
  if question_key = any(entry.solved) then return cardinality(entry.solved); end if;
  entry.solved := array_append(entry.solved,question_key);
  if cardinality(entry.solved) = 10 then
    -- Lock the inviter as well: two friends can finish at the same instant.
    select premium_until into prior_until from public.profiles where id=entry.inviter for update;
    next_until := greatest(prior_until,now()) + interval '168 hours';
    insert into public.membership_transactions(user_id,source,source_id,previous_until,premium_until)
      values(entry.inviter,'referral',entry.ticket::text,prior_until,next_until)
      on conflict (user_id,source,source_id) do nothing;
    if found then
      update public.profiles set premium_until=next_until where id=entry.inviter;
    end if;
    entry.rewarded_at := now();
  end if;
  update gcnote_private.invitations set solved=entry.solved,rewarded_at=entry.rewarded_at where ticket=entry.ticket;
  return cardinality(entry.solved);
end;
$$;

create or replace function gcnote_private.invite_status()
returns jsonb language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('code',p.referral_code,
    'pending',(select count(*) from gcnote_private.invitations where inviter=p.id and invitee is not null and rewarded_at is null),
    'successes',(select count(*) from public.membership_transactions where user_id=p.id and source='referral'),
    'solved',(select cardinality(solved) from gcnote_private.invitations where invitee=p.id))
  from public.profiles p where p.id=auth.uid();
$$;

-- Only these invoker wrappers are exposed through the Data API.
create or replace function public.start_invite(code text, proof text) returns uuid
language sql security invoker set search_path = '' as $$select gcnote_private.start_invite(code,proof)$$;
create or replace function public.claim_invite(invite_ticket uuid) returns boolean
language sql security invoker set search_path = '' as $$select gcnote_private.claim_invite(invite_ticket)$$;
create or replace function public.record_invite_answer(question_key text, proof text) returns integer
language sql security invoker set search_path = '' as $$select gcnote_private.record_invite_answer(question_key,proof)$$;
create or replace function public.invite_status() returns jsonb
language sql stable security invoker set search_path = '' as $$select gcnote_private.invite_status()$$;

grant usage on schema gcnote_private to anon, authenticated;
revoke all on function public.start_invite(text,text), gcnote_private.start_invite(text,text)
  from public, anon, authenticated;
grant execute on function public.start_invite(text,text), gcnote_private.start_invite(text,text) to anon;
revoke all on function public.claim_invite(uuid), gcnote_private.claim_invite(uuid),
  public.record_invite_answer(text,text), gcnote_private.record_invite_answer(text,text),
  public.invite_status(), gcnote_private.invite_status() from public, anon, authenticated;
grant execute on function public.claim_invite(uuid), gcnote_private.claim_invite(uuid),
  public.record_invite_answer(text,text), gcnote_private.record_invite_answer(text,text),
  public.invite_status(), gcnote_private.invite_status() to authenticated;

-- Smart Store passes. No client access to orders, code verifiers or operator roles.
alter table public.membership_transactions add column if not exists purchase_months smallint;
create table if not exists gcnote_private.store_operators (
  user_id uuid primary key references auth.users(id) on delete cascade
);
create table if not exists gcnote_private.store_orders (
  id uuid primary key default gen_random_uuid(),
  order_no text unique not null check (order_no ~ '^[0-9]{8,30}$'),
  months smallint not null,
  code_hash bytea not null unique,
  revision integer not null default 1,
  issued_by uuid not null,
  issued_at timestamptz not null default now(),
  reissued_by uuid,
  reissued_at timestamptz,
  redeemed_by uuid references public.profiles(id) on delete set null,
  redeemed_at timestamptz,
  granted_until timestamptz,
  cancelled_by uuid,
  cancelled_at timestamptz
);
-- Replace both duration checks for existing installations as well as new ones.
-- The 3-month code is for the PDF bundle, not a new standalone price.
alter table public.membership_transactions
  drop constraint if exists membership_transactions_purchase_months_check,
  add constraint membership_transactions_purchase_months_check check (purchase_months in (3,6,12));
alter table gcnote_private.store_orders
  drop constraint if exists store_orders_months_check,
  add constraint store_orders_months_check check (months in (3,6,12));
create index if not exists store_orders_buyer_idx on gcnote_private.store_orders(redeemed_by);
create table if not exists gcnote_private.store_attempts (
  user_id uuid primary key references auth.users(id) on delete cascade,
  since timestamptz not null,
  attempts integer not null
);
alter table gcnote_private.store_orders enable row level security;
alter table gcnote_private.store_operators enable row level security;
alter table gcnote_private.store_attempts enable row level security;
revoke all on gcnote_private.store_orders, gcnote_private.store_operators, gcnote_private.store_attempts
  from public, anon, authenticated;

create or replace function gcnote_private.store_operator()
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from gcnote_private.store_operators where user_id=auth.uid());
$$;

create or replace function gcnote_private.add_store_months(base timestamptz, months integer)
returns timestamptz language sql stable strict set search_path = '' as $$
  select ((base at time zone 'Asia/Seoul') + make_interval(months => months)) at time zone 'Asia/Seoul';
$$;

-- Replay uncancelled grants to preserve later referral days, gaps and calendar-month boundaries.
-- The caller has already locked the member profile and marked the order cancelled.
create or replace function gcnote_private.store_recalculate(member_id uuid)
returns timestamptz language plpgsql set search_path = '' as $$
declare item record; expiry timestamptz;
begin
  for item in
    select m.*,o.cancelled_at from public.membership_transactions m
    left join gcnote_private.store_orders o on m.source='purchase' and o.id::text=m.source_id
    where m.user_id=member_id order by m.created_at, m.id
  loop
    if item.source='referral' then
      expiry := greatest(expiry,item.created_at) + interval '168 hours';
    elsif item.source='purchase' and item.purchase_months is not null then
      if item.cancelled_at is null then
        expiry := gcnote_private.add_store_months(greatest(expiry,item.created_at),item.purchase_months);
      end if;
    elsif item.purchase_months is null then
      expiry := item.premium_until;
    end if;
  end loop;
  return coalesce(expiry,now());
end;
$$;
revoke all on function gcnote_private.store_recalculate(uuid), gcnote_private.add_store_months(timestamptz,integer)
  from public, anon, authenticated;

create or replace function gcnote_private.store_order(action text, number_text text, duration integer, expected_revision integer)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  actor uuid := auth.uid();
  ord gcnote_private.store_orders%rowtype;
  raw text;
  prior_until timestamptz;
  next_until timestamptz;
begin
  if actor is null or not gcnote_private.store_operator() then raise insufficient_privilege; end if;
  if number_text is null or number_text !~ '^[0-9]{8,30}$' or action is null
    or action not in ('lookup','issue','reissue','cancel') then return '{"error":"invalid"}'; end if;
  if action in ('issue','reissue') then
    -- 16 random hex digits, excluding the UUID version and variant bits.
    raw := upper(replace(gen_random_uuid()::text,'-',''));
    raw := left(raw,12)||right(raw,4);
  end if;
  if action='issue' then
    if duration is null or duration not in (3,6,12) then return '{"error":"invalid"}'; end if;
    insert into gcnote_private.store_orders(order_no,months,code_hash,issued_by)
      values(number_text,duration,sha256(convert_to(raw,'UTF8')),actor)
      on conflict(order_no) do nothing returning * into ord;
    if not found then return '{"error":"duplicate"}'; end if;
  else
    select * into ord from gcnote_private.store_orders where order_no=number_text for update;
    if not found then return '{"error":"missing"}'; end if;
    if action <> 'lookup' then
      if ord.revision is distinct from expected_revision then return '{"error":"changed"}'; end if;
      if ord.cancelled_at is not null then return '{"error":"cancelled"}'; end if;
      if action='reissue' then
        if ord.redeemed_at is not null then return '{"error":"used"}'; end if;
        update gcnote_private.store_orders set code_hash=sha256(convert_to(raw,'UTF8')),
          revision=revision+1,reissued_by=actor,reissued_at=now() where id=ord.id returning * into ord;
      elsif action='cancel' then
        update gcnote_private.store_orders set revision=revision+1,cancelled_by=actor,cancelled_at=now()
          where id=ord.id returning * into ord;
        if ord.redeemed_by is not null then
          select premium_until into prior_until from public.profiles where id=ord.redeemed_by for update;
          next_until := gcnote_private.store_recalculate(ord.redeemed_by);
          update public.profiles set premium_until=next_until where id=ord.redeemed_by;
          insert into public.membership_transactions(user_id,source,source_id,previous_until,premium_until,purchase_months,created_at)
            values(ord.redeemed_by,'adjustment',ord.id::text,prior_until,next_until,ord.months,clock_timestamp());
        end if;
      end if;
    end if;
  end if;
  return jsonb_build_object('order_no',ord.order_no,'months',ord.months,'revision',ord.revision,
    'issued_at',ord.issued_at,'reissued_at',ord.reissued_at,'redeemed_at',ord.redeemed_at,
    'redeemed_by',ord.redeemed_by,'granted_until',ord.granted_until,'cancelled_at',ord.cancelled_at,
    'adjusted_until',next_until,'code',case when raw is not null then
      'GCNT-'||left(raw,4)||'-'||substr(raw,5,4)||'-'||substr(raw,9,4)||'-'||right(raw,4) end);
end;
$$;

create or replace function gcnote_private.store_redeem(pass_code text, apply_pass boolean, account_id uuid)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  member_id uuid := auth.uid();
  normalized text;
  ord gcnote_private.store_orders%rowtype;
  prior_until timestamptz;
  next_until timestamptz;
  applied timestamptz;
  attempts_now integer;
begin
  if member_id is null or member_id is distinct from account_id or not exists (
    select 1 from public.membership_transactions where user_id=member_id and source='trial'
  ) then raise insufficient_privilege; end if;
  if pass_code is null or length(pass_code)>80 or apply_pass is null then return '{"error":"invalid"}'; end if;
  normalized := upper(regexp_replace(pass_code,'[[:space:]-]','','g'));
  if normalized !~ '^GCNT[0-9A-F]{16}$' then return '{"error":"invalid"}'; end if;
  insert into gcnote_private.store_attempts as s(user_id,since,attempts) values(member_id,now(),1)
    on conflict(user_id) do update set
      since=case when s.since < now()-interval '1 minute' then now() else s.since end,
      attempts=case when s.since < now()-interval '1 minute' then 1 else s.attempts+1 end
    returning attempts into attempts_now;
  if attempts_now>20 then return '{"error":"limited"}'; end if;
  select * into ord from gcnote_private.store_orders
    where code_hash=sha256(convert_to(substr(normalized,5),'UTF8')) for update;
  if not found or ord.cancelled_at is not null then return '{"error":"invalid"}'; end if;
  if ord.redeemed_at is not null then
    if ord.redeemed_by=member_id then return '{"error":"already"}'; end if;
    return '{"error":"used"}';
  end if;
  select premium_until into prior_until from public.profiles where id=member_id for update;
  applied := clock_timestamp();
  next_until := gcnote_private.add_store_months(greatest(prior_until,applied),ord.months);
  if apply_pass then
    update gcnote_private.store_orders set redeemed_by=member_id,redeemed_at=applied,
      granted_until=next_until,revision=revision+1 where id=ord.id;
    insert into public.membership_transactions(user_id,source,source_id,previous_until,premium_until,purchase_months,created_at)
      values(member_id,'purchase',ord.id::text,prior_until,next_until,ord.months,applied);
    update public.profiles set premium_until=next_until where id=member_id;
  end if;
  return jsonb_build_object('months',ord.months,'premium_until',next_until,'applied',apply_pass);
end;
$$;

create or replace function public.store_operator() returns boolean language sql stable security invoker
  set search_path = '' as $$select gcnote_private.store_operator()$$;
create or replace function public.store_order(action text,number_text text,duration integer,expected_revision integer)
  returns jsonb language sql security invoker set search_path = ''
  as $$select gcnote_private.store_order(action,number_text,duration,expected_revision)$$;
create or replace function public.store_redeem(pass_code text,apply_pass boolean,account_id uuid)
  returns jsonb language sql security invoker set search_path = ''
  as $$select gcnote_private.store_redeem(pass_code,apply_pass,account_id)$$;
revoke all on function public.store_operator(),gcnote_private.store_operator(),
  public.store_order(text,text,integer,integer),gcnote_private.store_order(text,text,integer,integer),
  public.store_redeem(text,boolean,uuid),gcnote_private.store_redeem(text,boolean,uuid)
  from public,anon,authenticated;
grant execute on function public.store_operator(),gcnote_private.store_operator(),
  public.store_order(text,text,integer,integer),gcnote_private.store_order(text,text,integer,integer),
  public.store_redeem(text,boolean,uuid),gcnote_private.store_redeem(text,boolean,uuid) to authenticated;
commit;
