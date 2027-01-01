-- KUN LÆSNING (PLANOUT): tæller dubletter i mail_spor på (mail_id, email) — som indekset mail_spor_mail_id_email_key ser dem, og uden hensyn til store/små bogstaver.
-- Chef kørte den 1/1: 133 rækker, 133 unikke, 0 dubletter. Skriver intet.
select count(*)                                                   as raekker,
       count(distinct (mail_id, email))                           as unikke,
       count(*) - count(distinct (mail_id, email))                as dubletter,
       count(*) - count(distinct (mail_id, lower(trim(email))))   as dubletter_uden_store_smaa,
       count(*) filter (where email <> lower(trim(email)))        as med_store_bogstaver,
       (select count(*) from pg_indexes where schemaname = 'public' and tablename = 'mail_spor' and indexname = 'mail_spor_mail_id_email_key') as unikt_indeks
from public.mail_spor;
