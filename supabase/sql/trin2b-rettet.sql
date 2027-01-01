-- LEKTIONER PR. PRODUKT, trin 2b · RETTET af sikkerhedschefen 1/1 2027. IKKE KØRT. Kræver Idas klik.
-- Kobler en lektion på et produkt lige efter en anden og rykker de følgende, alt eller intet.
-- Kører som kalderen (security invoker): reglerne på produkt_lektioner gælder, og funktionen tjekker selv admin.
begin;
create function public.lektion_kobl(p_produkt text, p_lektion text, p_efter text default null)
returns integer language plpgsql volatile security invoker set search_path = '' set lock_timeout = '5s' as $f$
declare plads integer; m integer;
begin
  if public.er_admin() is not true then raise exception 'Kun administratorer.' using errcode = '42501'; end if;
  if coalesce(p_produkt, '') = '' or coalesce(p_lektion, '') = '' then raise exception 'Produkt eller lektion mangler.'; end if;
  -- Hele tabellen, ikke kun funktionens egne kald: også flueben og sletninger fra en anden fane skal vente. Læsning er fri.
  lock table public.produkt_lektioner in share row exclusive mode;
  select sortering into plads from public.produkt_lektioner where produkt_id = p_produkt and lektion_id = p_lektion;
  if found then return plads; end if;                       -- findes den, røres intet
  if p_efter is null then plads := 1;
  else
    select sortering + 1 into plads from public.produkt_lektioner where produkt_id = p_produkt and lektion_id = p_efter;
    if not found then raise exception 'Lektionen % er ikke koblet på %.', p_efter, p_produkt; end if;
  end if;
  -- Modulerne må aldrig blandes: forloeb-mail læser rækkefølgen. Gælder lektioner med id'er som 4-1; andre id'er tjekkes ikke.
  if p_lektion ~ '^\d+-\d+$' then
    m := split_part(p_lektion, '-', 1)::integer;
    if exists (select 1 from (select sortering, case when lektion_id ~ '^\d+-\d+$' then split_part(lektion_id, '-', 1)::integer end as modul
                                from public.produkt_lektioner where produkt_id = p_produkt) x
               where (x.sortering < plads and x.modul > m) or (x.sortering >= plads and x.modul < m)) then
      raise exception 'Plads % passer ikke til modulet for lektionen %.', plads, p_lektion; end if;
  end if;
  if exists (select 1 from public.produkt_lektioner where produkt_id = p_produkt and sortering = plads) then
    update public.produkt_lektioner set sortering = sortering + 1 where produkt_id = p_produkt and sortering >= plads;
  end if;
  insert into public.produkt_lektioner(produkt_id, lektion_id, sortering) values (p_produkt, p_lektion, plads);
  return plads;
end $f$;
revoke execute on function public.lektion_kobl(text, text, text) from public, anon;
grant execute on function public.lektion_kobl(text, text, text) to authenticated;
commit;
-- Fortryd: drop function public.lektion_kobl(text, text, text);   (appen skriver så intet; koblinger, der er lavet, bliver stående)
