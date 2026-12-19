-- ROLLETEST · tale-tekst-loftet (19/12). Kører i én transaktion og ruller ALT tilbage: 0 testdata tilbage.
-- Fire roller (kontrakten §5): anonym · kunde A · kunde B (krydsadgang) · admin (postgres/ejer, kun til optælling).
-- Testmarkør: de to test-uid'er nedenfor findes ikke i auth.users. Fejler et tjek, kastes en undtagelse.
begin;
do $$
declare
  a uuid := '00000000-0000-4000-a000-00000000a11a';
  b uuid := '00000000-0000-4000-a000-00000000a11b';
  ok boolean; n int; i int; fejlede boolean;
begin
  -- ANONYM: må ikke kalde funktionen
  set local role anon;
  fejlede := false;
  begin perform public.tale_kald_tael(); exception when insufficient_privilege then fejlede := true; end;
  if not fejlede then raise exception 'ANONYM kunne kalde tale_kald_tael'; end if;
  -- ANONYM og AUTHENTICATED: må ikke læse tabellen
  fejlede := false;
  begin perform 1 from tale_private.kald limit 1; exception when insufficient_privilege then fejlede := true; end;
  if not fejlede then raise exception 'ANONYM kunne læse tale_private.kald'; end if;
  reset role;

  -- KUNDE A: 30 kald pr. time, det 31. afvises
  set local role authenticated;
  perform set_config('request.jwt.claims', json_build_object('sub', a, 'role', 'authenticated')::text, true);
  fejlede := false;
  begin perform 1 from tale_private.kald limit 1; exception when insufficient_privilege then fejlede := true; end;
  if not fejlede then raise exception 'KUNDE kunne læse tale_private.kald'; end if;
  for i in 1..30 loop
    ok := public.tale_kald_tael();
    if not ok then raise exception 'KUNDE A blev afvist ved kald % (loftet er 30)', i; end if;
  end loop;
  if public.tale_kald_tael() then raise exception 'KUNDE A fik kald 31 (loftet er 30 pr. time)'; end if;

  -- KUNDE B: krydsadgang — A's kald tæller ikke for B
  perform set_config('request.jwt.claims', json_build_object('sub', b, 'role', 'authenticated')::text, true);
  if not public.tale_kald_tael() then raise exception 'KUNDE B blev ramt af A''s loft'; end if;

  -- uden uid: false
  perform set_config('request.jwt.claims', '{}', true);
  if public.tale_kald_tael() then raise exception 'uden uid gav true'; end if;
  reset role;

  -- ADMIN (ejer): optælling — kun uid og tid gemt
  select count(*) into n from tale_private.kald where bruger = a; if n <> 30 then raise exception 'A har % rækker, ventet 30', n; end if;
  select count(*) into n from tale_private.kald where bruger = b; if n <> 1 then raise exception 'B har % rækker, ventet 1', n; end if;
  select count(*) into n from information_schema.columns where table_schema = 'tale_private' and table_name = 'kald' and column_name not in ('id', 'bruger', 'tid');
  if n <> 0 then raise exception 'tale_private.kald har % ekstra kolonner (kun id, bruger, tid er tilladt)', n; end if;

  -- DØGNLOFTET: 150 — flyt A's 30 kald 2 timer tilbage og læg 119 gamle til, så står A på 149 i døgnet og 0 i timen
  update tale_private.kald set tid = now() - interval '2 hours' where bruger = a;
  insert into tale_private.kald (bruger, tid) select a, now() - interval '2 hours' from generate_series(1, 119);
  set local role authenticated;
  perform set_config('request.jwt.claims', json_build_object('sub', a, 'role', 'authenticated')::text, true);
  if not public.tale_kald_tael() then raise exception 'A afvist ved døgnkald 150'; end if;
  if public.tale_kald_tael() then raise exception 'A fik døgnkald 151 (loftet er 150 pr. døgn)'; end if;
  reset role;

  -- OPRYDNING: rækker ældre end 2 døgn slettes ved næste kald
  insert into tale_private.kald (bruger, tid) values (b, now() - interval '3 days');
  set local role authenticated;
  perform set_config('request.jwt.claims', json_build_object('sub', b, 'role', 'authenticated')::text, true);
  perform public.tale_kald_tael();
  reset role;
  select count(*) into n from tale_private.kald where tid < now() - interval '2 days'; if n <> 0 then raise exception 'gamle rækker blev ikke slettet'; end if;

  raise notice 'ROLLETEST TALE-TEKST: anonym afvist · kunde læser ikke tabellen · 30 pr. time · 150 pr. døgn · gamle rækker slettes · krydsadgang holdt · kun id/bruger/tid';
end $$;
rollback;
