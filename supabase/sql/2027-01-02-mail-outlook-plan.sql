-- PLANOUT · »Tidspunkt i Ny mail« (Idas ønske 1/1 via Chef: »… gøre dem klar nu, men så vælge et tidspunkt for udsendelse. Og at jeg så også i mit system fik en bekræftelse for, at det var sket-agtigt.«)
-- IKKE LAGT OP. Lægges op af Chef efter Idas klik og efter rolletesten i docs/mailflow/planout-rolletest-2027-01-02.md (defineret FØR oplægning).
-- Fortryd i to trin: …-plan-fortryd-1-stop-uret.sql (kun uret) og …-plan-fortryd-2-fjern-tabellen.sql (stopper selv, hvis en plan venter eller sender).
-- Kan køres igen uden skade. Intet eksisterende slettes eller ændres.
--
-- Det unikke indeks på mail_spor (mail_id, email) FINDES allerede på live (mail_spor_mail_id_email_key, MÅLT af Chef 1/1: 133 rækker, 133 unikke) og oprettes IKKE her.
-- Det skelner mellem store og små bogstaver; planvejen i mail-outlook skriver derfor altid adressen med små bogstaver (spærre i PLANOUTSERVER). Kontrollen nederst kræver, at indekset er der.

-- PLANTX (Sikkerhedschefen 2/1): hele filen er ÉN transaktion — tabellen, RLS, politikken, vagten og uret kommer sammen eller slet ikke.
begin;

-- 0) Stop, hvis det unikke indeks ikke er der (så oprettes intet).
do $$ begin
  if not exists (select 1 from pg_indexes where schemaname = 'public' and tablename = 'mail_spor' and indexname = 'mail_spor_mail_id_email_key'
                 and indexdef ilike 'CREATE UNIQUE INDEX%(mail_id, email)%') then
    raise exception 'PLANOUT: det unikke indeks mail_spor_mail_id_email_key på mail_spor (mail_id, email) mangler — intet er oprettet';
  end if;
end $$;

-- 1) Tabellen. Kun administratorer under RLS; ingen adgang for anon eller kunder. Uret (service_role) går uden om RLS, men ikke uden om vagten (trin 2).
create table if not exists public.mail_outlook_plan (
  id              uuid primary key,                         -- appens egen uuid: et dobbeltklik eller to faner giver samme id og afvises af primærnøglen
  emne            text not null check (char_length(emne) between 1 and 200),
  tekst           text not null check (char_length(tekst) between 1 and 50000),
  til             text not null default 'udvalgte' check (char_length(til) between 1 and 40),
  kontakter       uuid[] not null default '{}' check (cardinality(kontakter) <= 250),
  send_kl         timestamptz not null,
  status          text not null default 'venter' check (status in ('venter','sender','sendt','delvis','fejl','annulleret')),
  mail_outlook_id uuid unique,                              -- (unik: én plan pr. mail — Chefs hul 3) sættes af uret én gang, før første modtager; kopien af emne og tekst ligger dér
  kontakter_laast uuid[],                                   -- modtagerne, som de var, da uret tog planen (alle portioner bruger dem)
  resultat        jsonb,                                    -- tal: { i_alt, sendt, fejl, usikker (et TAL), sprunget: { udenMail, afmeldt, ikkeJa, udenFornavn }, besked, naeste }
  forsoeg         int not null default 0,
  laast_kl        timestamptz,                              -- en kørsel holder planen; ældre end 10 min = kørslen døde (Supabase stopper efter 150 sek.)
  naeste_kl       timestamptz,                              -- døgnloftet: tidligst næste portion
  sendt_kl        timestamptz,                              -- færdig (sendt, delvis eller fejl) — kilden til bekræftelsen i Backstage
  set_kl          timestamptz,                              -- Ida har set »Blev ikke sendt« / bekræftelsen (gemt i basen, så den også er set på telefonen)
  proev_igen_kl   timestamptz,                              -- PLANSEN: KUN vagten sætter den, når Ida trykker »Prøv igen« (fejl/delvis → venter); uret sender ikke en plan, der er over 6 timer for sent, regnet fra max(send_kl, proev_igen_kl)
  oprettet_af     uuid not null default auth.uid(),         -- PLANAF: bliver sendt_af på kopien i mail_outlook (NOT NULL dér, og uret har ingen auth.uid())
  created_at      timestamptz not null default now(),
  rettet_at       timestamptz not null default now()
);
alter table public.mail_outlook_plan enable row level security;
revoke all on public.mail_outlook_plan from anon;
drop policy if exists mail_outlook_plan_admin on public.mail_outlook_plan;
create policy mail_outlook_plan_admin on public.mail_outlook_plan for all to authenticated using (public.er_admin()) with check (public.er_admin());
create index if not exists mail_outlook_plan_klar on public.mail_outlook_plan (send_kl) where status in ('venter','sender');

-- 2) VAGTEN (Chef 1/1): hvem må skifte status, og hvad må rettes.
--    Uret (service_role):  venter → sender → sendt | delvis | fejl   (sender → sender mellem portionerne). Intet andet. Uret retter aldrig emne, tekst, til, modtagere eller tid.
--    Admin (er_admin()):    venter → annulleret · annulleret → venter (kun hvis send_kl stadig er frem) · fejl → venter (Prøv igen; et gammelt send_kl afvises IKKE — uret sender ved næste slag)
--                           · delvis → venter (Prøv igen, som fejl → venter) · fejl → annulleret og delvis → annulleret (Mails-tråden og Chef 1/1) · sender → annulleret (resten stoppes).
--                           Ved Prøv igen sender uret kun til dem, der hverken har sendt_at i mail_spor eller står som usikker (række uden sendt_at og uden fejl).
--                           Emne, tekst, til, modtagere og tid kan KUN rettes, mens planen er »venter« (og forbliver »venter«). set_kl må admin altid sætte.
--                           PLANRET (Chef 2/1): har planen en kopi (mail_outlook_id er sat — efter Prøv igen eller en start), sender uret KOPIEN. Så afvises enhver ændring af emne, tekst, til
--                           og kontakter med den faste fejlkode PL001 og beskeden »Mailen er allerede i gang. Du kan kun flytte tidspunktet.« Kun send_kl må flyttes (og kun frem).
--                           Urets egne felter (mail_outlook_id, kontakter_laast, resultat, forsoeg, laast_kl, naeste_kl, sendt_kl) kan admin ikke sætte; ved fejl → venter nulstiller vagten forsoeg og laast_kl.
--    Sletning: ingen (appen sletter ikke; en annulleret plan bliver stående som spor). Alle andre: afvist. Databasens ejer (postgres i SQL-editoren) må alt — kun til oprydning efter rolletesten.
create or replace function public.mail_outlook_plan_vagt() returns trigger
language plpgsql security invoker set search_path = public as $$
declare
  rolle text := coalesce(auth.role(), '');
  ur boolean := rolle = 'service_role';
  ejer boolean := current_user in ('postgres', 'supabase_admin');
  admin boolean := false;
begin
  if ejer then return coalesce(new, old); end if;
  if not ur then admin := coalesce(public.er_admin(), false); end if;
  if not ur and not admin then raise exception 'mail_outlook_plan: ingen adgang' using errcode = '42501'; end if;

  if tg_op = 'INSERT' then
    if ur then raise exception 'mail_outlook_plan: uret opretter ikke planer' using errcode = '42501'; end if;
    if new.status <> 'venter' or new.mail_outlook_id is not null or new.kontakter_laast is not null or new.resultat is not null
       or new.forsoeg <> 0 or new.laast_kl is not null or new.naeste_kl is not null or new.sendt_kl is not null or new.set_kl is not null or new.proev_igen_kl is not null then
      raise exception 'mail_outlook_plan: en ny plan skal stå som venter uden urets felter' using errcode = '42501';
    end if;
    if new.send_kl <= now() then raise exception 'mail_outlook_plan: tidspunktet er passeret' using errcode = '22023'; end if;
    new.oprettet_af := auth.uid(); new.created_at := now(); new.rettet_at := now();
    return new;
  end if;

  if tg_op = 'DELETE' then
    raise exception 'mail_outlook_plan: en plan slettes ikke — annullér den' using errcode = '42501';
  end if;

  -- UPDATE
  if new.id <> old.id or new.oprettet_af is distinct from old.oprettet_af or new.created_at <> old.created_at then
    raise exception 'mail_outlook_plan: id og oprettelse kan ikke ændres' using errcode = '42501';
  end if;

  if ur then
    if new.emne <> old.emne or new.tekst <> old.tekst or new.til <> old.til or new.kontakter <> old.kontakter or new.send_kl <> old.send_kl or new.set_kl is distinct from old.set_kl
       or new.proev_igen_kl is distinct from old.proev_igen_kl then
      raise exception 'mail_outlook_plan: uret retter ikke mailen' using errcode = '42501';
    end if;
    if not ((old.status = 'venter' and new.status = 'sender')
         or (old.status = 'sender' and new.status in ('sender', 'sendt', 'delvis', 'fejl'))) then
      raise exception 'mail_outlook_plan: uret må ikke gå fra % til %', old.status, new.status using errcode = '42501';
    end if;
    if old.mail_outlook_id is not null and new.mail_outlook_id is distinct from old.mail_outlook_id then
      raise exception 'mail_outlook_plan: kopien af mailen kan ikke skiftes' using errcode = '42501';
    end if;
    if old.kontakter_laast is not null and new.kontakter_laast is distinct from old.kontakter_laast then
      raise exception 'mail_outlook_plan: modtagerne er låst' using errcode = '42501';
    end if;
    new.rettet_at := now();
    return new;
  end if;

  -- admin
  if new.mail_outlook_id is distinct from old.mail_outlook_id or new.kontakter_laast is distinct from old.kontakter_laast or new.resultat is distinct from old.resultat
     or new.naeste_kl is distinct from old.naeste_kl or new.sendt_kl is distinct from old.sendt_kl or new.proev_igen_kl is distinct from old.proev_igen_kl
     or ((new.forsoeg <> old.forsoeg or new.laast_kl is distinct from old.laast_kl) and not (old.status in ('fejl', 'delvis') and new.status = 'venter')) then
    raise exception 'mail_outlook_plan: urets felter kan kun sættes af uret' using errcode = '42501';
  end if;
  if old.mail_outlook_id is not null and (new.emne <> old.emne or new.tekst <> old.tekst or new.til <> old.til or new.kontakter <> old.kontakter) then
    raise exception 'Mailen er allerede i gang. Du kan kun flytte tidspunktet.' using errcode = 'PL001';
  end if;
  if new.emne <> old.emne or new.tekst <> old.tekst or new.til <> old.til or new.kontakter <> old.kontakter or new.send_kl <> old.send_kl then
    if not (old.status = 'venter' and new.status = 'venter') then
      raise exception 'mail_outlook_plan: mailen kan kun rettes, mens den venter' using errcode = '42501';
    end if;
    if new.send_kl <> old.send_kl and new.send_kl <= now() then raise exception 'mail_outlook_plan: tidspunktet er passeret' using errcode = '22023'; end if;
  end if;
  if new.status <> old.status then
    if (old.status = 'venter' and new.status = 'annulleret')
       or (old.status = 'sender' and new.status = 'annulleret')
       or (old.status in ('fejl', 'delvis') and new.status = 'annulleret') then null;
    elsif old.status = 'annulleret' and new.status = 'venter' then
      if new.send_kl <= now() then raise exception 'mail_outlook_plan: tidspunktet er passeret — vælg en ny tid' using errcode = '22023'; end if;
    elsif old.status in ('fejl', 'delvis') and new.status = 'venter' then
      new.forsoeg := 0; new.laast_kl := null; new.proev_igen_kl := now();   -- et bevidst »Prøv igen«: 6-timers-grænsen regnes herfra
    else
      raise exception 'mail_outlook_plan: administratoren må ikke gå fra % til %', old.status, new.status using errcode = '42501';
    end if;
  end if;
  new.rettet_at := now();
  return new;
end $$;
drop trigger if exists mail_outlook_plan_vagt on public.mail_outlook_plan;
create trigger mail_outlook_plan_vagt before insert or update or delete on public.mail_outlook_plan for each row execute function public.mail_outlook_plan_vagt();

-- 3) Databasens ur: hvert 5. minut kaldes mail-outlook med { "art": "plan" } — KUN når en plan er klar. Samme kald som mail-ur (Verify JWT er TIL, så nøglen er
--    projektets service_role-JWT fra Vault, »mail_ur_noegle«, som Ida allerede har lagt ind). Ingen nøgleværdi står i denne fil.
create extension if not exists pg_cron;
create extension if not exists pg_net;
select cron.unschedule('mail-outlook-plan') where exists (select 1 from cron.job where jobname = 'mail-outlook-plan');
select cron.schedule('mail-outlook-plan', '*/5 * * * *', $job$
  select net.http_post(
    url := 'https://eikcvvppuphnananxcvp.supabase.co/functions/v1/mail-outlook',
    headers := jsonb_build_object('Content-Type', 'application/json', 'Authorization', 'Bearer ' || (select decrypted_secret from vault.decrypted_secrets where name = 'mail_ur_noegle' limit 1)),
    body := '{"art":"plan"}'::jsonb,
    timeout_milliseconds := 150000
  )
  where exists (select 1 from public.mail_outlook_plan
                 where status in ('venter', 'sender') and send_kl <= now()
                   and (naeste_kl is null or naeste_kl <= now())
                   and (laast_kl is null or laast_kl < now() - interval '10 minutes'))
    and exists (select 1 from vault.decrypted_secrets where name = 'mail_ur_noegle');
$job$);

commit;

-- Kontrol (læser kun)
select
  (select relrowsecurity from pg_class where oid = 'public.mail_outlook_plan'::regclass) as rls_til,
  (select count(*) from pg_policies where schemaname = 'public' and tablename = 'mail_outlook_plan') as politikker,
  (select count(*) from pg_policies where schemaname = 'public' and tablename = 'mail_outlook_plan' and ('anon' = any(roles) or 'public' = any(roles))) as aabne_politikker,
  (select count(*) from pg_trigger where tgrelid = 'public.mail_outlook_plan'::regclass and tgname = 'mail_outlook_plan_vagt') as vagt,
  (select count(*) from pg_indexes where schemaname = 'public' and tablename = 'mail_spor' and indexname = 'mail_spor_mail_id_email_key' and indexdef ilike 'CREATE UNIQUE INDEX%(mail_id, email)%') as unikt_indeks_mail_spor,
  (select count(*) from cron.job where jobname = 'mail-outlook-plan') as ur_job;
