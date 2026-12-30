-- Isolated test database only. Requires supabase-membership.sql and supabase-pdf-bundle.sql.
begin;
do $checks$
declare
  buyer uuid:=gen_random_uuid(); op uuid:=gen_random_uuid();
  proof text:=repeat('e',64); code text:='GCNT-ABCD-1111-2222-3333';
  verifier text:=encode(sha256(convert_to('ABCD111122223333','UTF8')),'hex');
  num text:='2026123100000012'; prior timestamptz; result jsonb;
begin
  insert into auth.users(id,created_at,email_confirmed_at,last_sign_in_at,is_anonymous)
    values(buyer,now(),now(),now(),false),(op,now(),now(),now(),false);
  insert into gcnote_private.store_operators values(op);
  insert into gcnote_private.pdf_pass_config(proof_hash) values(sha256(convert_to(proof,'UTF8')));
  select premium_until into prior from public.profiles where id=buyer;
  set local role anon;
  if has_table_privilege('gcnote_private.pdf_pass_config','select') then raise exception 'private'; end if;
  begin
    perform public.sync_pdf_pass(repeat('0',64),'issue',num,verifier);
    raise exception 'invalid proof accepted';
  exception when insufficient_privilege then null; end;
  if public.sync_pdf_pass(proof,'health','','') is distinct from 'ready' then raise exception 'not ready'; end if;
  if public.sync_pdf_pass(proof,'issue',num,'invalid') is distinct from 'invalid' then raise exception 'digest'; end if;
  if public.sync_pdf_pass(proof,'issue',num,verifier) is distinct from 'issued' then raise exception 'issue'; end if;
  if public.sync_pdf_pass(proof,'issue',num,verifier) is distinct from 'issued' then raise exception 'retry'; end if;
  if public.sync_pdf_pass(proof,'issue',num,repeat('2',64)) is distinct from 'conflict' then raise exception 'replace'; end if;
  set local role authenticated;
  perform set_config('request.jwt.claim.sub',op::text,true);
  perform public.store_order('issue',num||'1',6,null);
  perform set_config('request.jwt.claim.sub',buyer::text,true);
  result:=public.store_redeem(code,true,buyer);
  if (result->>'months')::int is distinct from 3 or public.store_redeem(code,true,buyer)->>'error' is distinct from 'already'
    then raise exception 'grant %', result; end if;
  set local role anon;
  if public.sync_pdf_pass(proof,'cancel',num||'1','') is distinct from 'conflict' then raise exception 'foreign order'; end if;
  if public.sync_pdf_pass(proof,'cancel',num,'') is distinct from 'cancelled' then raise exception 'cancel'; end if;
  if public.sync_pdf_pass(proof,'cancel',num,'') is distinct from 'cancelled' then raise exception 'retry cancel'; end if;
  if public.sync_pdf_pass(proof,'issue',num,verifier) is distinct from 'conflict' then raise exception 'revival'; end if;
  reset role;
  if (select premium_until from public.profiles where id=buyer) is distinct from prior
    or (select count(*) from public.membership_transactions where user_id=buyer and source='adjustment')<>1
    then raise exception 'adjustment'; end if;
end;
$checks$;
rollback;
select 'passed' as bundle_checks;
