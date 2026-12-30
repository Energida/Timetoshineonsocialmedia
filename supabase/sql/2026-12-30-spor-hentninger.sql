-- MAIL-SPOR v3 · TRIN 1 · hentninger (Chef 30/12, Idas »kan vi gøre noget så åbningerne bliver mere præcise?«). KØRES FØR mail-spor v3, efter Idas klik.
-- Hver hentning af pixlen gemmes som {at, art}; højst 20 pr. række; en ny kun ≥ 5 sek. efter den sidste; kun rækker med spores. Ingen IP, ingen browser.
alter table public.mail_spor add column if not exists hentninger jsonb not null default '[]'::jsonb;

-- ÉN sætning = atomar: rækkelåsen sætter to samtidige kald efter hinanden, og WHERE tjekkes igen på den nyeste version (READ COMMITTED).
create or replace function public.mail_spor_hentning(p_id uuid, p_art text)
returns boolean language sql security invoker set search_path = public as $$
  with u as (
    update public.mail_spor
       set hentninger = hentninger || jsonb_build_array(jsonb_build_object('at', to_char(now() at time zone 'utc', 'YYYY-MM-DD"T"HH24:MI:SS.MS"Z"'), 'art', case when p_art in ('person','filter') then p_art else 'ukendt' end))
     where id = p_id and spores = true
       and jsonb_array_length(hentninger) < 20
       and (jsonb_array_length(hentninger) = 0 or (hentninger -> -1 ->> 'at')::timestamptz <= now() - interval '5 seconds')
    returning 1)
  select exists (select 1 from u);
$$;
revoke all on function public.mail_spor_hentning(uuid, text) from public, anon, authenticated;
grant execute on function public.mail_spor_hentning(uuid, text) to service_role;

-- Kontrol efter kørsel (read-only): kolonnen findes, og kun service_role må kalde funktionen
-- select has_function_privilege('anon','public.mail_spor_hentning(uuid,text)','execute') anon, has_function_privilege('authenticated','public.mail_spor_hentning(uuid,text)','execute') auth;  -- begge false
-- Fortryd (efter at v2 er lagt op igen): drop function public.mail_spor_hentning(uuid, text); alter table public.mail_spor drop column hentninger;
