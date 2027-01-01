-- LEKTIONER PR. PRODUKT, trin 2 · RETTET af sikkerhedschefen 1/1 2027. KØRT 1/1 2027 (den kørte fil med Idas liste over koder ligger i notemappen; her er koderne skjult).
-- Ændrer ikke, hvad nogen kunde ser: læsereglerne på lektioner røres ikke her.
-- Kontrakten §1: ny tabel, adgangsbeskyttelse og regel i samme transaktion. §2: koden er her adgang, ikke dataejer; rækken følger koden ved kodeskift og sletning.
-- Alt eller intet: fejler én vagt, er intet ændret. Køres filen to gange, stopper den på »already exists« uden at ændre noget.
begin;
set local lock_timeout = '5s';        -- venter aldrig længe på en lås; så hellere stoppe og prøve igen
set local statement_timeout = '30s';
-- Læsning er fri hele vejen. Kun skrivning til de tre tabeller venter de få øjeblikke, det tager.
lock table public.virksomhedskoder, public.produkt_lektioner, public.lektioner in share row exclusive mode;

-- VAGT 1: koblingerne er præcis som målt 1/1 (89 rækker, 4-1 mangler, 3-8 = 21, 4-2 = 22), og ingen adgang er uafklaret
do $v$
declare s text; u text;
begin
  select md5(string_agg(produkt_id||':'||lektion_id||':'||sortering, ',' order by produkt_id collate "C", sortering, lektion_id collate "C"))
    into s from public.produkt_lektioner;
  if s is distinct from 'ac4a94dd9fafc90fb87ebe1bdcab3013' then
    raise exception 'Vagt 1: koblingerne er ændret siden målingen 1/1. Mål igen. Intet er ændret.'; end if;
  select string_agg(v.kode, ', ' order by v.kode) into u from public.virksomhedskoder v
   where coalesce(v.forloeb, '') !~* '^\s*(you\s+got\s+this|10-dages energiprogram|reset din energi)'
     and v.kode <> all (array['SE-NOTEMAPPEN'])   -- Idas liste (koder afgjort uden lektioner: Content Studio, Succesfuld Detail 2026, gamle adgange, delte lister; klik 1/1) — se notemappen, trin2-rettet-KOERT-1-1-MED-KODER.sql. Adgangskoder står aldrig i repoet (KODER-I-REPO 2/1)                                                                  -- Delte lister: ingen lektioner i dag
     and coalesce(v.forloeb, '') !~* '^\s*content studio\s*$';                                                 -- nye Content Studio-køb: samme afgørelse
  if u is not null then raise exception 'Vagt 1: adgange uden afgørelse: %. Intet er ændret.', u; end if;
end $v$;

create table public.kode_produkter (
  kode text not null references public.virksomhedskoder(kode) on update cascade on delete cascade,
  produkt_id text not null references public.produkter(id) on delete restrict,
  oprettet timestamptz not null default now(),
  primary key (kode, produkt_id));
comment on table public.kode_produkter is 'Hvilke produkter en adgangskode giver. Adgang, ikke ejerdata (kontrakten §2). Kun admin.';
alter table public.kode_produkter enable row level security;
create policy "kun admin" on public.kode_produkter for all to authenticated
  using ((select public.er_admin())) with check ((select public.er_admin()));
revoke all on public.kode_produkter from public, anon, authenticated;
grant select, insert, update, delete on public.kode_produkter to authenticated;   -- reglen ovenfor slipper kun admin igennem

-- Ét sted for oversættelsen fra forløb til produkt; både udfyldningen og triggeren bruger den.
create function public.produkt_af_forloeb(p_forloeb text) returns text language sql immutable set search_path = '' as $f$
  select case when p_forloeb ~* '^\s*you\s+got\s+this' then 'yougotthis'
              when p_forloeb ~* '^\s*(10-dages energiprogram|reset din energi)' then 'reset'   -- »Reset din energi« er navnet, Opret kunde skriver
              when p_forloeb ~* '^\s*tts\s*$' then 'tts' end
$f$;
revoke execute on function public.produkt_af_forloeb(text) from public, anon, authenticated;

create function public.kode_produkt_saet() returns trigger language plpgsql security definer set search_path = '' as $f$
declare p text;
begin
  if tg_op = 'UPDATE' and new.forloeb is not distinct from old.forloeb then return null; end if;   -- gemmes det samme igen, røres koblingen ikke
  p := public.produkt_af_forloeb(new.forloeb);
  if p is not null then
    insert into public.kode_produkter(kode, produkt_id) values (new.kode, p) on conflict do nothing;
  end if;
  return null;
exception when others then
  raise warning 'kode_produkt_saet: % (%)', sqlerrm, sqlstate;   -- må aldrig afvise en ny kunde; den natlige alarm fanger den
  return null;
end $f$;
revoke execute on function public.kode_produkt_saet() from public, anon, authenticated;
create trigger kode_produkt_saet after insert or update of forloeb on public.virksomhedskoder
  for each row execute function public.kode_produkt_saet();

insert into public.kode_produkter(kode, produkt_id)
select kode, public.produkt_af_forloeb(forloeb) from public.virksomhedskoder where public.produkt_af_forloeb(forloeb) is not null;

-- 3.1 Shinemanageren (4-1) på plads 22, mellem 3-8 (21) og 4-2 (22 → 23)
update public.produkt_lektioner set sortering = sortering + 1 where produkt_id = 'yougotthis' and sortering >= 22;
insert into public.produkt_lektioner(produkt_id, lektion_id, sortering) values ('yougotthis', '4-1', 22);

-- VAGT 2: resultatet er præcis det udregnede, ellers rulles alt tilbage
do $v$
declare s text;
begin
  select md5(string_agg(produkt_id||':'||lektion_id||':'||sortering, ',' order by produkt_id collate "C", sortering, lektion_id collate "C"))
    into s from public.produkt_lektioner;
  if s is distinct from '19d6ab9c8d19c48f97b167e31225d080' then raise exception 'Vagt 2: rækkefølgen er ikke den udregnede. Intet er ændret.'; end if;
  if exists (select 1 from public.lektioner l where not exists (select 1 from public.produkt_lektioner p where p.produkt_id = 'yougotthis' and p.lektion_id = l.id)) then
    raise exception 'Vagt 2: en lektion står uden for YOU GOT THIS. Intet er ændret.'; end if;
  if exists (select 1 from public.virksomhedskoder v where public.produkt_af_forloeb(v.forloeb) is not null
             and not exists (select 1 from public.kode_produkter k where k.kode = v.kode and k.produkt_id = public.produkt_af_forloeb(v.forloeb))) then
    raise exception 'Vagt 2: en adgang mangler sit produkt. Intet er ændret.'; end if;
end $v$;
commit;

-- Kvittering. Forventet 1/1: 52 koder · 39 yougotthis · 1 reset · 12 uden produkt · 90 koblinger
select (select count(*) from public.virksomhedskoder) as koder,
       (select count(*) from public.kode_produkter where produkt_id = 'yougotthis') as yougotthis,
       (select count(*) from public.kode_produkter where produkt_id = 'reset') as reset,
       (select count(*) from public.virksomhedskoder v where not exists (select 1 from public.kode_produkter k where k.kode = v.kode)) as uden_produkt,
       (select count(*) from public.produkt_lektioner where produkt_id = 'yougotthis') as koblinger;
