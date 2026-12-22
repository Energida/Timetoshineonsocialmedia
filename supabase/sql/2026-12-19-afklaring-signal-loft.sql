-- AFKLARING-SIGNAL-LOFT (Le Chef 19/12, løfte 18) · SLUKKET: lægges op af Codex eller Ida, ikke af Claude (Supabase CLI udelukket i fejltråden).
-- Rækkefølge: 1) denne SQL (tilføjer kun — afklaring_signal_v1 og stripe-koeb røres ikke), 2) rolletesten i
-- tools/sikkerhedschefen/rolletest-afklaring-signal.sql (kører i en transaktion og ruller tilbage = 0 testdata), 3) Edge Function afklaring-signal.
--
-- Loftet: højst 3 samtykker pr. klik-id pr. time · højst 20 pr. IP pr. time · højst 300 i alt pr. time.
-- Kun de kendte felter skrives: ref, fbc, ua (refs) og en hash af IP + timen (ip_tael). Ingen rå IP gemmes; ip_tael ryddes efter en time.
-- Ingen læsning tilbage: funktionen svarer kun 'ok', 'loft' eller null.
begin;
create table if not exists afklaring_signal.ip_tael (ipkey text not null check (ipkey ~ '^[a-f0-9]{64}$'), t timestamptz not null default now());
create index if not exists ip_tael_ipkey_t on afklaring_signal.ip_tael (ipkey, t);
create index if not exists refs_created on afklaring_signal.refs (created);
alter table afklaring_signal.ip_tael enable row level security;
revoke all on afklaring_signal.ip_tael from public, anon, authenticated;

create or replace function public.afklaring_signal_opret_v2(k uuid, clickid text, browser text, ipkey text)
 returns text language plpgsql security definer set search_path = '' as $$
declare klik text;
begin
 if k is null or clickid is null or clickid !~ '^fb[.]1[.][0-9]{13}[.][A-Za-z0-9_-]{10,}$' or length(clickid) > 519 or browser is null or length(browser) not between 1 and 512
    or ipkey is null or ipkey !~ '^[a-f0-9]{64}$' then return null; end if;
 klik := substr(clickid, 19);
 perform pg_advisory_xact_lock(hashtext('afklaring_signal_loft'));
 delete from afklaring_signal.ip_tael where t < now() - interval '1 hour';
 delete from afklaring_signal.refs where state = 'ready' and payment is null and created < now() - interval '7 days';
 if (select count(*) from afklaring_signal.refs where created > now() - interval '1 hour') >= 300 then return 'loft'; end if;
 if (select count(*) from afklaring_signal.ip_tael x where x.ipkey = afklaring_signal_opret_v2.ipkey) >= 20 then return 'loft'; end if;
 if (select count(*) from afklaring_signal.refs x where x.created > now() - interval '1 hour' and substr(x.fbc, 19) = klik) >= 3 then return 'loft'; end if;
 insert into afklaring_signal.ip_tael (ipkey) values (afklaring_signal_opret_v2.ipkey);
 insert into afklaring_signal.refs (ref, fbc, ua) values (k, clickid, browser);
 return 'ok';
end $$;
revoke all on function public.afklaring_signal_opret_v2(uuid, text, text, text) from public, anon, authenticated;
grant execute on function public.afklaring_signal_opret_v2(uuid, text, text, text) to service_role;

-- AFKLARING-BOOKING-LOFT (Idas betingelse 4, 19/12): højst 30 opslag pr. IP pr. time og 600 i alt pr. time, FØR funktionen spørger Stripe.
-- Kun en hash af IP + timen gemmes; den ryddes efter en time. afklaring_reserve og reservationerne røres ikke.
create table if not exists afklaring_private.booking_tael (ipkey text not null check (ipkey ~ '^[a-f0-9]{64}$'), t timestamptz not null default now());
create index if not exists booking_tael_ipkey_t on afklaring_private.booking_tael (ipkey, t);
alter table afklaring_private.booking_tael enable row level security;
revoke all on afklaring_private.booking_tael from public, anon, authenticated;
create or replace function public.afklaring_booking_loft(ipkey text)
 returns text language plpgsql security definer set search_path = '' as $$
begin
 if ipkey is null or ipkey !~ '^[a-f0-9]{64}$' then return null; end if;
 perform pg_advisory_xact_lock(hashtext('afklaring_booking_loft'));
 delete from afklaring_private.booking_tael where t < now() - interval '1 hour';
 if (select count(*) from afklaring_private.booking_tael) >= 600 then return 'loft'; end if;
 if (select count(*) from afklaring_private.booking_tael x where x.ipkey = afklaring_booking_loft.ipkey) >= 30 then return 'loft'; end if;
 insert into afklaring_private.booking_tael (ipkey) values (afklaring_booking_loft.ipkey);
 return 'ok';
end $$;
revoke all on function public.afklaring_booking_loft(text) from public, anon, authenticated;
grant execute on function public.afklaring_booking_loft(text) to service_role;
commit;
