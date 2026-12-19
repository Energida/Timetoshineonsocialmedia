-- TALE-TEKST · LOFT PR. BRUGER (19/12, Fejltråden — Le Chefs vej 2 efter Idas »Mic virker ik«)
-- Edge Function tale-tekst kalder rpc public.tale_kald_tael() SOM KALDEREN (ingen service-role).
-- Gemmer KUN kalderens auth.uid() og et tidspunkt — aldrig lyd eller tekst. Rækker ældre end 2 døgn slettes i samme kald.
-- Loft: 30 kald pr. time og 150 pr. døgn pr. bruger. Svarer true (kaldet tælles) eller false (over loftet, intet tælles).
-- Kontrakten: ny tabel i et privat skema uden adgang for anon/authenticated (RLS til, ingen policy = lukket); kun funktionen når den.
-- Rolletest: tools/sikkerhedschefen/rolletest-tale-tekst.sql — skal være grøn FØR deploy.

begin;

create schema if not exists tale_private;
revoke all on schema tale_private from public, anon, authenticated;

create table if not exists tale_private.kald (
  id bigint generated always as identity primary key,
  bruger uuid not null,
  tid timestamptz not null default now()
);
alter table tale_private.kald enable row level security;
revoke all on tale_private.kald from public, anon, authenticated;
create index if not exists kald_bruger_tid on tale_private.kald (bruger, tid);

create or replace function public.tale_kald_tael()
returns boolean
language plpgsql
security definer
set search_path = pg_catalog, tale_private
as $$
declare
  u uuid := auth.uid();
  time_n int;
  doegn_n int;
begin
  if u is null then
    return false;
  end if;
  delete from tale_private.kald where tid < now() - interval '2 days';
  perform pg_advisory_xact_lock(hashtext('tale_kald:' || u::text));
  select count(*) filter (where tid > now() - interval '1 hour'), count(*)
    into time_n, doegn_n
    from tale_private.kald where bruger = u and tid > now() - interval '1 day';
  if time_n >= 30 or doegn_n >= 150 then
    return false;
  end if;
  insert into tale_private.kald (bruger) values (u);
  return true;
end;
$$;

revoke all on function public.tale_kald_tael() from public, anon;
grant execute on function public.tale_kald_tael() to authenticated;

commit;
