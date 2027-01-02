-- FORTRYD PLANOUT · DEL 1 AF 2: STOP URET (2027-01-02-mail-outlook-plan.sql). Lægges kun op af Chef, hvis planvejen skal tages af.
-- Delt i to filer (Sikkerhedschefen 2/1): denne stopper kun uret — planerne, tabellen og vagten bliver stående, så intet går tabt, og intet sendes mere.
-- Del 2 (2027-01-02-mail-outlook-plan-fortryd-2-fjern-tabellen.sql) fjerner tabellen og stopper selv, hvis en plan står i venter eller sender.
-- 1) Stop uret FØRST, så ingen kørsel starter imens.
select cron.unschedule('mail-outlook-plan') where exists (select 1 from cron.job where jobname = 'mail-outlook-plan');
-- 2) mail-outlook deployes tilbage til v9 (index.ts sha256 03d5d7a093a25d987ed068e0ed0cae17351a824d08dfbc71d322d3e3ce36763a = tools/mailtekster/fast/mail-outlook-v9.ts.txt).
--    Sendte planmails ligger i mail_outlook og mail_spor som alle andre og bliver stående (Sendte mails viser dem stadig).
-- Kontrol (læser kun): ur_job skal være 0; planer_i_gang viser, hvor mange der venter eller sender (annullér dem, før del 2 køres)
select (select count(*) from cron.job where jobname = 'mail-outlook-plan') as ur_job,
       (select count(*) from public.mail_outlook_plan where status in ('venter', 'sender')) as planer_i_gang;
