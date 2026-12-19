-- AFKLARING-BOOKING · Codex 18/12 (hændelsesloggen »Personlig afklaring«): reservationen, der sikrer, at én betaling kun giver ét bookinglink. Kopi af Codex' gate.sql, lagt i repoet 19/12 af fejltråden. Kør IKKE igen (create table uden if not exists).
begin;
create schema if not exists afklaring_private;
revoke all on schema afklaring_private from public, anon, authenticated;
create table afklaring_private.reservation (
 payment_hash text primary key check(payment_hash ~ '^[0-9a-f]{64}$'),
 session_hash text unique not null check(session_hash ~ '^[0-9a-f]{64}$'),
 claim uuid not null, created_at timestamptz not null default now(), url text
);
alter table afklaring_private.reservation enable row level security;
revoke all on afklaring_private.reservation from public,anon,authenticated;
create function public.afklaring_reserve(p text,s text,c uuid,u text) returns text
language plpgsql security definer set search_path='' as $$
declare dest text; begin
 if u is null then
  insert into afklaring_private.reservation(payment_hash,session_hash,claim) values(p,s,c) on conflict do nothing;
  if found then return 'issue'; end if;
  select url into dest from afklaring_private.reservation where payment_hash=p and session_hash=s;
  return coalesce(dest,'locked');
 end if;
 if u !~ '^https://calendly[.]com/d/[a-zA-Z0-9_-]+(/[a-zA-Z0-9_-]+)?$' then raise exception 'Invalid destination'; end if;
 update afklaring_private.reservation set url=u where payment_hash=p and session_hash=s and claim=c and url is null;
 if not found then raise exception 'No matching claim'; end if;
 return u;
end; $$;
revoke all on function public.afklaring_reserve(text,text,uuid,text) from public,anon,authenticated;
grant execute on function public.afklaring_reserve(text,text,uuid,text) to service_role;
commit;
