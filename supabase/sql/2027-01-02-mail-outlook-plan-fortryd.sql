-- FORTRYD PLANOUT (2027-01-02-mail-outlook-plan.sql). Lægges kun op af Chef, hvis planvejen skal tages af.
-- 1) Stop uret FØRST, så ingen kørsel starter imens.
select cron.unschedule('mail-outlook-plan') where exists (select 1 from cron.job where jobname = 'mail-outlook-plan');
-- 2) mail-outlook deployes tilbage til v9 (index.ts sha256 03d5d7a093a25d987ed068e0ed0cae17351a824d08dfbc71d322d3e3ce36763a = tools/mailtekster/fast/mail-outlook-v9.ts.txt).
--    Sendte planmails ligger i mail_outlook og mail_spor som alle andre og bliver stående (Sendte mails viser dem stadig).
-- 3) Kun hvis tabellen også skal væk (planer, der venter, sendes så aldrig — se listen først):
--    select id, emne, send_kl, status from public.mail_outlook_plan where status in ('venter', 'sender') order by send_kl;
drop trigger if exists mail_outlook_plan_vagt on public.mail_outlook_plan;
drop function if exists public.mail_outlook_plan_vagt();
drop table if exists public.mail_outlook_plan;
-- Det unikke indeks mail_spor_mail_id_email_key var der før PLANOUT og røres IKKE.
-- Kontrol (læser kun): alle tre skal være 0
select (select count(*) from cron.job where jobname = 'mail-outlook-plan') as ur_job,
       (select count(*) from pg_class where relname = 'mail_outlook_plan' and relnamespace = 'public'::regnamespace) as tabel,
       (select count(*) from pg_proc where proname = 'mail_outlook_plan_vagt') as vagt;
