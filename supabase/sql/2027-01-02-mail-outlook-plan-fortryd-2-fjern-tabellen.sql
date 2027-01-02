-- FORTRYD PLANOUT · DEL 2 AF 2: FJERN TABELLEN (2027-01-02-mail-outlook-plan.sql). Kun EFTER del 1 (uret er stoppet).
-- Stopper selv, uden at fjerne noget, hvis uret stadig findes, eller hvis en plan står i venter eller sender (Sikkerhedschefen 2/1): annullér dem først i Backstage.
-- Én transaktion: enten er alt fjernet, eller intet.
begin;
-- Låst FØR optællingen (Sikkerhedschefen 2/1): ingen kan oprette, flytte eller starte en plan mellem tjekket og sletningen. Uret er stoppet i del 1.
lock table public.mail_outlook_plan in access exclusive mode;
do $$
declare n int;
begin
  if exists (select 1 from cron.job where jobname = 'mail-outlook-plan') then
    raise exception 'PLANOUT FORTRYD 2: uret mail-outlook-plan findes stadig — kør del 1 først. Intet er fjernet.';
  end if;
  select count(*) into n from public.mail_outlook_plan where status in ('venter', 'sender');
  if n > 0 then
    raise exception 'PLANOUT FORTRYD 2: % plan(er) står i venter eller sender — annullér dem først. Intet er fjernet.', n;
  end if;
end $$;
drop trigger if exists mail_outlook_plan_vagt on public.mail_outlook_plan;
drop function if exists public.mail_outlook_plan_vagt();
drop table if exists public.mail_outlook_plan;
commit;
-- Det unikke indeks mail_spor_mail_id_email_key var der før PLANOUT og røres IKKE. Sendte mails (mail_outlook, mail_spor) bliver stående.
-- Kontrol (læser kun): alle tre skal være 0
select (select count(*) from cron.job where jobname = 'mail-outlook-plan') as ur_job,
       (select count(*) from pg_class where relname = 'mail_outlook_plan' and relnamespace = 'public'::regnamespace) as tabel,
       (select count(*) from pg_proc where proname = 'mail_outlook_plan_vagt') as vagt;
