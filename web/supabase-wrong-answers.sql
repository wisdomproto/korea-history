-- Apply after supabase-membership.sql. Only the RPC is exposed to PostgREST.
begin;
create schema if not exists gcnote_review;
revoke all on schema gcnote_review from public, anon;
grant usage on schema gcnote_review to authenticated;

create table if not exists gcnote_review.answers (
  owner_id uuid not null references public.profiles(id) on delete cascade,
  exam text not null check (length(exam) between 1 and 120),
  subject text not null check (length(subject) between 1 and 120),
  question_id bigint not null,
  answer jsonb,
  changed_ms bigint not null,
  revision bigint not null,
  primary key (owner_id, exam, subject, question_id)
);
create unique index if not exists answers_revision on gcnote_review.answers(owner_id,revision);
alter table gcnote_review.answers enable row level security;
revoke all on gcnote_review.answers from public, anon, authenticated;
grant select, insert, update on gcnote_review.answers to authenticated;
drop policy if exists own_answers on gcnote_review.answers;
create policy own_answers on gcnote_review.answers for all to authenticated
  using (owner_id = (select auth.uid())) with check (owner_id = (select auth.uid()));

-- p_owner is a guard against switching accounts while a request is queued.
-- Never trust the supplied id for ownership. Order commits per account so an
-- incremental read cannot advance past an earlier transaction still in flight.
create or replace function public.sync_wrong_answers(p_owner uuid, p_after bigint, p_changes jsonb)
returns jsonb language plpgsql security invoker set search_path = '' as $$
declare
  uid uuid := auth.uid();
  entitled boolean;
  item jsonb; payload jsonb; kind text; ex text; subj text; qid bigint;
  stamp bigint; rev bigint; page jsonb; current_ms bigint;
begin
  if uid is null or uid is distinct from p_owner or coalesce((auth.jwt()->>'is_anonymous')::boolean,false)
    then raise insufficient_privilege; end if;
  if jsonb_typeof(p_changes) is distinct from 'array' or jsonb_array_length(p_changes)>100
    or p_after is null or p_after<0 then raise exception 'invalid review request'; end if;
  perform pg_advisory_xact_lock(hashtextextended(uid::text, 715));
  select coalesce(premium_until > clock_timestamp(),false) into entitled from public.profiles where id=uid;
  if not found then raise insufficient_privilege; end if;
  select coalesce(max(revision),0) into rev from gcnote_review.answers where owner_id=uid;
  current_ms := floor(extract(epoch from clock_timestamp())*1000);
  for item in select value from jsonb_array_elements(p_changes) loop
    kind := item->>'kind'; ex := item->>'exam'; subj := item->>'subject';
    qid := (item->>'id')::bigint; payload := item->'answer';
    stamp := least((item->>'at')::bigint, current_ms + 60000);
    if kind is null or kind not in ('wrong','resolve','reopen','delete','import')
      or coalesce(ex,'')='' or coalesce(subj,'')='' or qid is null
      or item->>'at' is null or stamp<=0 then raise exception 'invalid review change'; end if;
    rev := rev+1;
    if kind in ('wrong','import') then
      if jsonb_typeof(payload) is distinct from 'object' or octet_length(payload::text)>32000
        or (payload->>'questionId')::bigint is distinct from qid
        or jsonb_typeof(payload->'questionContent') is distinct from 'string'
        or jsonb_typeof(payload->'resolved') is distinct from 'boolean'
        or not (payload ?& array['examId','examNumber','questionNumber','selectedAnswer','correctAnswer','createdAt'])
        then raise exception 'invalid review entry'; end if;
      insert into gcnote_review.answers as a(owner_id,exam,subject,question_id,answer,changed_ms,revision)
        values(uid,ex,subj,qid,payload,stamp,rev)
        on conflict (owner_id,exam,subject,question_id) do update
          set answer=excluded.answer, changed_ms=excluded.changed_ms, revision=excluded.revision
          where kind='wrong' and a.changed_ms<excluded.changed_ms;
    else
      -- A deletion clears the actual content. Keep a marker so a disconnected
      -- device cannot resurrect it by replaying an older edit or import.
      update gcnote_review.answers a set
        answer=case kind when 'delete' then null
          when 'resolve' then a.answer || jsonb_build_object('resolved',true,'resolvedAt',to_timestamp(stamp/1000.0))
          else (a.answer - 'resolvedAt') || '{"resolved":false}'::jsonb end,
        changed_ms=stamp, revision=rev
      where a.owner_id=uid and a.exam=ex and a.subject=subj and a.question_id=qid
        and a.answer is not null and a.changed_ms<stamp;
    end if;
  end loop;
  -- Recording attempts is free. Returning saved answers requires a live pass.
  if not entitled then return jsonb_build_object('premium',false,'rows','[]'::jsonb); end if;
  select coalesce(jsonb_agg(to_jsonb(t) order by t.revision),'[]'::jsonb) into page from (
    select exam,subject,question_id as id,answer,revision from gcnote_review.answers
    where owner_id=uid and revision>p_after order by revision limit 200
  ) t;
  return jsonb_build_object('premium',true,'rows',page);
end;
$$;
revoke all on function public.sync_wrong_answers(uuid,bigint,jsonb) from public,anon,authenticated;
grant execute on function public.sync_wrong_answers(uuid,bigint,jsonb) to authenticated;
notify pgrst,'reload schema';
commit;
