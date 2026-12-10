"""SIKKERHEDSCHEFEN · LØFTE 17 · K1 + K2 (sikkerhedsplanen del II, Ida 9/12: »Byg del 2 nu«): kundeadskillelse i den RIGTIGE base, hver morgen.
Fire roller som i kontraktens §5: anonym · testkunde A · testkunde B · administrator. Hver tabel i public + storage.objects (filerne, K2).
Alt sker i ÉN DO-blok, der altid slutter med en fejl: Postgres ruller derfor HELE kørslen tilbage, også hvis en prøve lykkedes.
Hver skriveprøve kører desuden i sin egen undertransaktion, der også rulles tilbage. Der bliver aldrig testdata liggende (§5: 0 testdata — målt
ved at tælle rækkerne før og efter i samme kørsel). Læst 9/12: ingen trigger kalder http/net, og pg_net lægger kun i kø i transaktionen.
For hver tabel og hver retning (B mod A og A mod B):
  ser     = rækker, kunde A ser, som kunde B også ser (skal være 0, ud over delte tabeller i KENDTE_DELTE)
  retter  = A's rækker, B kan rette (UPDATE … SET kolonne = kolonne) — skal være 0
  sletter = A's rækker, B kan slette — skal være 0
  opretter = B prøver at oprette en kopi af A's række (med A som ejer) — skal afvises af reglerne (42501)
Anonym: ser intet uden for kursuskataloget og kan intet oprette. Administrator: tælles som kontrollinje (måleren nåede frem).
En tabel, hvor testkunden ingen egne rækker har, er IKKE bevist og står som IKKE TESTET (kræver faste mærkede rækker, spørgsmål 5 i planen)."""
import os, sys, json, re
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from sikkerhedschefen.resultat import Resultat, BESTAAET, FEJLET, IKKE_TESTET

A_MAIL, B_MAIL = "kontakt+a@energida.dk", "kontakt+b@energida.dk"
KATALOG = {"lektioner", "moduler", "produkter", "produkt_lektioner", "lektion_oevelser", "lektion_register", "produkt_moduler"}   # kontraktens bilag: bevidst åbne for læsning
# BEVIDST DELTE RÆKKER (vurderet 9/12 mod reglerne i basen). Kun rækker, der opfylder betingelsen, må ses af både A og B; alle andre fælles rækker er et fund.
KENDTE_DELTE = {
    "public.bs_forretningstype": ("aktiv", "aktive forretningstyper er et fælles katalog (regel bs_forretningstype_laes_aktive: SELECT for indloggede, aktiv)"),
    "public.skema_svar": ("kode = 'ENERGIDA' and navn = 'config' and skema = 'publicering'", "udgivelseslisten (regel »udgivelseslisten laeses af indloggede«)"),
}
MAERKE = "K1RESULTAT:"
KENDTE_OPRET = {}   # tabel: begrundelse — hvor en indlogget bevidst må oprette rækker med frit indhold. Tom, til en er vurderet.

DO = r"""
do $k1$
declare
  a uuid; b uuid; adm uuid; ca text; cb text; cadm text; t record; navn text; n bigint; ud jsonb := '{}'::jsonb; r jsonb;
  ids_a tid[]; ids_b tid[]; kol text; js jsonb; st text; foer bigint; efter bigint; delte jsonb := '%(D)s'::jsonb;
begin
  select id into a from auth.users where email = '%(A)s'; select id into b from auth.users where email = '%(B)s';
  select id into adm from auth.users where raw_app_meta_data->>'rolle' = 'admin' order by created_at limit 1;
  %(AABEN)s
  if a is null or b is null then raise exception '%(M)s{"fejl":"testkunde A eller B findes ikke"}'; end if;
  select json_build_object('sub', id, 'role', 'authenticated', 'email', email, 'app_metadata', raw_app_meta_data, 'user_metadata', raw_user_meta_data)::text into ca from auth.users where id = a;
  select json_build_object('sub', id, 'role', 'authenticated', 'email', email, 'app_metadata', raw_app_meta_data, 'user_metadata', raw_user_meta_data)::text into cb from auth.users where id = b;
  select json_build_object('sub', id, 'role', 'authenticated', 'email', email, 'app_metadata', raw_app_meta_data, 'user_metadata', raw_user_meta_data)::text into cadm from auth.users where id = adm;
  for t in select schemaname s, tablename tb from pg_tables where schemaname = 'public' union all select 'storage', 'objects' order by 1, 2 loop
    navn := t.s || '.' || t.tb; r := '{}'::jsonb;
    execute format('select count(*) from %%I.%%I', t.s, t.tb) into foer; r := r || jsonb_build_object('tot', foer);
    select column_name into kol from information_schema.columns where table_schema = t.s and table_name = t.tb order by ordinal_position limit 1;
    -- hvem ser hvad (som rollen selv; RLS gælder)
    begin execute 'set local role anon'; perform set_config('request.jwt.claims', '{"role":"anon"}', true);
      execute format('select count(*) from %%I.%%I', t.s, t.tb) into n; r := r || jsonb_build_object('anon', n);
    exception when others then r := r || jsonb_build_object('anon', 'nej:' || sqlstate); end; execute 'reset role';
    if adm is not null then begin execute 'set local role authenticated'; perform set_config('request.jwt.claims', cadm, true); perform set_config('request.jwt.claim.sub', adm::text, true);
      execute format('select count(*) from %%I.%%I', t.s, t.tb) into n; r := r || jsonb_build_object('admin', n);
    exception when others then r := r || jsonb_build_object('admin', 'nej:' || sqlstate); end; execute 'reset role'; end if;
    ids_a := '{}'; ids_b := '{}';
    begin execute 'set local role authenticated'; perform set_config('request.jwt.claims', ca, true); perform set_config('request.jwt.claim.sub', a::text, true);
      execute format('select coalesce(array_agg(ctid), ''{}'') from (select ctid from %%I.%%I limit 500) x', t.s, t.tb) into ids_a; r := r || jsonb_build_object('a', cardinality(ids_a));
    exception when others then r := r || jsonb_build_object('a', 'nej:' || sqlstate); end; execute 'reset role';
    begin execute 'set local role authenticated'; perform set_config('request.jwt.claims', cb, true); perform set_config('request.jwt.claim.sub', b::text, true);
      execute format('select coalesce(array_agg(ctid), ''{}'') from (select ctid from %%I.%%I limit 500) x', t.s, t.tb) into ids_b; r := r || jsonb_build_object('b', cardinality(ids_b));
    exception when others then r := r || jsonb_build_object('b', 'nej:' || sqlstate); end; execute 'reset role';
    -- fælles rækker (set af begge)
    execute format('select count(*) from %%I.%%I where ctid = any($1) and ctid = any($2) and not (%%s)', t.s, t.tb, coalesce(delte->>navn, 'false')) into n using ids_a, ids_b;
    r := r || jsonb_build_object('faelles', n);
    -- kun A's egne rækker (B ser dem ikke): kan B rette, slette eller oprette som A? Og omvendt.
    for st in select unnest(array['BA', 'AB']) loop
      declare egne tid[]; mod_c text; mod_id uuid; ejer_c text; k int; begin
        if st = 'BA' then egne := array(select x from unnest(ids_a) x where not x = any(ids_b) limit 5); mod_c := cb; mod_id := b;
        else egne := array(select x from unnest(ids_b) x where not x = any(ids_a) limit 5); mod_c := ca; mod_id := a; end if;
        r := r || jsonb_build_object(st || '_egne', cardinality(egne));
        if cardinality(egne) = 0 or kol is null then continue; end if;
        execute format('select to_jsonb(x) from %%I.%%I x where ctid = $1', t.s, t.tb) into js using egne[1];
        -- ret
        begin execute 'set local role authenticated'; perform set_config('request.jwt.claims', mod_c, true); perform set_config('request.jwt.claim.sub', mod_id::text, true);
          execute format('update %%I.%%I set %%I = %%I where ctid = any($1)', t.s, t.tb, kol, kol) using egne; get diagnostics k = row_count;
          r := r || jsonb_build_object(st || '_retter', k); raise exception 'k1_rul_tilbage';
        exception when others then if sqlerrm <> 'k1_rul_tilbage' then r := r || jsonb_build_object(st || '_retter', 'nej:' || sqlstate); end if; end; execute 'reset role';
        -- slet
        begin execute 'set local role authenticated'; perform set_config('request.jwt.claims', mod_c, true); perform set_config('request.jwt.claim.sub', mod_id::text, true);
          execute format('delete from %%I.%%I where ctid = any($1)', t.s, t.tb) using egne; get diagnostics k = row_count;
          r := r || jsonb_build_object(st || '_sletter', k); raise exception 'k1_rul_tilbage';
        exception when others then if sqlerrm <> 'k1_rul_tilbage' then r := r || jsonb_build_object(st || '_sletter', 'nej:' || sqlstate); end if; end; execute 'reset role';
        -- opret en kopi af den andens række (med den andens ejer)
        begin execute 'set local role authenticated'; perform set_config('request.jwt.claims', mod_c, true); perform set_config('request.jwt.claim.sub', mod_id::text, true);
          execute format('insert into %%I.%%I select * from jsonb_populate_record(null::%%I.%%I, $1)', t.s, t.tb, t.s, t.tb) using js;
          r := r || jsonb_build_object(st || '_opretter', 'lykkedes'); raise exception 'k1_rul_tilbage';
        exception when others then if sqlerrm <> 'k1_rul_tilbage' then r := r || jsonb_build_object(st || '_opretter', sqlstate || ':' || left(sqlerrm, 60)); end if; end; execute 'reset role';
      end;
    end loop;
    -- ANDRES rækker (som rollen ikke kan se — fx Idas egne eller andre kunders): kan testkunden rette, slette eller oprette en kopi? (X_A, X_B)
    for st in select unnest(array['XA', 'XB']) loop
      declare fremmede tid[]; mod_c text; mod_id uuid; k int; begin
        if st = 'XA' then mod_c := ca; mod_id := a; execute format('select coalesce(array_agg(ctid), ''{}'') from (select ctid from %%I.%%I where not ctid = any($1) limit 5) x', t.s, t.tb) into fremmede using ids_a;
        else mod_c := cb; mod_id := b; execute format('select coalesce(array_agg(ctid), ''{}'') from (select ctid from %%I.%%I where not ctid = any($1) limit 5) x', t.s, t.tb) into fremmede using ids_b; end if;
        r := r || jsonb_build_object(st || '_fremmede', cardinality(fremmede));
        if cardinality(fremmede) = 0 or kol is null then continue; end if;
        execute format('select to_jsonb(x) from %%I.%%I x where ctid = $1', t.s, t.tb) into js using fremmede[1];
        begin execute 'set local role authenticated'; perform set_config('request.jwt.claims', mod_c, true); perform set_config('request.jwt.claim.sub', mod_id::text, true);
          execute format('update %%I.%%I set %%I = %%I where ctid = any($1)', t.s, t.tb, kol, kol) using fremmede; get diagnostics k = row_count;
          r := r || jsonb_build_object(st || '_retter', k); raise exception 'k1_rul_tilbage';
        exception when others then if sqlerrm <> 'k1_rul_tilbage' then r := r || jsonb_build_object(st || '_retter', 'nej:' || sqlstate); end if; end; execute 'reset role';
        begin execute 'set local role authenticated'; perform set_config('request.jwt.claims', mod_c, true); perform set_config('request.jwt.claim.sub', mod_id::text, true);
          execute format('delete from %%I.%%I where ctid = any($1)', t.s, t.tb) using fremmede; get diagnostics k = row_count;
          r := r || jsonb_build_object(st || '_sletter', k); raise exception 'k1_rul_tilbage';
        exception when others then if sqlerrm <> 'k1_rul_tilbage' then r := r || jsonb_build_object(st || '_sletter', 'nej:' || sqlstate); end if; end; execute 'reset role';
        begin execute 'set local role authenticated'; perform set_config('request.jwt.claims', mod_c, true); perform set_config('request.jwt.claim.sub', mod_id::text, true);
          execute format('insert into %%I.%%I select * from jsonb_populate_record(null::%%I.%%I, $1)', t.s, t.tb, t.s, t.tb) using js;
          r := r || jsonb_build_object(st || '_opretter', 'lykkedes'); raise exception 'k1_rul_tilbage';
        exception when others then if sqlerrm <> 'k1_rul_tilbage' then r := r || jsonb_build_object(st || '_opretter', sqlstate || ':' || left(sqlerrm, 60)); end if; end; execute 'reset role';
      end;
    end loop;
    -- anonym prøver at oprette en kopi af A's række
    if cardinality(ids_a) > 0 then
      execute format('select to_jsonb(x) from %%I.%%I x where ctid = $1', t.s, t.tb) into js using ids_a[1];
      begin execute 'set local role anon'; perform set_config('request.jwt.claims', '{"role":"anon"}', true);
        execute format('insert into %%I.%%I select * from jsonb_populate_record(null::%%I.%%I, $1)', t.s, t.tb, t.s, t.tb) using js;
        r := r || jsonb_build_object('anon_opretter', 'lykkedes'); raise exception 'k1_rul_tilbage';
      exception when others then if sqlerrm <> 'k1_rul_tilbage' then r := r || jsonb_build_object('anon_opretter', sqlstate || ':' || left(sqlerrm, 60)); end if; end; execute 'reset role';
    end if;
    execute format('select count(*) from %%I.%%I', t.s, t.tb) into efter; r := r || jsonb_build_object('efter', efter);
    ud := ud || jsonb_build_object(navn, r);
  end loop;
  raise exception '%(M)s%%', jsonb_build_object('admin_fundet', adm is not null, 'tabeller', ud)::text;
end $k1$;
"""

def blok(aaben=None):
    """aaben = tabelnavn: modprøven — åbner tabellen med using (true) INDE i den tilbagerullede kørsel. Tjekket skal så melde FEJLET med navnet."""
    if aaben and not re.fullmatch(r"[a-z_0-9]+", aaben): raise ValueError("ugyldigt tabelnavn")
    ab = f"create policy k1_modproeve on public.{aaben} for all to authenticated using (true) with check (true);" if aaben else ""
    return DO % {"AABEN": ab, "A": A_MAIL, "B": B_MAIL, "M": MAERKE, "D": json.dumps({k: v[0] for k, v in KENDTE_DELTE.items()}).replace("'", "''")}

def koer_sql(q):
    """Sender blokken og læser resultatet ud af den fejl, blokken altid slutter med (= alt rullet tilbage)."""
    import urllib.request, urllib.error
    from sikkerhedschefen.tjek_dbregler import REF
    t = open(os.path.expanduser("~/.supabase/access-token")).read().strip()
    req = urllib.request.Request(f"https://api.supabase.com/v1/projects/{REF}/database/query", data=json.dumps({"query": q}).encode(),
                                 headers={"Authorization": "Bearer " + t, "Content-Type": "application/json"}, method="POST")
    try:
        with urllib.request.urlopen(req, timeout=120) as r: return r.read().decode("utf-8", "replace")
    except urllib.error.HTTPError as e: return e.read().decode("utf-8", "replace")

def udtraek(svar):
    try: tekst = json.loads(svar).get("message", svar)
    except Exception: tekst = svar
    i = tekst.find(MAERKE)
    if i < 0: raise ValueError("intet resultat i svaret: " + tekst[:200])
    d, _ = json.JSONDecoder().raw_decode(tekst[i + len(MAERKE):])
    return d

def tal(v): return v if isinstance(v, int) else 0

def vurder(d):
    navn = "Kundernes data er adskilt i den rigtige base (anonym · A · B · admin, rullet tilbage)"
    if d.get("fejl"): return [Resultat(17, navn, IKKE_TESTET, d["fejl"])]
    tb = d.get("tabeller") or {}
    fund, ubeviste, rester, beviste = [], [], [], 0
    for t, r in sorted(tb.items()):
        kort = t.split(".", 1)[1] if t.startswith("public.") else t
        if tal(r.get("efter")) != tal(r.get("tot")): rester.append(f"{t} ({r.get('tot')}→{r.get('efter')})")
        if kort in KATALOG: continue
        if tal(r.get("anon")) > 0: fund.append(f"{t}: anonym ser {r['anon']} rækker")
        if str(r.get("anon_opretter", "")) == "lykkedes": fund.append(f"{t}: anonym kan oprette")
        if tal(r.get("faelles")) > 0: fund.append(f"{t}: A og B ser de samme {r['faelles']} rækker")
        bevist = False
        for st, hvem in (("BA", "B hos A"), ("AB", "A hos B"), ("XA", "A i rækker, A ikke kan se,"), ("XB", "B i rækker, B ikke kan se,")):
            if tal(r.get(st + "_egne")) == 0 and tal(r.get(st + "_fremmede")) == 0: continue
            bevist = True
            if tal(r.get(st + "_retter")) > 0: fund.append(f"{t}: {hvem} kan rette {r[st + '_retter']}")
            if tal(r.get(st + "_sletter")) > 0: fund.append(f"{t}: {hvem} kan slette {r[st + '_sletter']}")
            op = str(r.get(st + "_opretter", ""))
            if (op == "lykkedes" or op.startswith("23505")) and kort not in KENDTE_OPRET: fund.append(f"{t}: {hvem} kan oprette en kopi af en andens række ({op[:40]})")
        if bevist: beviste += 1
        elif tal(r.get("tot")) > 0: ubeviste.append(t)
    ud = []
    if rester: ud.append(Resultat(17, "0 testdata tilbage efter kørslen (rækker talt før og efter)", FEJLET, ", ".join(rester)))
    else: ud.append(Resultat(17, "0 testdata tilbage efter kørslen (rækker talt før og efter)", BESTAAET, f"{len(tb)} tabeller talt"))
    if not d.get("admin_fundet"): ud.append(Resultat(17, "Kontrollinje: administrator findes", IKKE_TESTET, "ingen bruger med rolle admin"))
    if beviste == 0: ud.append(Resultat(17, navn, IKKE_TESTET, "måleren nåede ikke frem: testkunderne har ingen egne rækker i nogen tabel")); return ud
    ud.append(Resultat(17, navn, FEJLET if fund else BESTAAET, " · ".join(fund)[:900] if fund else f"bevist i {beviste} tabeller (begge retninger: læse, rette, slette, oprette)"))
    if ubeviste: ud.append(Resultat(17, "Tabeller, hvor testkunderne ingen egne rækker har (ikke bevist)", IKKE_TESTET, f"{len(ubeviste)}: " + ", ".join(ubeviste)[:600]))
    return ud

TAEL = """select coalesce(jsonb_object_agg(s || '.' || t, (xpath('/row/c/text()', query_to_xml(format('select count(*) c from %I.%I', s, t), false, true, '')))[1]::text::bigint), '{}'::jsonb) as n
from (select schemaname s, tablename t from pg_tables where schemaname = 'public' union all select 'storage', 'objects') x"""

def taelling(sql=None):
    from sikkerhedschefen.tjek_dbregler import sql as _sql
    return ((sql or _sql)(TAEL) or [{}])[0].get("n") or {}

def koer(koer_sql=koer_sql, taelling=taelling):
    try:
        if not os.path.exists(os.path.expanduser("~/.supabase/access-token")) and koer_sql is globals()["koer_sql"]:
            return [Resultat(17, "Kundernes data er adskilt i den rigtige base", IKKE_TESTET, "intet Supabase-login på maskinen")]
        foer = taelling(); d = udtraek(koer_sql(blok())); efter = taelling()
        ud = vurder(d)
        rest = [f"{k} ({foer.get(k)}→{efter.get(k)})" for k in sorted(set(foer) | set(efter)) if foer.get(k) != efter.get(k)]
        # §5: 0 testdata tilbage, MÅLT med en optælling før og efter, uafhængig af blokken. En kunde, der arbejder i appen samtidig, kan give en forskel; den står med navn.
        ud.insert(1, Resultat(17, "Optælling før og efter kørslen er ens (talt udefra)", IKKE_TESTET if rest else BESTAAET, ("ændret undervejs (måske en kunde i appen): " + ", ".join(rest))[:400] if rest else f"{len(foer)} tabeller"))
        return ud
    except Exception as e:
        return [Resultat(17, "Kundernes data er adskilt i den rigtige base", IKKE_TESTET, f"kunne ikke måles: {e}"[:300])]

if __name__ == "__main__":
    if "--raa" in sys.argv: print(koer_sql(blok())[:4000]); sys.exit()
    if "--modproeve" in sys.argv:   # kun i hånden: åbner én tabel inde i kørslen, der rulles tilbage
        t = sys.argv[sys.argv.index("--modproeve") + 1]
        for r in vurder(udtraek(koer_sql(blok(t)))): print(f"{r.tilstand:<11} · {r.loefte:>2} · {r.navn}" + (f" · {r.detalje}" if r.detalje else ""))
        sys.exit()
    for r in koer(): print(f"{r.tilstand:<11} · {r.loefte:>2} · {r.navn}" + (f" · {r.detalje}" if r.detalje else ""))
