-- ROLLETEST · AFKLARING-SIGNAL-LOFT (defineret 19/12 FØR udrulning, kontraktens §5 og §8). Køres i Supabase › SQL Editor efter loft-SQL'en.
-- Alt sker i én transaktion, der rulles tilbage: 0 testdata tilbage. Unik testmarkør: klik-id'er begynder med TESTLOFT1912.
-- Hvert trin kaster en fejl med »ROLLETEST FEJL«, hvis noget er forkert; ellers står der »ROLLETEST OK« til sidst.
begin;
do $$
declare r text; i int; ip1 text := repeat('a', 64); ip2 text := repeat('b', 64); n int;
begin
 -- anonym, kunde A/B (authenticated) og admin (authenticated med admin-rolle) må hverken kalde funktionen eller læse tabellerne
 begin set local role anon; perform public.afklaring_signal_opret_v2(gen_random_uuid(), 'fb.1.1734600000000.TESTLOFT1912anon', 'x', ip1);
   raise exception 'ROLLETEST FEJL: anon kunne kalde afklaring_signal_opret_v2'; exception when insufficient_privilege then null; end;
 reset role;
 begin set local role authenticated; perform public.afklaring_signal_opret_v2(gen_random_uuid(), 'fb.1.1734600000000.TESTLOFT1912kunde', 'x', ip1);
   raise exception 'ROLLETEST FEJL: en indlogget (kunde A/B/admin) kunne kalde afklaring_signal_opret_v2'; exception when insufficient_privilege then null; end;
 reset role;
 begin set local role authenticated; perform count(*) from afklaring_signal.refs;
   raise exception 'ROLLETEST FEJL: en indlogget kunne læse afklaring_signal.refs'; exception when insufficient_privilege then null; end;
 reset role;
 begin set local role anon; perform count(*) from afklaring_signal.ip_tael;
   raise exception 'ROLLETEST FEJL: anon kunne læse afklaring_signal.ip_tael'; exception when insufficient_privilege then null; end;
 reset role;
 -- service_role: forkert format giver null; 3 pr. klik-id, så loft
 set local role service_role;
 if public.afklaring_signal_opret_v2(gen_random_uuid(), 'ikke-et-klik', 'x', ip1) is not null then raise exception 'ROLLETEST FEJL: forkert klik-id blev ikke afvist'; end if;
 if public.afklaring_signal_opret_v2(gen_random_uuid(), 'fb.1.1734600000000.TESTLOFT1912a', 'x', 'ikke-hash') is not null then raise exception 'ROLLETEST FEJL: forkert IP-nøgle blev ikke afvist'; end if;
 -- længden: funktionen godtager klik-id'er på 10–500 tegn, så 'fb.1.' + 13 cifre + '.' + 500 tegn (519) skal ind, og 501 tegn skal afvises
 if public.afklaring_signal_opret_v2(gen_random_uuid(), 'fb.1.1734600000000.TESTLOFT1912' || repeat('L', 488), 'x', repeat('e', 64)) is distinct from 'ok' then raise exception 'ROLLETEST FEJL: et klik-id på 500 tegn blev afvist'; end if;
 if public.afklaring_signal_opret_v2(gen_random_uuid(), 'fb.1.1734600000000.TESTLOFT1912' || repeat('M', 489), 'x', repeat('e', 64)) is not null then raise exception 'ROLLETEST FEJL: et klik-id på 501 tegn blev ikke afvist'; end if;
 for i in 1..3 loop r := public.afklaring_signal_opret_v2(gen_random_uuid(), 'fb.1.173460000000' || i || '.TESTLOFT1912klik', 'x', ip1);
   if r <> 'ok' then raise exception 'ROLLETEST FEJL: samtykke % for klik-id blev afvist (%)', i, r; end if; end loop;
 if public.afklaring_signal_opret_v2(gen_random_uuid(), 'fb.1.1734600000009.TESTLOFT1912klik', 'x', ip2) <> 'loft' then raise exception 'ROLLETEST FEJL: 4. samtykke for samme klik-id inden for en time slap igennem'; end if;
 -- 20 pr. IP (3 brugt ovenfor med ip1), så loft
 for i in 4..20 loop r := public.afklaring_signal_opret_v2(gen_random_uuid(), 'fb.1.1734600000000.TESTLOFT1912ip' || i, 'x', ip1);
   if r <> 'ok' then raise exception 'ROLLETEST FEJL: samtykke % fra samme IP blev afvist (%)', i, r; end if; end loop;
 if public.afklaring_signal_opret_v2(gen_random_uuid(), 'fb.1.1734600000000.TESTLOFT1912ip21', 'x', ip1) <> 'loft' then raise exception 'ROLLETEST FEJL: 21. samtykke fra samme IP slap igennem'; end if;
 reset role;
 -- kun de kendte felter (som ejer, ikke service_role): payment, state og changed står som standard; ip_tael har kun hashes
 select count(*) into n from afklaring_signal.refs where fbc like '%TESTLOFT1912%' and (payment is not null or state <> 'ready');
 if n <> 0 then raise exception 'ROLLETEST FEJL: et samtykke fik andre felter end ref, fbc og ua'; end if;
 select count(*) into n from afklaring_signal.refs where fbc like '%TESTLOFT1912%';
 if n <> 21 then raise exception 'ROLLETEST FEJL: forventede 21 testsamtykker (1 langt + 3 klik + 17 IP), fandt %', n; end if;
 -- AFKLARING-BOOKING-LOFT: anon og indloggede afvist; 30 pr. IP, så loft
 begin set local role anon; perform public.afklaring_booking_loft(ip1);
   raise exception 'ROLLETEST FEJL: anon kunne kalde afklaring_booking_loft'; exception when insufficient_privilege then null; end;
 reset role;
 begin set local role authenticated; perform public.afklaring_booking_loft(ip1);
   raise exception 'ROLLETEST FEJL: en indlogget kunne kalde afklaring_booking_loft'; exception when insufficient_privilege then null; end;
 reset role;
 set local role service_role;
 if public.afklaring_booking_loft('ikke-hash') is not null then raise exception 'ROLLETEST FEJL: booking-loftet godtog en forkert IP-nøgle'; end if;
 for i in 1..30 loop r := public.afklaring_booking_loft(repeat('c', 64));
   if r <> 'ok' then raise exception 'ROLLETEST FEJL: bookingopslag % fra samme IP blev afvist (%)', i, r; end if; end loop;
 if public.afklaring_booking_loft(repeat('c', 64)) <> 'loft' then raise exception 'ROLLETEST FEJL: 31. bookingopslag fra samme IP slap igennem'; end if;
 if public.afklaring_booking_loft(repeat('d', 64)) <> 'ok' then raise exception 'ROLLETEST FEJL: en anden IP blev stoppet af den førstes loft'; end if;
 reset role;
 raise notice 'ROLLETEST OK: anon og indloggede afvist · format afvist · loft pr. klik-id (3) og pr. IP (20) holder · kun kendte felter · booking 30 pr. IP';
end $$;
rollback;
-- Bagefter (0 testdata): select count(*) from afklaring_signal.refs where fbc like '%TESTLOFT1912%';  -- skal være 0
