-- Synthetic users only. Roll back even on success.
begin;
do $checks$
declare
  a uuid:=gen_random_uuid(); b uuid:=gen_random_uuid(); expired uuid:=gen_random_uuid();
  change jsonb:='{"kind":"wrong","at":100,"exam":"한능검","subject":"한국사","id":81001,
    "answer":{"questionId":81001,"examNumber":81,"examId":81,"questionNumber":1,"selectedAnswer":2,
    "correctAnswer":4,"questionContent":"예시","createdAt":"2026-01-01","resolved":false}}';
  result jsonb;
begin
  insert into auth.users(id,created_at,email_confirmed_at,last_sign_in_at,is_anonymous)
    values(a,now(),now(),now(),false),(b,now(),now(),now(),false),(expired,now(),null,null,false);
  set local role anon;
  if has_function_privilege('public.sync_wrong_answers(uuid,bigint,jsonb)','execute') then raise exception 'anon'; end if;
  set local role authenticated;
  perform set_config('request.jwt.claim.sub',a::text,true);
  perform public.sync_wrong_answers(a,0,jsonb_build_array(change, change || '{"subject":"국어"}'));
  result:=public.sync_wrong_answers(a,0,'[]');
  if jsonb_array_length(result->'rows')<>2 then raise exception 'device 2 / subject'; end if;
  perform set_config('request.jwt.claim.sub',b::text,true);
  if exists(select 1 from gcnote_review.answers) or public.sync_wrong_answers(b,0,'[]')->'rows'<>'[]'
    then raise exception 'account isolation'; end if;
  begin
    perform public.sync_wrong_answers(a,0,'[]');
    raise exception 'cross-account';
  exception when insufficient_privilege then null; end;
  perform set_config('request.jwt.claim.sub',a::text,true);
  result:=public.sync_wrong_answers(a,2,jsonb_build_array(change || '{"kind":"resolve","at":110}'));
  if result#>>'{rows,0,answer,resolved}' is distinct from 'true' then raise exception 'resolve'; end if;
  result:=public.sync_wrong_answers(a,3,jsonb_build_array(change || '{"kind":"reopen","at":120}'));
  if result#>>'{rows,0,answer,resolved}' is distinct from 'false' then raise exception 'reopen'; end if;
  result:=public.sync_wrong_answers(a,4,jsonb_build_array(change || '{"kind":"delete","at":130}',change,
    change || '{"kind":"import","at":140}'));
  if result#>'{rows,0,answer}' is distinct from 'null'::jsonb then raise exception 'deleted'; end if;
  result:=public.sync_wrong_answers(a,5,jsonb_build_array(change || '{"at":150}'));
  if result#>>'{rows,0,answer,questionId}' is distinct from '81001' then raise exception 'retry'; end if;
  perform set_config('request.jwt.claim.sub',expired::text,true);
  result:=public.sync_wrong_answers(expired,0,jsonb_build_array(change));
  if result->'rows'<>'[]' or not exists(select 1 from gcnote_review.answers where owner_id=expired)
    then raise exception 'free capture'; end if;
  reset role;
  perform gcnote_private.grant_initial_trial(expired);
  set local role authenticated;
  if public.sync_wrong_answers(expired,0,'[]')#>>'{rows,0,answer,questionId}' is distinct from '81001'
    then raise exception 'renewal'; end if;
end $checks$;
rollback;
select 'review checks passed' as result;
