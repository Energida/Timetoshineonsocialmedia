-- ROLLETEST · PLANOUT (skrevet FØR oplægning). Køres af Chef i SQL-editoren EFTER 2027-01-02-mail-outlook-plan.sql.
-- Alt sker i én transaktion, der rulles tilbage: 0 testdata bagefter (hvert tilfælde rulles desuden tilbage for sig). Ingen mails, intet net: mail-outlook kaldes ikke.
-- ROLLERNE (Sikkerhedschefen 2/1, MÅLT: er_admin() læser auth.jwt() → app_metadata → rolle = 'admin'): hver rolle får HELE request.jwt.claims, med rigtige (nye) uuid'er:
--   admin (app_metadata.rolle = 'admin'), kunde A og kunde B (authenticated uden rolle), anon og service_role. Intet skal erstattes før kørsel.
-- Svaret er én tabel: hver række er et tilfælde, der IKKE gav det forventede. 0 rækker = bestået. Sidste select viser antallet af tilfælde.
begin;
create temp table rt (nr serial, hvad text, forventet text, fik text) on commit drop;
create or replace function pg_temp.proev(rolle text, claims jsonb, opsaet text, send_frem boolean, stmt text) returns text language plpgsql as $f$
declare pid uuid := '00000000-0000-4000-8000-00000000a001'; svar text := '?'; n int;
begin
  begin
    if opsaet is not null then
      insert into public.mail_outlook_plan (id, oprettet_af, emne, tekst, til, kontakter, send_kl, status, mail_outlook_id, kontakter_laast, forsoeg, laast_kl)
      values (pid, '00000000-0000-4000-8000-0000000ad0e1', 'Rolletest', 'Hej {fornavn}', 'udvalgte', '{}', case when send_frem then now() + interval '1 hour' else now() - interval '1 hour' end, case when opsaet = 'venter-kopi' then 'venter' else opsaet end,
              case when opsaet = 'venter' then null else '00000000-0000-4000-8000-00000000b001'::uuid end, case when opsaet = 'venter' then null else '{}'::uuid[] end,
              case when opsaet = 'fejl' then 3 else 0 end, null);
    end if;
    execute format('set local role %I', rolle);
    perform set_config('request.jwt.claims', claims::text, true);
    perform set_config('request.jwt.claim.sub', coalesce(claims ->> 'sub', ''), true);
    perform set_config('request.jwt.claim.role', coalesce(claims ->> 'role', ''), true);
    begin
      execute replace(stmt, ':id', quote_literal(pid));
      get diagnostics n = row_count; svar := 'ok ' || n;
    exception when others then svar := sqlstate;
    end;
    reset role;
    raise exception 'RUL';
  exception when others then
    if sqlerrm <> 'RUL' then svar := 'opsætning ' || sqlstate || ' ' || sqlerrm; end if;
  end;
  return svar;
end $f$;

do $t$
declare
  adm jsonb := jsonb_build_object('role', 'authenticated', 'aud', 'authenticated', 'sub', gen_random_uuid(), 'app_metadata', jsonb_build_object('rolle', 'admin'));
  kA  jsonb := jsonb_build_object('role', 'authenticated', 'aud', 'authenticated', 'sub', gen_random_uuid(), 'app_metadata', '{}'::jsonb);
  kB  jsonb := jsonb_build_object('role', 'authenticated', 'aud', 'authenticated', 'sub', gen_random_uuid(), 'app_metadata', jsonb_build_object('rolle', 'kunde'));
  kU  jsonb := jsonb_build_object('role', 'authenticated', 'aud', 'authenticated', 'sub', gen_random_uuid(), 'app_metadata', '{}'::jsonb, 'user_metadata', jsonb_build_object('rolle', 'admin'));   -- kunden kan selv skrive user_metadata: må ALDRIG give admin
  an  jsonb := jsonb_build_object('role', 'anon');
  sr  jsonb := jsonb_build_object('role', 'service_role');
  st text[] := array['venter','sender','sendt','delvis','fejl','annulleret'];
  ur text[] := array['venter>sender','sender>sender','sender>sendt','sender>delvis','sender>fejl'];
  ad text[] := array['venter>annulleret','annulleret>venter','fejl>venter','delvis>venter','fejl>annulleret','delvis>annulleret','sender>annulleret',
                     'venter>venter','sender>sender','sendt>sendt','delvis>delvis','fejl>fejl','annulleret>annulleret'];
  a text; b text; f text;
  ny text := 'insert into public.mail_outlook_plan (id, emne, tekst, til, kontakter, send_kl, status) values (%s, ''Ny'', ''Hej'', ''udvalgte'', ''{}'', now() + interval ''%s'', ''venter'')';
begin
  /* 1 · hvert statusskift for uret og for admin (36 + 36). send_kl ligger frem. Forventet: kun de tilladte giver »ok 1«, alle andre 42501 */
  foreach a in array st loop foreach b in array st loop
    f := case when (a || '>' || b) = any(ur) then 'ok 1' else '42501' end;
    insert into rt (hvad, forventet, fik) values ('uret ' || a || ' → ' || b, f,
      pg_temp.proev('service_role', sr, a, true, format('update public.mail_outlook_plan set status = %L where id = :id', b)));
    f := case when (a || '>' || b) = any(ad) then 'ok 1' else '42501' end;
    insert into rt (hvad, forventet, fik) values ('admin ' || a || ' → ' || b, f,
      pg_temp.proev('authenticated', adm, a, true, format('update public.mail_outlook_plan set status = %L where id = :id', b)));
  end loop; end loop;
  /* 2 · appens egne kald (Mails-tråden 1/1) */
  insert into rt (hvad, forventet, fik) values
   ('admin Opret', 'ok 1', pg_temp.proev('authenticated', adm, null, true, format(ny, ':id', '1 hour'))),
   ('admin Opret to gange (dobbeltklik, samme id)', '23505', pg_temp.proev('authenticated', adm, 'venter', true, format(ny, ':id', '1 hour'))),
   ('admin Opret med tid i fortiden', '22023', pg_temp.proev('authenticated', adm, null, true, format(ny, ':id', '-1 minute'))),
   ('admin Opret med urets felter (status sender)', '42501', pg_temp.proev('authenticated', adm, null, true, 'insert into public.mail_outlook_plan (id, emne, tekst, send_kl, status) values (:id, ''x'', ''y'', now() + interval ''1 hour'', ''sender'')')),
   ('admin Opret med forsoeg', '42501', pg_temp.proev('authenticated', adm, null, true, 'insert into public.mail_outlook_plan (id, emne, tekst, send_kl, forsoeg) values (:id, ''x'', ''y'', now() + interval ''1 hour'', 2)')),
   ('admin Ret på venter', 'ok 1', pg_temp.proev('authenticated', adm, 'venter', true, 'update public.mail_outlook_plan set emne = ''Nyt emne'', tekst = ''Ny tekst'', kontakter = ''{}'' where id = :id and status = ''venter''')),
   ('admin Ret på sender (appens filter)', 'ok 0', pg_temp.proev('authenticated', adm, 'sender', true, 'update public.mail_outlook_plan set emne = ''Nyt'' where id = :id and status = ''venter''')),
   ('admin Ret på sender (uden filter)', 'PL001', pg_temp.proev('authenticated', adm, 'sender', true, 'update public.mail_outlook_plan set emne = ''Nyt'' where id = :id')),
   ('admin Ret tekst på fejl', 'PL001', pg_temp.proev('authenticated', adm, 'fejl', true, 'update public.mail_outlook_plan set tekst = ''Nyt'' where id = :id')),
   ('admin Ret og annullér i ét', '42501', pg_temp.proev('authenticated', adm, 'venter', true, 'update public.mail_outlook_plan set tekst = ''Nyt'', status = ''annulleret'' where id = :id')),
   ('admin Flyt på venter', 'ok 1', pg_temp.proev('authenticated', adm, 'venter', true, 'update public.mail_outlook_plan set send_kl = now() + interval ''2 hours'' where id = :id and status = ''venter''')),
   ('admin Flyt til fortiden', '22023', pg_temp.proev('authenticated', adm, 'venter', true, 'update public.mail_outlook_plan set send_kl = now() - interval ''1 minute'' where id = :id and status = ''venter''')),
   ('admin Flyt på annulleret', '42501', pg_temp.proev('authenticated', adm, 'annulleret', true, 'update public.mail_outlook_plan set send_kl = now() + interval ''2 hours'' where id = :id')),
   ('admin Annullér (venter eller fejl)', 'ok 1', pg_temp.proev('authenticated', adm, 'fejl', false, 'update public.mail_outlook_plan set status = ''annulleret'' where id = :id and status in (''venter'', ''fejl'')')),
   ('admin Fortryd med tid frem', 'ok 1', pg_temp.proev('authenticated', adm, 'annulleret', true, 'update public.mail_outlook_plan set status = ''venter'' where id = :id and status = ''annulleret'' and send_kl > now() + interval ''1 minute''')),
   ('admin Fortryd med tid passeret (uden appens filter)', '22023', pg_temp.proev('authenticated', adm, 'annulleret', false, 'update public.mail_outlook_plan set status = ''venter'' where id = :id')),
   ('admin Prøv igen på fejl med gammelt send_kl', 'ok 1', pg_temp.proev('authenticated', adm, 'fejl', false, 'update public.mail_outlook_plan set status = ''venter'' where id = :id and status = ''fejl''')),
   ('admin Prøv igen på delvis med gammelt send_kl', 'ok 1', pg_temp.proev('authenticated', adm, 'delvis', false, 'update public.mail_outlook_plan set status = ''venter'' where id = :id and status = ''delvis''')),
   ('admin Prøv igen nulstiller forsoeg', 'ok 1', pg_temp.proev('authenticated', adm, 'fejl', false, 'update public.mail_outlook_plan set status = ''venter'' where id = :id and status = ''fejl'' returning 1 / (case when forsoeg = 0 and laast_kl is null then 1 else 0 end)')),
   /* PLANRET (Chef 2/1): efter Prøv igen står planen »venter« MED kopien (venter-kopi) — uret sender kopien, så kun tiden må flyttes; fast kode PL001 til appen */
   ('admin Ret emne med kopien', 'PL001', pg_temp.proev('authenticated', adm, 'venter-kopi', true, 'update public.mail_outlook_plan set emne = ''Nyt emne'' where id = :id and status = ''venter''')),
   ('admin Ret tekst med kopien', 'PL001', pg_temp.proev('authenticated', adm, 'venter-kopi', true, 'update public.mail_outlook_plan set tekst = ''Ny tekst'' where id = :id and status = ''venter''')),
   ('admin Ret til med kopien', 'PL001', pg_temp.proev('authenticated', adm, 'venter-kopi', true, 'update public.mail_outlook_plan set til = ''kunder'' where id = :id and status = ''venter''')),
   ('admin Ret kontakter med kopien', 'PL001', pg_temp.proev('authenticated', adm, 'venter-kopi', true, 'update public.mail_outlook_plan set kontakter = array[gen_random_uuid()] where id = :id and status = ''venter''')),
   ('admin Flyt tid med kopien', 'ok 1', pg_temp.proev('authenticated', adm, 'venter-kopi', true, 'update public.mail_outlook_plan set send_kl = now() + interval ''2 hours'' where id = :id and status = ''venter''')),
   ('admin Flyt tid med kopien til fortiden', '22023', pg_temp.proev('authenticated', adm, 'venter-kopi', true, 'update public.mail_outlook_plan set send_kl = now() - interval ''1 minute'' where id = :id and status = ''venter''')),
   ('admin Annullér med kopien', 'ok 1', pg_temp.proev('authenticated', adm, 'venter-kopi', true, 'update public.mail_outlook_plan set status = ''annulleret'' where id = :id and status = ''venter''')),
   ('admin Stop resten', 'ok 1', pg_temp.proev('authenticated', adm, 'sender', true, 'update public.mail_outlook_plan set status = ''annulleret'' where id = :id and status = ''sender''')),
   ('admin Set (set_kl på fejl)', 'ok 1', pg_temp.proev('authenticated', adm, 'fejl', false, 'update public.mail_outlook_plan set set_kl = now() where id = :id')),
   ('admin sætter resultat', '42501', pg_temp.proev('authenticated', adm, 'fejl', false, 'update public.mail_outlook_plan set resultat = ''{}'' where id = :id')),
   ('admin sætter forsoeg', '42501', pg_temp.proev('authenticated', adm, 'venter', true, 'update public.mail_outlook_plan set forsoeg = 2 where id = :id')),   -- planen har 0: 2 er en ændring, vagten skal se (Sikkerhedschefen 2/1)
   ('admin sætter mail_outlook_id', '42501', pg_temp.proev('authenticated', adm, 'venter', true, 'update public.mail_outlook_plan set mail_outlook_id = gen_random_uuid() where id = :id')),
   ('admin sætter sendt_kl', '42501', pg_temp.proev('authenticated', adm, 'fejl', false, 'update public.mail_outlook_plan set sendt_kl = now() where id = :id')),
   ('admin sletter venter', '42501', pg_temp.proev('authenticated', adm, 'venter', true, 'delete from public.mail_outlook_plan where id = :id')),
   ('admin sletter annulleret', '42501', pg_temp.proev('authenticated', adm, 'annulleret', true, 'delete from public.mail_outlook_plan where id = :id')),
   ('admin læser', 'ok 1', pg_temp.proev('authenticated', adm, 'venter', true, 'select id, emne, tekst, til, kontakter, send_kl, status, mail_outlook_id, resultat, forsoeg, naeste_kl, sendt_kl, set_kl, created_at, rettet_at from public.mail_outlook_plan where id = :id')),
  /* 3 · uret */
   ('uret opretter', '42501', pg_temp.proev('service_role', sr, null, true, format(ny, ':id', '1 hour'))),
   ('uret retter tekst', '42501', pg_temp.proev('service_role', sr, 'sender', true, 'update public.mail_outlook_plan set tekst = ''Nyt'' where id = :id')),
   ('uret flytter send_kl', '42501', pg_temp.proev('service_role', sr, 'sender', true, 'update public.mail_outlook_plan set send_kl = now() where id = :id')),
   ('uret skifter kontakter_laast', '42501', pg_temp.proev('service_role', sr, 'sender', true, 'update public.mail_outlook_plan set kontakter_laast = array[gen_random_uuid()] where id = :id')),
   ('uret skifter kopien', '42501', pg_temp.proev('service_role', sr, 'sender', true, 'update public.mail_outlook_plan set mail_outlook_id = gen_random_uuid() where id = :id')),
   ('uret tager planen (venter → sender med laast_kl)', 'ok 1', pg_temp.proev('service_role', sr, 'venter', false, 'update public.mail_outlook_plan set status = ''sender'', laast_kl = now() where id = :id and status in (''venter'', ''sender'')')),
   ('uret sætter resultat og naeste_kl mellem portioner', 'ok 1', pg_temp.proev('service_role', sr, 'sender', false, 'update public.mail_outlook_plan set resultat = ''{"sendt":40}'', naeste_kl = now() + interval ''1 hour'', laast_kl = null where id = :id and status = ''sender''')),
   ('uret sletter', '42501', pg_temp.proev('service_role', sr, 'fejl', false, 'delete from public.mail_outlook_plan where id = :id')),
  /* 4 · alle andre */
   ('kunde læser', 'ok 0', pg_temp.proev('authenticated', kA, 'venter', true, 'select * from public.mail_outlook_plan where id = :id')),
   ('kunde opretter', '42501', pg_temp.proev('authenticated', kA, null, true, format(ny, ':id', '1 hour'))),
   ('kunde annullerer', 'ok 0', pg_temp.proev('authenticated', kA, 'venter', true, 'update public.mail_outlook_plan set status = ''annulleret'' where id = :id')),
   ('anon læser', '42501', pg_temp.proev('anon', an, 'venter', true, 'select * from public.mail_outlook_plan')),
   ('anon opretter', '42501', pg_temp.proev('anon', an, null, true, format(ny, ':id', '1 hour'))),
  /* 5 · r3 (Sikkerhedschefen 2/1) */
   ('kunde med user_metadata.rolle = admin opretter', '42501', pg_temp.proev('authenticated', kU, null, true, format(ny, ':id', '1 hour'))),
   ('kunde med user_metadata.rolle = admin læser', 'ok 0', pg_temp.proev('authenticated', kU, 'venter', true, 'select * from public.mail_outlook_plan where id = :id')),
   ('kunde med user_metadata.rolle = admin annullerer', 'ok 0', pg_temp.proev('authenticated', kU, 'venter', true, 'update public.mail_outlook_plan set status = ''annulleret'' where id = :id')),
   ('kunde B læser', 'ok 0', pg_temp.proev('authenticated', kB, 'venter', true, 'select * from public.mail_outlook_plan where id = :id')),
   ('kunde B retter teksten', 'ok 0', pg_temp.proev('authenticated', kB, 'venter', true, 'update public.mail_outlook_plan set tekst = ''x'' where id = :id')),
   ('kunde B opretter', '42501', pg_temp.proev('authenticated', kB, null, true, format(ny, ':id', '1 hour'))),
   ('admin Opret: oprettet_af er kalderen (auth.uid())', 'ok 1', pg_temp.proev('authenticated', adm, null, true, format(ny, ':id', '1 hour') || ' returning 1 / (case when oprettet_af = auth.uid() then 1 else 0 end)')),
   ('admin Opret med proev_igen_kl', '42501', pg_temp.proev('authenticated', adm, null, true, 'insert into public.mail_outlook_plan (id, emne, tekst, send_kl, proev_igen_kl) values (:id, ''x'', ''y'', now() + interval ''1 hour'', now())')),
   ('admin sætter proev_igen_kl', '42501', pg_temp.proev('authenticated', adm, 'fejl', false, 'update public.mail_outlook_plan set proev_igen_kl = now() where id = :id')),
   ('admin Prøv igen stempler proev_igen_kl', 'ok 1', pg_temp.proev('authenticated', adm, 'fejl', false, 'update public.mail_outlook_plan set status = ''venter'' where id = :id and status = ''fejl'' returning 1 / (case when proev_igen_kl > now() - interval ''1 minute'' then 1 else 0 end)')),
   ('uret sætter proev_igen_kl', '42501', pg_temp.proev('service_role', sr, 'sender', false, 'update public.mail_outlook_plan set proev_igen_kl = now() where id = :id')),
   ('uret sætter oprettet_af', '42501', pg_temp.proev('service_role', sr, 'sender', false, 'update public.mail_outlook_plan set oprettet_af = gen_random_uuid() where id = :id'));
end $t$;

-- ÉT svar (Sikkerhedschefen 2/1): listen over afvigelser og tallene i samme række, så intet bliver skjult, hvis kun ét resultat vises. Bestået = afvigelser er null og tilfaelde = bestaaet.
select (select json_agg(json_build_object('nr', nr, 'hvad', hvad, 'forventet', forventet, 'fik', fik) order by nr) from rt where fik is distinct from forventet) as afvigelser,
       count(*) as tilfaelde, count(*) filter (where fik = forventet) as bestaaet,
       (select count(*) from public.mail_outlook_plan where id = '00000000-0000-4000-8000-00000000a001') as testdata_tilbage,
       (select count(*) from pg_indexes where schemaname = 'public' and tablename = 'mail_spor' and indexname = 'mail_spor_mail_id_email_key' and indexdef ilike 'CREATE UNIQUE INDEX%(mail_id, email)%') as unikt_indeks
from rt;
rollback;
-- Efter rollback: select count(*) from public.mail_outlook_plan;  → det samme som før (0 ved første oplægning).
