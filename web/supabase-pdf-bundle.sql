-- Apply after supabase-membership.sql. Also upgrades existing 6/12 month installs.
-- The worker has its own credential, never a service role or operator session.
begin;
set local lock_timeout = '5s';
alter table public.membership_transactions
  drop constraint if exists membership_transactions_purchase_months_check,
  add constraint membership_transactions_purchase_months_check check (purchase_months in (3,6,12));
alter table gcnote_private.store_orders
  drop constraint if exists store_orders_months_check,
  add constraint store_orders_months_check check (months in (3,6,12));

-- Keep the live operator function, grants and order history intact.
do $$
declare src text := pg_get_functiondef('gcnote_private.store_order(text,text,integer,integer)'::regprocedure);
begin
  if strpos(src,'duration not in (6,12)')>0 then
    execute replace(src,'duration not in (6,12)','duration not in (3,6,12)');
  elsif strpos(src,'duration not in (3,6,12)')=0 then
    raise exception 'Check the store order duration guard';
  end if;
end;
$$;

create table if not exists gcnote_private.pdf_pass_config (
  singleton boolean primary key default true check(singleton),
  proof_hash bytea not null check(octet_length(proof_hash)=32),
  actor uuid not null default gen_random_uuid()
);
alter table gcnote_private.pdf_pass_config enable row level security;
revoke all on gcnote_private.pdf_pass_config from public, anon, authenticated;

create or replace function gcnote_private.sync_pdf_pass(
  proof text, operation text, number_text text, verifier text
) returns text language plpgsql security definer set search_path = '' as $$
declare
  issuer uuid;
  ord gcnote_private.store_orders%rowtype;
  prior_until timestamptz;
  next_until timestamptz;
begin
  if proof is null or length(proof)<>64 then raise insufficient_privilege; end if;
  select actor into issuer from gcnote_private.pdf_pass_config
    where singleton and proof_hash=sha256(convert_to(proof,'UTF8'));
  if not found then raise insufficient_privilege; end if;
  if operation='health' then return 'ready'; end if;
  if number_text is null or number_text !~ '^[0-9]{8,30}$'
    or operation is null or operation not in ('issue','cancel') then return 'invalid'; end if;

  if operation='issue' then
    if verifier is null or verifier !~ '^[a-f0-9]{64}$' then return 'invalid'; end if;
    insert into gcnote_private.store_orders(order_no,months,code_hash,issued_by)
      values(number_text,3,decode(verifier,'hex'),issuer)
      on conflict(order_no) do nothing;
  end if;
  select * into ord from gcnote_private.store_orders where order_no=number_text for update;
  if not found then return 'missing'; end if;
  if ord.issued_by<>issuer or ord.months<>3 then return 'conflict'; end if;

  if operation='issue' then
    if ord.cancelled_at is not null or ord.code_hash<>decode(verifier,'hex') then
      return 'conflict';
    end if;
    return 'issued';
  end if;
  if ord.cancelled_at is not null then return 'cancelled'; end if;
  update gcnote_private.store_orders set revision=revision+1,cancelled_by=issuer,cancelled_at=now()
    where id=ord.id;
  if ord.redeemed_by is not null then
    select premium_until into prior_until from public.profiles where id=ord.redeemed_by for update;
    next_until := gcnote_private.store_recalculate(ord.redeemed_by);
    update public.profiles set premium_until=next_until where id=ord.redeemed_by;
    insert into public.membership_transactions(user_id,source,source_id,previous_until,premium_until,purchase_months,created_at)
      values(ord.redeemed_by,'adjustment',ord.id::text,prior_until,next_until,3,clock_timestamp());
  end if;
  return 'cancelled';
end;
$$;

create or replace function public.sync_pdf_pass(
  proof text, operation text, number_text text, verifier text
) returns text language sql security invoker set search_path = '' as $$
  select gcnote_private.sync_pdf_pass(proof,operation,number_text,verifier);
$$;
revoke all on function public.sync_pdf_pass(text,text,text,text),
  gcnote_private.sync_pdf_pass(text,text,text,text) from public, anon, authenticated;
grant execute on function public.sync_pdf_pass(text,text,text,text),
  gcnote_private.sync_pdf_pass(text,text,text,text) to anon;
notify pgrst, 'reload schema';
commit;
