#!/bin/bash
# DESIGNLAASENS MAALING: bygger selen uden for repoet, serverer den paa en LEDIG port, aabner kundeappen
# paa 390 i headless Chromium og koerer probe-popups.js. Slutter med 0 ved "SELE LAAS OK", ellers 1.
#   bash tools/designlaas/koer.sh          (finder selv chromium; ellers saet CHROME=<sti>)
#
# PORTEN SKAL VAERE LEDIG, OG BYGGET SKAL VERIFICERES (14/9). Foer brugte scriptet 4600 blindt. Var porten
# optaget af en aeldre server, loed maalingen paa en GAMMEL kopi af appen — den kunne baade bestaa og fejle
# uden grund. Nu vaelges en ledig port, og vi tjekker, at det, serveren leverer, ER det, vi lige byggede.
set -u
# PAA GITHUB PROEVES MAALINGEN TO GANGE (Ida 15/11: »jeg får fail hele tiden?« → »ja eller fortælle dig hvor den afviger!«): GitHubs maskine er
# langsommere end vores, og fem gange i dag var porten groen lokalt men roed paa GitHub. Nu proeves der én gang til efter 20 sek.; fejler den igen,
# staar HVER afvigelse som en fejllinje oeverst paa koerslen og i dens resume. Lokalt koerer den som foer: én gang.
if [ "${GITHUB_ACTIONS:-}" = "true" ] && [ -z "${KOER_INDRE:-}" ]; then
  export KOER_INDRE=1
  # TIDSMAALING (Idas klik 9/12 »Ja, begge dele«): tidsmaal.py staar i stedet for tee — samme log, samme udfald, plus en note om, hvilke proever der tog tiden.
  L1=$(mktemp); bash "$0" "$@" 2>&1 | python3 "$(dirname "$0")/tidsmaal.py" "$L1" "foerste forsoeg"; R=${PIPESTATUS[0]}
  [ "$R" = 0 ] && exit 0
  echo "Foerste forsoeg fejlede - proever igen om 20 sekunder"; sleep 20
  L2=$(mktemp); bash "$0" "$@" 2>&1 | python3 "$(dirname "$0")/tidsmaal.py" "$L2" "andet forsoeg"; R=${PIPESTATUS[0]}
  if [ "$R" = 0 ]; then echo "::notice title=Groen i andet forsoeg::Foerste forsoeg fandt: $(grep -a FEJL "$L1" | head -3 | tr '\n' ' ')"; exit 0; fi
  grep -a "FEJL\|IKKE OK\|SELE UX [a-zæøå]\|SELE UX \[" "$L2" | grep -v "fund staar ovenfor\|maalingen sagde ikke OK\|i alt:" | head -20 | while IFS= read -r l; do echo "::error title=Her afviger siden fra designlåsen::$l"; done
  [ -n "${GITHUB_STEP_SUMMARY:-}" ] && { echo "## Her afviger siden fra designlåsen"; grep -a "FEJL" "$L2" | head -20 | sed 's/^/- /'; } >> "$GITHUB_STEP_SUMMARY"
  exit 1
fi
ROD="$(cd "$(dirname "$0")/../.." && pwd)"
[ -x "$HOME/Energida-byg-logs/vaerktoej/ryd-chrome-mapper.sh" ] && bash "$HOME/Energida-byg-logs/vaerktoej/ryd-chrome-mapper.sh"   # Chrome-mapperne ryddes, ellers fyldte de disken (Ida 9/12)
# PORTENS RESULTAT (R10, sikkerhedsplanen del 1, Idas klik 9/12): porten skriver til sidst udgave, aftryk af index.html, commit, tid og grøn/rød i
# ~/Energida-byg-logs/port-resultater/, så morgentjekkets løfte 9 læser det i stedet for at starte en port nummer to. Kun på Macen (på GitHub er grenen produktion beviset).
# ÉN EXIT-TRAP (Le Chef 14/12): »trap ryd EXIT« laengere nede erstattede denne trap — bash har kun een EXIT-trap — saa resultatet blev aldrig skrevet, naar porten
# naaede forbi oprydningen (altsaa altid ved en rigtig maaling). Nu kalder den ene trap baade ryd (naar den findes) og skriveren, ved groen OG roed port. Spaerre: PORTSLUT.
PORT_SKRIV=""; [ -z "${GITHUB_ACTIONS:-}" ] && PORT_SKRIV=1
portSlut() { local r=$?; if [ "$(type -t ryd)" = "function" ]; then ryd; fi; if [ -n "$PORT_SKRIV" ]; then python3 "$ROD/tools/sikkerhedschefen/port_resultat.py" skriv "$ROD" "${PORT_RESULTAT_MAPPE:-$HOME/Energida-byg-logs/port-resultater}" "$r" >/dev/null 2>&1 || true; fi; exit $r; }
trap portSlut EXIT
MAAL="${SELE_MAPPE:-$(mktemp -d)}"
python3 "$ROD/tools/designlaas/byg-sele.py" "$MAAL" || exit 1
# MÅLE-CHROME (Ida 15/12 »Ja, hent den«: målingerne kørte fra Idas egen Chrome i Programmer, og så kunne hun ikke åbne sin Chrome): maale-chrome-vagt.py fejler, hvis et måleværktøj
# kan starte Idas Chrome.app (repoets tools og .github, og på Idas Mac husets vaerktoej). Modproevet: faldt paa 6818f62e (7 fund), bestaar.
UDMC=$(python3 "$ROD/tools/designlaas/maale-chrome-vagt.py" "$ROD"); echo "$UDMC"; echo "$UDMC" | grep -q "SELE MAALECHROME OK" || { echo "SELE LAAS FEJL: et måleværktøj kan starte Idas egen Chrome.app"; exit 1; }
# SET-U I KILDEN (Le Chef 15/12: udgave A, 3731, blev rød hos GitHub — »CHROME_EKTE: unbound variable« i koer.sh:69; måle-Chrome-serien var kun prøvet på Mac, hvor variablen tilfældigvis var sat):
# set-u-kilde.py læser hvert værktøjs-sh med set -u og kører koer.sh' start med bash -u i et tomt miljø som GitHubs. En variabel brugt uden ${X:-}, før den er sat, stopper porten. Ingen Chrome.
UDSU=$(python3 "$ROD/tools/designlaas/set-u-kilde.py" "$ROD"); echo "$UDSU"; echo "$UDSU" | grep -q "SELE SETU OK" || { echo "SELE LAAS FEJL: en variabel bruges under set -u, før den er sat (GitHub har den ikke)"; exit 1; }
# PROXYEN PÅ EGET DOMÆNE (Ida 19/12 via Le Chef: »kunden må på ingen måde kunne se det ikke er en outlook mail«): repoets første Cloudflare Pages Function, functions/l/[[sti]].js.
# proxy-l-kilde.mjs kører den med opdigtede svar: kun /l/k og /l/o når mail-spor, aldrig Supabases fejltekst til modtageren, kun /l/* kører kode. Ingen Chrome, intet net.
UDPX=$(node "$ROD/tools/designlaas/proxy-l-kilde.mjs" "$ROD" 2>&1); echo "$UDPX"; echo "$UDPX" | grep -q "SELE PROXYL OK" || { echo "SELE LAAS FEJL: proxyen /l/ på b2b sender mere videre end klik og åbninger"; exit 1; }
# SIGNUPLUKKET (Le Chef 28/12): en YOU GOT THIS-kode uden koeb (ingen virksomhed_id, fx IDALIVETEST2026 i kilden) kan ikke bruges af en fremmed til at oprette et login.
# Modproevet: faldt paa 4032 (4 fund), bestaar med rettelsen (12 tjek). Ingen Chrome, intet net, ingen logins.
UDSL=$(node "$ROD/tools/designlaas/signuplukket-kilde.mjs" "$ROD" 2>&1); echo "$UDSL"; echo "$UDSL" | grep -q "SELE SIGNUPLUKKET OK" || { echo "SELE LAAS FEJL: signup-med-kode lader en fremmed oprette sig på en YOU GOT THIS-kode uden køb"; exit 1; }
# RINGKOBING (Chef 28/12 paa Idas ord om en ny neutral rabatkode »Ringkøbing med O«): stripe-koeb maerker RINGKOBING som RINGKOBING2026, tabellen ellers uaendret.
# Modproevet: faldt paa 4036 (3 fund), bestaar med rettelsen (9 tjek); selvkontrol med en aendret gammel kode faldt. Ingen Chrome, intet net, intet koeb.
UDRK=$(node "$ROD/tools/designlaas/ringkobing-kilde.mjs" "$ROD" 2>&1); echo "$UDRK"; echo "$UDRK" | grep -q "SELE RINGKOBING OK" || { echo "SELE LAAS FEJL: stripe-koeb maerker ikke RINGKOBING som Ringkøbing Handelsforening, eller en anden kode er aendret"; exit 1; }
# SDFORLOEB (Mails-traaden 28/12): forloeb-mail sender de fire faglige mails i Idas skabelon med hendes LAASTE tekster (26/12), byte for byte; som_taendt kun i proev.
# Modproevet: faldt paa SDMAIL foer koblingen (7 fund), bestaar efter (15 tjek); selvkontrol med et rettet ord i mail 3 faldt. Ingen Chrome, intet net.
# SDNAVN (28/12): tjek 6 koerer afsenderens egne linjer; faldt paa v5 (mail 4 tabte navnSort, YOU GOT THIS i roedt), bestaar med rettelsen (20 tjek).
UDSF=$(node "$ROD/tools/designlaas/sdforloeb-kilde.mjs" "$ROD" 2>&1); echo "$UDSF"; echo "$UDSF" | grep -q "SELE SDFORLOEB OK" || { echo "SELE LAAS FEJL: forloeb-mail sender ikke Idas laaste mails, eller som_taendt virker uden for proev"; exit 1; }
# TRAVLT5 (Chef 28/12 paa Idas ord »saa lad os gaa med 5. Dage.«): forloeb-mail vaelger »Jeg ved godt, du har travlt.« efter 5 dage vaek, en gang, aldrig til faerdige, afmeldte, dem der har faaet den eller venter paa et laast modul; en mail pr. pause.
# Modproevet: faldt paa v7 uden regel (5 fund), bestaar efter (22 tjek). Ingen Chrome, intet net, intet sendes.
UDT5=$(node "$ROD/tools/designlaas/travlt5-kilde.mjs" "$ROD" 2>&1); echo "$UDT5"; echo "$UDT5" | grep -q "SELE TRAVLT5 OK" || { echo "SELE LAAS FEJL: travlt-mailens regel (5 dage, en gang, en pr. pause) holder ikke"; exit 1; }
# TRAVLTUNDTAG (Chef 1/1: nogle kunder skal ikke have travlt): mail_tekster.travlt.undtag springes over med »undtaget«, kun for travlt og kun i den nuvaerende pause; appens puls (app_puls.t) taeller KUN for travlt; som_taendt_fra kun bag proev; ingen raekker i mail_log.
# Modproevet: faldt paa v7 (14 fund) og ved fire skader (undtag alle pauser 2, puls for alle mails 2, som_taendt_fra uden proev 1, undtag stopper andre mails 1); bestaar efter (28 tjek). Ingen Chrome, intet net.
UDTU=$(node "$ROD/tools/designlaas/travltundtag-kilde.mjs" "$ROD" 2>&1); echo "$UDTU"; echo "$UDTU" | grep -q "SELE TRAVLTUNDTAG OK" || { echo "SELE LAAS FEJL: travlt-undtagelserne eller appens puls holder ikke"; exit 1; }
# FORNAVN (Chef 1/1: »Hej KIM«): forloeb-mails hilsen skriver KIM som Kim, ANNE-METTE som Anne-Mette og kim som Kim; blandede og korte navne og kundens navn i basen roeres ikke.
# Modproevet: faldt paa f5b9fba8 (6 fund) og med reglen slaaet fra (3 fund); bestaar efter (19 tjek). Ingen Chrome, intet net.
UDFN=$(node "$ROD/tools/designlaas/fornavn-kilde.mjs" "$ROD" 2>&1); echo "$UDFN"; echo "$UDFN" | grep -q "SELE FORNAVN OK" || { echo "SELE LAAS FEJL: forloeb-mails hilsen skriver et navn med store bogstaver eller uden stort begyndelsesbogstav"; exit 1; }
# YGTLINJE (Chef 28/12, REN FEJL set ved 390: velkomstmailens overskrift delte »YOU / GOT THIS«; Idas regel 26/12): mail-send (velkomsten) og appens forhaandsvisning holder forloebsnavnet samlet.
# Modproevet: faldt paa stakken foer rettelsen (4 fund), bestaar efter (6 tjek); selvkontrol med mail-send uden indpakning (2 fund) og med en af appens fire kopier uden (1 fund) faldt. Ingen Chrome, intet net.
UDYL=$(node "$ROD/tools/designlaas/ygtlinje-kilde.mjs" "$ROD" 2>&1); echo "$UDYL"; echo "$UDYL" | grep -q "SELE YGTLINJE OK" || { echo "SELE LAAS FEJL: YOU GOT THIS kan deles over to linjer i en kundemail"; exit 1; }
# UNDERTEKST24 (Idas svar 29/12 via Chef: »Ja, ret til 24 timer«): raekken for paamindelsen om adgangskode i Backstage › Mails hedder »24 timer uden adgangskode« og siger »24 timer efter koebet«, som profil-mail goer (koebTid < 86400000 ms). Id'et »48t« er uaendret.
# Modproevet: faldt paa 4058 (9 fund), bestaar med rettelsen (8 tjek); selvkontrol med det gamle navn i en probe og med v2835-linjen i DESIGNLAAS aendret faldt. Ingen Chrome, intet net.
UDU24=$(node "$ROD/tools/designlaas/undertekst24-kilde.mjs" "$ROD" 2>&1); echo "$UDU24"; echo "$UDU24" | grep -q "SELE UNDERTEKST24 OK" || { echo "SELE LAAS FEJL: raekken for paamindelsen om adgangskode siger ikke 24 timer, som profil-mail goer"; exit 1; }
# MAILLINK (Ida 30/12 via Chef: »… hvis jeg fx gerne vil sende en mail på www.succesfulddetaildrift.dk/intro«): www.… og vores egne domæner bliver målte https-links, mailadresser røres ikke;
# links gemmes FØR afsendelsen; »Kun mig« spores; et svar er aldrig den sendte mail selv (Kun mig: svaret_at 1 sek. efter afsendelsen 30/12). Anfoerselstegn (Chef 30/12) og D1 »aabn« (kun laesning, kun Outlook-link). Modproevet: faldt paa 4063 og 2763f111, bestaar (32 tjek).
UDML=$(node "$ROD/tools/mailtekster/maillink.test.mjs" 2>&1); echo "$UDML"; echo "$UDML" | grep -q "MAILLINK OK" || { echo "SELE LAAS FEJL: links eller svar i Mails via Outlook maales forkert"; exit 1; }
# LEADREGEL (Chef 30/12, MAALT: »Lead« omdoebt til »Ikke kontaktet«, saa mail-outlook/mail-udsend/mail-ur regnede leads for kunder): kun Kunde, Aktiv, Passiv og Afsluttet slipper for ja-kravet;
# alt andet er lead. Nej er altid nej; Gamle kunder som foer. Modproevet: faldt paa 4063/v6 (15 fund), bestaar (63 tjek).
UDLR=$(node "$ROD/tools/mailtekster/leadregel.test.mjs" 2>&1); echo "$UDLR"; echo "$UDLR" | grep -q "LEADREGEL OK" || { echo "SELE LAAS FEJL: en lead uden ja kan faa mails"; exit 1; }
# MAKS40 (Chef 30/12): mail-outlook afviser over 40 rigtige modtagere pr. tryk, FOER noget gemmes eller sendes, indtil portionerne er lagt op (150 sek.-graensen = ca. 65 modtagere)
UDM40=$(node "$ROD/tools/mailtekster/maks40.test.mjs" "$ROD" 2>&1); echo "$UDM40"; echo "$UDM40" | grep -q "MAKS40 OK" || { echo "SELE LAAS FEJL: mail-outlook kan sende til flere, end et kald kan naa"; exit 1; }
UDSIG=$(node "$ROD/tools/mailtekster/signatur.test.mjs" "$ROD" 2>&1); echo "$UDSIG"; echo "$UDSIG" | grep -q "SIGNATUR-KILDE OK" || { echo "SELE LAAS FEJL: signaturen i mail-outlook er ikke Idas egen fra Outlook"; exit 1; }   # SIGNATUR-KILDE (Chef 30/12)
# PLANOUTSERVER (Chef 1/1, buddet planlaeg-ny-mail.md: »Tidspunkt i Ny mail«): mail-outlook { art: "plan" } kun for uret; atomisk; 40 pr. koersel; aldrig samme adresse to gange (smaa bogstaver + mail_spor);
# teksten fryses ved foerste portion; afmeldt/fornavn ved hver portion; doegnloft = pause; 3 forsoeg + intern besked; annulleret undervejs stopper; doed koersel tages op efter 10 min; Proev igen kun til fejl.
# Modproevet: hvert punkt faldt paa v9 (15 af 15) og paa sin egen variant (17 af 17), bestaar (61 tjek). Ingen Chrome, intet net.
UDPLO=$(node "$ROD/tools/mailtekster/planoutserver.test.mjs" "$ROD" 2>&1); echo "$UDPLO"; echo "$UDPLO" | grep -q "PLANOUTSERVER OK" || { echo "SELE LAAS FEJL: planlagte mails kan sendes dobbelt, til forkerte eller uden om uret"; exit 1; }
# SENDNU-ENS (Chef 1/1): »Send nu« er linje for linje som v9 (samme Graph-kald, krop, databasekald og svar i 17 forloeb); faldt med en aendret krop (13 linjer)
UDSNE=$(node "$ROD/tools/mailtekster/sendnuens.test.mjs" "$ROD" 2>&1); echo "$UDSNE"; echo "$UDSNE" | grep -q "SENDNU-ENS OK" || { echo "SELE LAAS FEJL: Send nu i mail-outlook er aendret"; exit 1; }
# POPUP-KILDEN (24/9): en popup bygget uden om arkAabn stopper deployen, ogsaa naar ingen probe aabner den
UD0=$(python3 "$ROD/tools/designlaas/popup-kilde.py"); echo "$UD0"
# SORT KANT I KILDEN (8/12, Ida: »hvordan i HELVEDE er det muligt jeg kan finde en sort ramme i mit system?«): sort er kun til tekst (DESIGNLÅS 20/11).
# probe-farver ser kun kundeappen i hvile; denne læser hele stilarket — også valgt, fokus og Backstage — og stopper porten ved hver sort kant, flade eller omrids.
UDSK=$(python3 "$ROD/tools/designlaas/sort-kant-kilde.py" "$ROD/index.html"); echo "$UDSK"; echo "$UDSK" | grep -q "SELE SORT-KANT OK" || { echo "SELE LAAS FEJL: sort kant i stilarket"; exit 1; }
# PERSONDATA (REN FEJL 28/12, Ny kunde-gennemgangen via Le Chef, prioritet 1): index.html hentes uden login, saa ingen rigtig persons mailadresse maa staa i den. Kun husets egne (energida.dk) og godkendte eksempler. Ingen Chrome. Faldt paa live 4021 (4 adresser i et SQL-kort), bestaar med rettelsen.
UDPD=$(python3 "$ROD/tools/designlaas/persondata-kilde.py" "$ROD/index.html"); echo "$UDPD"; echo "$UDPD" | grep -q "SELE PERSONDATA OK" || { echo "SELE LAAS FEJL: en mailadresse i den offentlige index.html"; exit 1; }
# PREVIEWLØFTET (Ida 14/12: »›sådan ser kunden den‹ er jo ikke korrekt? … Men du skal ikke skrive i mit system; Sådan ser kunden det hvis jeg ikke kan stole på det!«):
# ingen etiket i appen må love, at en forhåndsvisning er det, kunden ser, medmindre porten også kører en 1:1-prøve mod kundens egen side (»SELE PREVIEWKUNDE OK«). Ingen Chrome.
UDPL=$(python3 "$ROD/tools/designlaas/preview-loefte.py" "$ROD"); echo "$UDPL"; echo "$UDPL" | grep -q "SELE PREVIEWLOEFTE OK" || { echo "SELE LAAS FEJL: en forhåndsvisning lover at være kundens uden 1:1-prøve"; exit 1; }
# SIKKERHEDSCHEFENS MODPRØVER (R11, sikkerhedsplanen del 1, Idas klik 9/12 »Ja, byg del 1«): test_lag1.py køres i hver port — under ét sekund, intet net, ingen Chrome.
# Før blev de kørt ingen steder, så en rettelse i sikkerhedstjekket kunne forsvinde igen uden at nogen så det.
UDML=$(cd "$ROD/tools" && python3 -m unittest sikkerhedschefen.test_lag1 2>&1); RML=$?
if [ "$RML" = "0" ]; then echo "SELE MODPROEVER OK: $(echo "$UDML" | grep -a '^Ran ' | head -1)"; else echo "$UDML" | grep -a '^FAIL\|^ERROR\|Error:' | head -10; echo "SELE LAAS FEJL: sikkerhedschefens modproever (tools/sikkerhedschefen/test_lag1.py) er roede"; exit 1; fi
# INDBAKKE-JA (8/12): »Ja«/»Nej« i Indbakkens ark rammer det opslag, arket viser, også når listen er hentet igen
UDIJ=$(node "$ROD/tools/designlaas/indbakke-ja.js" "$ROD/index.html"); echo "$UDIJ"
# APPBRUG-DAG (8/12, spærre for »Inde nu« uden »Sidst aktiv«): dagen noteres også, når appen har stået åben siden en tidligere dag
UDAB=$(node "$ROD/tools/designlaas/appbrug-dag.js" "$ROD/index.html"); echo "$UDAB"
echo "$UDAB" | grep -q "SELE APPBRUGDAG OK" || HERO_OK=0
VER=$(grep -o 'const APP_VERSION = "[0-9]*"' "$ROD/index.html" | head -1 | grep -o '[0-9]*')
[ -z "$VER" ] && { echo "SELE LAAS FEJL: kunne ikke laese APP_VERSION"; exit 1; }
C="${CHROME:-}"
# CHROMERING (Le Chef 15/12: byggetrådens port i byg-276 og Studios port kl. 08.33 hang for evigt): stod CHROME til en indpakning (husets vaerktoej/chrome-ren.sh eller lag2/chrome-ren.sh),
# satte porten CHROME_EKTE til indpakningen selv og lagde sin egen udenom — den indre kaldte sig selv i ring. En indpakning kendes på mærket CHROME_EKTE i filens start;
# porten bruger da den rigtige Chrome bag den (CHROME_EKTE, hvis den er rigtig, ellers måle-Chromen). ALDRIG Idas Chrome.app som reserve (Le Chef 15/12): findes måle-Chromen ikke, falder porten med en fejl.
er_indpakning() { [ -f "$1" ] && head -c 4096 "$1" 2>/dev/null | grep -aq 'CHROME_EKTE'; }
if [ -n "$C" ] && er_indpakning "$C"; then
  C="${CHROME_EKTE:-}"; { [ -n "$C" ] && [ -x "$C" ] && ! er_indpakning "$C"; } || C=""
  [ -z "$C" ] && C=$(ls -d "$HOME"/Energida-byg-logs/maale-chrome/maale-chrome.sh 2>/dev/null)
fi
# MAALE-CHROME (Ida 15/12 »Ja, hent den«; Le Chef: målingerne låste Idas egen Chrome — macOS troede, Chrome kørte, og hendes klik på ikonet gjorde intet):
# på Mac måles der KUN med Chrome for Testing i ~/Energida-byg-logs/maale-chrome. Peger CHROME/CHROME_EKTE på Idas Chrome.app, stoppes porten med en fejl. MAALE_CHROME_VAGT
case "$C${CHROME_EKTE:-}" in *"/Applications/Google Chrome.app"*) echo "SELE LAAS FEJL: måleværktøjet peger på Idas egen Chrome.app — brug Chrome for Testing i ~/Energida-byg-logs/maale-chrome"; exit 1;; esac   # MAALE_CHROME_VAGT
if [ -z "$C" ] && [ "$(uname)" = Darwin ]; then C=$(ls -d "$HOME"/Energida-byg-logs/maale-chrome/maale-chrome.sh 2>/dev/null); [ -z "$C" ] && { echo "SELE LAAS FEJL: Chrome for Testing mangler i ~/Energida-byg-logs/maale-chrome (Idas egen Chrome bruges aldrig)"; exit 1; }; fi
# DEN FULDE CHROMIUM FOERST (15/9): porten paa GitHub faldt efter 4 sek. siden 13/9 — playwright 1.47 lægger BAADE
# chromium-1134 og chromium_headless_shell-1134, og scriptet tog headless_shell foerst. Den kender ikke --headless=new
# paa samme maade, og saa kom der ingen CONSOLE-linjer, og maalingen sagde »ikke OK« uden at have maalt. Nu tages den
# fulde chromium foerst (maalt paa Mac 15/9: SELE LAAS OK), headless_shell kun som sidste udvej — og MED --headless.
if [ -z "$C" ]; then for k in "$(ls -d "$HOME"/.cache/ms-playwright/chromium-*/chrome-linux/chrome 2>/dev/null | head -1)" "$(ls -d /opt/pw-browsers/chromium-*/chrome-linux/chrome 2>/dev/null | head -1)" "$(ls -d "$HOME"/Library/Caches/ms-playwright/chromium-*/chrome-mac/Chromium.app/Contents/MacOS/Chromium 2>/dev/null | head -1)" "$(command -v chromium)" "$(command -v chromium-browser)" "$(command -v google-chrome)" "$(ls -d "$HOME"/.cache/ms-playwright/chromium_headless_shell-*/chrome-linux/headless_shell 2>/dev/null | head -1)" "$(ls -d /opt/pw-browsers/chromium_headless_shell-*/chrome-linux/headless_shell 2>/dev/null | head -1)"; do if [ -n "$k" ] && [ -x "$k" ]; then C="$k"; break; fi; done; fi
[ -z "$C" ] && { echo "SELE LAAS FEJL: ingen chromium fundet (saet CHROME=sti)"; exit 1; }
echo "SELE chromium: $C"
HL="--headless=new"; case "$C" in *headless_shell*) HL="--headless";; esac
# REN PROFILMAPPE (Le Chef 14/12, disken paa 96 %: 373 scoped_dir-mapper paa en time, 3,7 GB — rydChrome tog kun dem over 15 min., saa en port fyldte op undervejs):
# hver Chrome-start gaar gennem chrome-ren.sh, som giver den sin egen friske profilmappe og sletter den, naar Chrome slutter (ogsaa ved timeout). MAALT: +0 scoped_dir pr. start.
if [ -x "$ROD/tools/sikkerhedschefen/lag2/chrome-ren.sh" ]; then export CHROME_EKTE="$C"; C="$ROD/tools/sikkerhedschefen/lag2/chrome-ren.sh"; fi
TO=""; command -v timeout >/dev/null 2>&1 && TO="timeout 90"; command -v gtimeout >/dev/null 2>&1 && [ -z "$TO" ] && TO="gtimeout 90"
# HVERT CHROME-TRIN HAR EN TIDSGRÆNSE (CHROMERING): macOS har hverken timeout eller gtimeout, så TO var tom, og et hængende Chrome-trin stod for evigt. tidsgraense gør det samme
# med perl (findes på Mac og hos GitHub): TERM efter N sek., KILL 10 sek. senere, kode 124 som timeout. Indpakningen stopper desuden selv Chrome efter CHROME_LOFT sek.
tidsgraense() { perl -e 'my $s = shift; my $p = fork(); die "fork" unless defined $p; if (!$p) { exec { $ARGV[0] } @ARGV or exit 127 }
  $SIG{ALRM} = sub { kill "TERM", $p; for (1 .. 100) { select(undef, undef, undef, 0.1); exit 124 if waitpid($p, 1) > 0 } kill "KILL", $p; waitpid($p, 0); exit 124 };
  alarm $s; waitpid($p, 0); exit(($? & 127) ? 128 + ($? & 127) : $? >> 8)' "$@"; }
[ -z "$TO" ] && command -v perl >/dev/null 2>&1 && TO="tidsgraense 90"
# GITHUB FAAR 180 SEK (Ida 19/11: »jeg bliver ved med at få fails?!!!«): GitHubs maskine er langsommere; brief-maalingen blev stoppet efter 90 sek. i begge forsoeg (e32e29f, a334aa1) — »ingen maaling fra chromium«, ikke et fund i appen. Lokalt stadig 90.
[ "${GITHUB_ACTIONS:-}" = "true" ] && [ -n "$TO" ] && TO="${TO% *} 180"
PORT=$(python3 -c "import socket;s=socket.socket();s.bind(('127.0.0.1',0));print(s.getsockname()[1]);s.close()")
cd "$MAAL" || exit 1
python3 -m http.server "$PORT" --bind 127.0.0.1 >/dev/null 2>&1 &
SERVER=$!
# RYD OP (15/9): mktemp-mappen blev efterladt ved hver koersel (17 MB pr. gang) og fyldte disken paa en eftermiddag. Kun vores egen mappe slettes.
ryd() { kill "$SERVER" >/dev/null 2>&1; if [ -z "${SELE_MAPPE:-}" ] && [ -f "$MAAL/sele.html" ]; then rm -rf "$MAAL"; fi; rydChrome; }
# RYD TEST-CHROMES MELLEMLAGER (Ida 14/11): hver maaling efterlod en scoped_dir-mappe i Chrome-headless — 23 GB paa en dag, disken
# blev fuld, og porten faldt med »ingen maaling fra browseren«. Kun test-Chromes egne mapper slettes, og kun dem, der er over 15 min.
# gamle: en maaling varer hoejst et par minutter, saa en anden traads port, der koerer samtidig, mister ikke sin mappe.
rydChrome() { for d in "$HOME/Library/Caches/Google/Chrome-headless" "$HOME/Library/Caches/Google/Chrome for Testing-headless" "$HOME/.cache/google-chrome-headless"; do [ -d "$d" ] && find "$d" -maxdepth 1 -type d -name 'scoped_dir*' -mmin +15 -exec rm -rf {} + 2>/dev/null; done; return 0; }
# ryd kaldes af portSlut (den ene EXIT-trap oeverst) — her saettes ingen ny trap, den ville erstatte skriveren af portens resultat
rydChrome
# PROEVEKROGEN TIL PORTSLUT: tjek_portslut.py afslutter porten her med en given kode for at se, at resultatet skrives ved groen og roed
if [ -n "${PORT_PROEVE_SLUT:-}" ]; then exit "$PORT_PROEVE_SLUT"; fi
for i in 1 2 3 4 5 6 7 8 9 10; do curl -s -o /dev/null "http://127.0.0.1:$PORT/sele.html" && break; sleep 0.4; done
LEVERET=$(curl -s "http://127.0.0.1:$PORT/index-sele.html" | grep -c "const APP_VERSION = \"$VER\"")
[ "$LEVERET" = "0" ] && { echo "SELE LAAS FEJL: serveren paa port $PORT leverer ikke v$VER — maalingen ville have vaeret paa en anden kopi"; exit 1; }
K=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1]).read()))" "$ROD/tools/designlaas/probe-popups.js")
RAA=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=390,1200 --virtual-time-budget=20000 --enable-logging=stderr --v=0 --screenshot="$MAAL/laas.png" "http://127.0.0.1:$PORT/sele.html?vis=kunde&fil=index-sele.html&bred=390&kode=$K" 2>&1)
UD=$(echo "$RAA" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE LAAS')
echo "$UD"
# Kom der ingen maaling, skal loggen sige HVORFOR — ikke bare »ikke OK« (15/9).
[ -z "$UD" ] && { echo "SELE LAAS FEJL: ingen maaling fra chromium — de foerste linjer af, hvad den sagde:"; echo "$RAA" | head -20; }
# SIDEMAALINGEN (14/9): samme sele, anden probe — hele sider paa 390 (taeppet, sejlads, 44 px, kryds, emoji, streger i fliser)
K2=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1]).read()))" "$ROD/tools/designlaas/probe-sider.js")
RAA2=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=390,1200 --virtual-time-budget=40000 --enable-logging=stderr --v=0 --screenshot="$MAAL/sider.png" "http://127.0.0.1:$PORT/sele.html?vis=kunde&fil=index-sele.html&bred=390&kode=$K2" 2>&1)
UD2=$(echo "$RAA2" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE SIDER')
echo "$UD2"
[ -z "$UD2" ] && { echo "SELE SIDER FEJL: ingen maaling fra chromium — de foerste linjer:"; echo "$RAA2" | head -20; }
# SKINNE-MAALINGEN (LOVET Ida 20/9 kl. 21.50): samme sideprobe paa 1440 med FRIGJORT menu (body.nav-smal) — intet under skinnen, intet klippet.
K4=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote('window.SELE_SMAL=1;' + open(sys.argv[1]).read()))" "$ROD/tools/designlaas/probe-sider.js")
RAA4=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=1480,1000 --virtual-time-budget=40000 --enable-logging=stderr --v=0 --screenshot="$MAAL/smal.png" "http://127.0.0.1:$PORT/sele.html?vis=kunde&fil=index-sele.html&bred=1440&hoej=940&kode=$K4" 2>&1)
UD4=$(echo "$RAA4" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE SIDER')
echo "$UD4" | sed 's/^SELE SIDER/SELE SMAL/'
[ -z "$UD4" ] && { echo "SELE SMAL FEJL: ingen maaling fra chromium — de foerste linjer:"; echo "$RAA4" | head -20; }
# SIDEMAALINGEN MED KUNDEDATA (Le Chef 16/12: SIDER med kundekoderne HINGES2026 og ACORNS2026 gav 16 fund paa 3743 — personchips og dagfliser paa Hjem og i Content,
# filterpillerne paa Arkivet og blyanterne paa Tilpas — men porten saa dem ikke, fordi sidemaalingen kun koerte uden kundedata). Samme probe, samme regler og
# samme vindue som sidemaalingen og skinne-maalingen ovenfor, nu ogsaa med begge kundekoder paa 390 og HINGES2026 paa 1440. Faldt paa 3743 (16 fund), bestaar paa rettelsen.
KSK=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1]).read()))" "$ROD/tools/designlaas/probe-sider.js")
KSK4=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote('window.SELE_SMAL=1;' + open(sys.argv[1]).read()))" "$ROD/tools/designlaas/probe-sider.js")
for SKV in "HINGES2026 390" "ACORNS2026 390" "HINGES2026 1440"; do
  read -r SKK SKB <<< "$SKV"
  if [ "$SKB" = "390" ]; then SKVIN="390,1200"; SKURL="bred=390&kode=$KSK"; else SKVIN="1480,1000"; SKURL="bred=1440&hoej=940&kode=$KSK4"; fi
  RAASK=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$SKVIN --virtual-time-budget=40000 --enable-logging=stderr --v=0 --screenshot="$MAAL/siderkunde-$SKK-$SKB.png" "http://127.0.0.1:$PORT/sele.html?vis=kunde&fil=index-sele.html%3Fselekode%3D$SKK&$SKURL" 2>&1)
  UDSK2=$(echo "$RAASK" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE SIDER' | sed "s/^SELE SIDER/SELE SIDERKUNDE $SKK $SKB/")
  echo "$UDSK2"
  [ -z "$UDSK2" ] && echo "SELE SIDERKUNDE $SKK $SKB FEJL: ingen maaling fra chromium"
  echo "$UDSK2" | grep -q "SELE SIDERKUNDE $SKK $SKB OK" || HERO_OK=0
done
# BUD-LAASEN (LOVET Ida 20/9 kl. 21.50): det klikkede buds loefter som maalinger — paa 390 og 1440, fuld og tom forside.
K5=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1]).read()))" "$ROD/tools/designlaas/probe-bud.js")
RAA5=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=390,1200 --virtual-time-budget=30000 --enable-logging=stderr --v=0 --screenshot="$MAAL/bud390.png" "http://127.0.0.1:$PORT/sele.html?vis=kunde&fil=index-sele.html%3Fselekode%3DHINGES2026&bred=390&hoej=1600&kode=$K5" 2>&1)
UD5=$(echo "$RAA5" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE BUD')
echo "$UD5"
[ -z "$UD5" ] && { echo "SELE BUD FEJL (390): ingen maaling fra chromium"; echo "$RAA5" | grep -a 'CONSOLE' | tail -10 | cut -c1-300; }
RAA6=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=1480,1000 --virtual-time-budget=30000 --enable-logging=stderr --v=0 --screenshot="$MAAL/bud1440.png" "http://127.0.0.1:$PORT/sele.html?vis=kunde&fil=index-sele.html%3Fselekode%3DHINGES2026&bred=1440&hoej=940&kode=$K5" 2>&1)
UD6=$(echo "$RAA6" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE BUD')
echo "$UD6"
[ -z "$UD6" ] && { echo "SELE BUD FEJL (1440): ingen maaling fra chromium"; echo "$RAA6" | grep -a 'CONSOLE' | tail -10 | cut -c1-300; }
# UX-POLITIET (Ida 20/9 kl. 22.28): hele b2b paa 390 og 1440 (fast + frigjort) — Didot uden for heroen, fed Poppins, »skriv«, lange streger, I/jer, koen, native vaelgere, klip, lys graa paa laeselinjer. Nul fund er kravet.
K7=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1]).read()))" "$ROD/tools/designlaas/probe-ux.js")
K8=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote('window.SELE_SMAL=1;' + open(sys.argv[1]).read()))" "$ROD/tools/designlaas/probe-ux.js")
UX_OK=1
for UXK in "390 1200 $K7" "1440 940 $K7" "1440 940 $K8"; do
  set -- $UXK
  RAAX=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),$(($2+60)) --virtual-time-budget=60000 --enable-logging=stderr --v=0 --screenshot="$MAAL/ux-$1.png" "http://127.0.0.1:$PORT/sele.html?vis=kunde&fil=index-sele.html%3Fselekode%3DHINGES2026&bred=$1&hoej=$2&kode=$3" 2>&1)
  UDX=$(echo "$RAAX" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE UX')
  echo "$UDX" | grep -v "SELE UX SUM 0 " | head -30
  echo "$UDX" | grep -q "SELE UX SUM 0 " || UX_OK=0
done
[ "$UX_OK" = "1" ] && echo "SELE UX OK: nul fund paa 390, 1440 og 1440 frigjort" || echo "SELE UX FEJL: fund staar ovenfor"
# DÆKNINGSPORTEN (fase 1, Ida 17/11): hver HÅRD regel i DESIGNLÅS.md skal have en linje i tools/designlaas/regler.json, der siger,
# hvilken måling håndhæver den — eller at den er planlagt. En ny HÅRD regel uden linje stopper porten (python3 tools/designlaas/daekning.py --opret).
UDDK=$(python3 "$ROD/tools/designlaas/daekning.py" 2>&1); echo "$UDDK"
echo "$UDDK" | grep -q "SELE DAEKNING OK" && DAEK_OK=1 || DAEK_OK=0
# RAPPORT, IKKE PORT (fase 1): probe-laas.js (låsens former på hver b2b-side) blev aldrig kørt. Nu kører den på 390 og 1440 og skriver
# »SELE RAPPORT LAAS …«. Fundene gennemgås i fase 2; de stopper ikke porten.
KRL=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1]).read()+'\n'+open(sys.argv[2]).read()))" "$ROD/tools/designlaas/probe-laas.js" "$ROD/tools/designlaas/rapport-laas.js")
for RL in "390 1200" "1440 940"; do
  set -- $RL
  RAARL=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),$(($2+60)) --virtual-time-budget=90000 --enable-logging=stderr --v=0 --screenshot="$MAAL/rapport-laas-$1.png" "http://127.0.0.1:$PORT/sele.html?vis=kunde&fil=index-sele.html%3Fselekode%3DHINGES2026&bred=$1&hoej=$2&kode=$KRL" 2>&1)
  echo "$RAARL" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE RAPPORT' | sed "s/^/[$1] /" | head -18
done
# DE SYNLIGE REGLER (fase 2, Ida 17/11): probe-synlig.js måler på det, man SER — knapper i coveret, versaler i fliser, lyseblå rammer, mørke flader,
# chips (hvid · grå kant · 32), knapper med tekst (56/44), ord (»Indholdssøjle«, »skriv«, stort begyndelsesbogstav) og chips på én linje. RAPPORT: stopper ikke porten endnu.
for SY in "kunde 390 1200" "kunde 1440 940" "dash 390 1200" "dash 1440 940"; do
  set -- $SY
  [ "$1" = "dash" ] && VSY="vis=dash&side=overblik&fil=index-sele.html" || VSY="vis=kunde&fil=index-sele.html%3Fselekode%3DHINGES2026"
  KSYQ=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote('var SYNLIG_FLADE=\''+sys.argv[2]+'\';'+open(sys.argv[1]).read()))" "$ROD/tools/designlaas/probe-synlig.js" "$1")
  RAASY=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($2+40)),$(($3+60)) --virtual-time-budget=120000 --enable-logging=stderr --v=0 --screenshot="$MAAL/synlig-$1-$2.png" "http://127.0.0.1:$PORT/sele.html?${VSY}&bred=$2&hoej=$3&kode=$KSYQ" 2>&1)
  echo "$RAASY" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE SYNLIG' | sed "s/^/[$1 $2] /" | cut -c1-400
done
# ÉT PLUS (HÅRD, Ida 18/11: »jeg vil have den røde! men sku da ikke så skævt« · »Inden noget bygges skal ALT gennem designlåsen OG sikkerhedschefen!!«):
# probe-plus.js finder hvert rundt Tilføj-plus paa 390 og 1440 (kunde + Backstage). Et plus med en anden form end ÉT PLUS i DESIGNLÅS.md STOPPER porten — ikke en rapport.
PLUS_OK=1
for PY in "kunde 390 1200" "kunde 1440 940" "dash 390 1200" "dash 1440 940"; do
  set -- $PY
  [ "$1" = "dash" ] && VPY="vis=dash&side=overblik&fil=index-sele.html" || VPY="vis=kunde&fil=index-sele.html%3Fselekode%3DHINGES2026"
  KPY=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote('var PLUS_FLADE=\''+sys.argv[2]+'\';'+open(sys.argv[1]).read()))" "$ROD/tools/designlaas/probe-plus.js" "$1")
  RAAP=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($2+40)),$(($3+60)) --virtual-time-budget=120000 --enable-logging=stderr --v=0 --screenshot="$MAAL/plus-$1-$2.png" "http://127.0.0.1:$PORT/sele.html?${VPY}&bred=$2&hoej=$3&kode=$KPY" 2>&1)
  UDP=$(echo "$RAAP" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE PLUS')
  echo "$UDP" | sed "s/^/[$1 $2] /" | cut -c1-400
  echo "$UDP" | grep -q "SELE PLUS OK:" || PLUS_OK=0
done
[ "$PLUS_OK" = "1" ] && echo "SELE PLUS OK: alle plusser er ÉT PLUS paa 390 og 1440" || { echo "SELE PLUS FEJL: et plus har en anden form (se ovenfor) — porten stopper"; }
# ÉN STREG (HÅRD, Ida 18/11: »skillestregen skal have en funktion og ofte kun bruges mellem 2 stykker tekst! Aldrig over en tekstboks eller flise uden formål«):
# probe-streg.js finder hver synlig vandret streg paa 390 og 1440 (kunde, briefen med de valgfrie felter aabne, Backstage). Et felt, en flise eller tom luft paa en side STOPPER porten.
STREG_OK=1
for SG in "kunde 390 1200" "kunde 1440 940" "brief 390 1200" "brief 1440 940" "dash 390 1200" "dash 1440 940"; do
  set -- $SG
  case $1 in dash) VSG="vis=dash&side=overblik&fil=index-sele.html";; brief) VSG="vis=kunde&fil=index-sele.html%3Fselekode%3DACORNS2026";; *) VSG="vis=kunde&fil=index-sele.html%3Fselekode%3DHINGES2026";; esac
  KSG=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote('var STREG_FLADE=\''+sys.argv[2]+'\';'+open(sys.argv[1]).read()))" "$ROD/tools/designlaas/probe-streg.js" "$1")
  RAASG=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($2+40)),$(($3+60)) --virtual-time-budget=150000 --enable-logging=stderr --v=0 --screenshot="$MAAL/streg-$1-$2.png" "http://127.0.0.1:$PORT/sele.html?${VSG}&bred=$2&hoej=$3&kode=$KSG" 2>&1)
  UDSG=$(echo "$RAASG" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE STREG')
  echo "$UDSG" | grep -v '^SELE STREG OK ' | sed "s/^/[$1 $2] /" | cut -c1-300
  echo "$UDSG" | grep -q "SELE STREG OK:" || STREG_OK=0
done
[ "$STREG_OK" = "1" ] && echo "SELE STREG OK: alle streger staar mellem tekst paa 390 og 1440" || echo "SELE STREG FEJL: en streg staar ved et felt, en flise eller tom luft (se ovenfor) — porten stopper"
# BACKSTAGE (20/9, Idas ord: »hver eneste side i loop«): probe-backstage.js paa 390 og 1440 — markbaandet som hero, 32 px luft, hvid side, trykfelter, streger, kryds, emoji.
K9=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1]).read()))" "$ROD/tools/designlaas/probe-backstage.js")
K10=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(sys.argv[2] + open(sys.argv[1]).read()))" "$ROD/tools/designlaas/probe-backstage.js" "document.body.classList.add('dash-nav');")
BS_OK=1
for BSK in "390 1200 $K9" "1440 1300 $K10"; do
  set -- $BSK
  RAAB=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),$(($2+40)) --virtual-time-budget=120000 --enable-logging=stderr --v=0 --screenshot="$MAAL/backstage-$1.png" "http://127.0.0.1:$PORT/sele.html?vis=dash&side=overblik&fil=index-sele.html&bred=$1&hoej=$2&kode=$3" 2>&1)
  UDB=$(echo "$RAAB" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE BACKSTAGE')
  echo "$UDB" | sed "s/^/[$1] /"
  echo "$UDB" | grep -q "SELE BACKSTAGE OK" || BS_OK=0
done
# KUN HVID TEKST PAA ROED, OGSAA I BACKSTAGE + INGEN »GODKEND« I INDBAKKEN (Ida 9/12: »sku da ALDRIG sort på rød?!?!?« og »vi har også aftalt at det her godkend halløj ikke skulle sendes i indbakken«): probe-roedtekst.js paa 390 og 1440 — taeller med i Backstage-udfaldet.
KRT=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1]).read()))" "$ROD/tools/designlaas/probe-roedtekst.js")
for RTK in "390 1200" "1440 940"; do
  set -- $RTK
  RAAROED=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),$(($2+60)) --virtual-time-budget=60000 --enable-logging=stderr --v=0 --screenshot="$MAAL/roedtekst-$1.png" "http://127.0.0.1:$PORT/sele.html?vis=dash&side=overblik&fil=index-sele.html&bred=$1&hoej=$2&kode=$KRT" 2>&1)
  UDROED=$(echo "$RAAROED" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE ROEDTEKST')
  [ -z "$UDROED" ] && UDROED="SELE ROEDTEKST FEJL: ingen maaling fra browseren"
  echo "$UDROED" | sed "s/^/[$1] /"
  echo "$UDROED" | grep -q "SELE ROEDTEKST OK" || BS_OK=0
done
# DEN ROEDE FLISES ETIKET STAAR INDE I DET ROEDE (sikkerhedsrapporten 12/12, loefte 36: »bs_overblik: I dag (1.00:1)«): siden v3606 stod den hvide »I dag« over flisen paa den hvide side. probe-idagsynlig.js paa Hjem og Get shit done, 390 og 1440. Faldt paa 3624, bestaar efter.
KIDS=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1]).read()))" "$ROD/tools/designlaas/probe-idagsynlig.js")
for IDSB in "390 1200" "1440 940"; do
  set -- $IDSB
  RAAIDS=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),$(($2+60)) --virtual-time-budget=60000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/sele.html?vis=dash&side=overblik&fil=index-sele.html&bred=$1&hoej=$2&kode=$KIDS" 2>&1)
  UDIDS=$(echo "$RAAIDS" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE IDAGSYNLIG')
  [ -z "$UDIDS" ] && UDIDS="SELE IDAGSYNLIG FEJL: ingen maaling fra browseren"
  echo "$UDIDS" | sed "s/^/[$1] /"
  echo "$UDIDS" | grep -q "SELE IDAGSYNLIG OK" || BS_OK=0
done
# STUDIOENS (Ida 12/12: »mine undersider i Energida Studio, altså i mit bibliotek … ikke så mange gamle knapper … ikke et plus på skillelinjen på coveret … ikke 3 prikker, som ikke har funktioner«): probe-studioens.js paa Bibliotekets
# seks sider og Energida Studios fire, 390 og 1440 — praecis 1 plus pr. side (telefonen: bundmenuens), intet plus eller ⋯ paa coverets kant, ⋯ aabner noget, der virker (rummet: kun Omdøb · Flyt · Slet),
# hvide fliser med den laaste dybe skygge og 1 px #DEDEDE, ingen versaler, og Notion-raekken »Nyt underemne« opretter paa siden. Taender selv STUDIO_ENS_TIL. Faldt paa live (3630), bestaar paa grenen.
KSE=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1]).read()))" "$ROD/tools/designlaas/probe-studioens.js")
for SEB in "390 1200" "1440 940"; do
  set -- $SEB
  RAASE=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),$(($2+60)) --virtual-time-budget=90000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/sele.html?vis=dash&side=overblik&fil=index-sele.html&bred=$1&hoej=$2&kode=$KSE" 2>&1)
  UDSE=$(echo "$RAASE" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE STUDIOENS' | grep -v 'SELE STUDIOENS INFO')
  [ -z "$UDSE" ] && UDSE="SELE STUDIOENS FEJL: ingen maaling fra browseren"
  echo "$UDSE" | sed "s/^/[$1] /"
  echo "$UDSE" | grep -q "SELE STUDIOENS OK" || BS_OK=0
done
# MODULSIDEN SOM IDAS VAERKTOEJ (Ida 9/12: »menu-siden i energida studio giver ikke meníng - det er jo ikke en kundeside!« · klik »Ja, sådan«): probe-modulside.js paa 390 og 1440 — taeller med i Backstage-udfaldet.
KMS=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1]).read()))" "$ROD/tools/designlaas/probe-modulside.js")
for MSK in "390 1200" "1440 940"; do
  set -- $MSK
  RAAMS=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),$(($2+60)) --virtual-time-budget=60000 --enable-logging=stderr --v=0 --screenshot="$MAAL/modulside-$1.png" "http://127.0.0.1:$PORT/sele.html?vis=dash&side=overblik&fil=index-sele.html&bred=$1&hoej=$2&kode=$KMS" 2>&1)
  UDMS=$(echo "$RAAMS" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE MODULSIDE')
  [ -z "$UDMS" ] && UDMS="SELE MODULSIDE FEJL: ingen maaling fra browseren"
  echo "$UDMS" | sed "s/^/[$1] /"
  echo "$UDMS" | grep -q "SELE MODULSIDE OK" || BS_OK=0
done
# MANUSIDEER (Ida 17/12 via Le Chef: »ideer til manus ikke bliver gemt under de 3 prikker når jeg står på modulet«): probe-manusideer.js paa 390 og 1440 — modulets idéer til manus
# staar direkte paa modulsiden, ogsaa paa telefonen (faldt paa 3785: kun i den skjulte hoejre spalte), og aldrig to gange. Taeller med i Backstage-udfaldet.
KMI=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1]).read()))" "$ROD/tools/designlaas/probe-manusideer.js")
for MIK in "390 1200" "1440 940"; do
  set -- $MIK
  RAAMI=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),$(($2+60)) --virtual-time-budget=60000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/sele.html?vis=dash&side=overblik&fil=index-sele.html&bred=$1&hoej=$2&kode=$KMI" 2>&1)
  UDMI=$(echo "$RAAMI" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE MANUSIDEER')
  [ -z "$UDMI" ] && UDMI="SELE MANUSIDEER FEJL: ingen maaling fra browseren"
  echo "$UDMI" | sed "s/^/[$1] /"
  echo "$UDMI" | grep -q "SELE MANUSIDEER OK" || BS_OK=0
done
# PRODIDEER (Idas klik 17/12 »Ja, læg det ud«): probe-prodideer.js paa 390 og 1440 — produktets egne idéer til manus staar direkte paa forsiden under »Moduler«, ikke under ⋯
# (faldt paa 3785). Taeller med i Backstage-udfaldet.
KPI=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1]).read()))" "$ROD/tools/designlaas/probe-prodideer.js")
for PIK in "390 1200" "1440 940"; do
  set -- $PIK
  RAAPI=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),$(($2+60)) --virtual-time-budget=60000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/sele.html?vis=dash&side=overblik&fil=index-sele.html&bred=$1&hoej=$2&kode=$KPI" 2>&1)
  UDPI=$(echo "$RAAPI" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE PRODIDEER')
  [ -z "$UDPI" ] && UDPI="SELE PRODIDEER FEJL: ingen maaling fra browseren"
  echo "$UDPI" | sed "s/^/[$1] /"
  echo "$UDPI" | grep -q "SELE PRODIDEER OK" || BS_OK=0
done
# HAKSTRUP (Ida 12/12: »det er virkelig vigtigt vi fanger alle fejl som hak efter så!!!«): hakjægeren i rigtig tid med CPU'en sat 4 gange ned, så GitHubs langsommere maskine
# efterlignes på Macen FØR udgivelsen. Modprøvet: på 3644 frøs »Kalenderen → brief« 382–551 ms (2 fund på 390, 3 på 1440); efter rettelsen (ensretteren læser før den skriver og
# venter på holdet, briefen åbner i to ture, felterne måles samlet) består alle 13 scener i begge bredder. Kører kun på Macen — på GitHub står rigtig tid i målingen efter udgivelsen.
if [ -z "${GITHUB_ACTIONS:-}" ]; then
  # v2 (12/12): GitHub svarer til CPU'en sat 8 gange ned paa 1440 (3647 var groen med 4, men roed hos GitHub: 536–587 ms). Modproevet: 1440 x8 faldt paa 3647 (437/570/346 ms), bestaar med v3.
  UDHS=$(python3 "$ROD/tools/sikkerhedschefen/tjek_hak.py" "$ROD" --strup 8 --bredde 1440 2>&1; python3 "$ROD/tools/sikkerhedschefen/tjek_hak.py" "$ROD" --strup 4 --bredde 390 2>&1)
  # kun frys taeller her: med CPU'en sat ned varer holdet naturligt over 900 ms, saa markbilledet kan komme kort — blink maales i normal fart (maalingen efter udgivelsen)
  echo "$UDHS" | grep -a "fryser i\|IKKE_TESTET\|IKKE TESTET" | sed "s/^/SELE HAKSTRUP FEJL: /"
  if echo "$UDHS" | grep -aq "fryser i\|IKKE_TESTET\|IKKE TESTET"; then BS_OK=0; else echo "SELE HAKSTRUP OK: $(echo "$UDHS" | grep -ac BESTÅET) scener uden frys med CPU'en sat 8 gange ned paa 1440 og 4 paa 390"; fi
fi
# MELLEMSTRUP (Hurtigsporet 12/12: mellemtilstandene roede efter 3647 — briefen hoppede 8–22 px paa 390): briefens scener i rigtig tid med CPU'en sat 8 gange ned, som GitHub.
# Aarsag MAALT: pladsholderens hoejde (phPlads) og tom-maerket (briefTomCirkel) kom et billede for sent. Modproevet: faldt paa 3647 og 3646 (Næste 10 px, Næste igen 8, et forslag vælges 22),
# bestaar med rettelsen. Kun briefens scener taeller her; markbilledets egen indtoning og mødesiden staar i fejlloggen for sig. Kører kun på Macen.
if [ -z "${GITHUB_ACTIONS:-}" ]; then
  UDMS=$(HAK_STRUP=8 python3 "$ROD/tools/sikkerhedschefen/tjek_mellemtilstande.py" "$ROD" --bredde 390 --gruppe kunde2 2>&1)
  echo "$UDMS" | grep -a "^FEJLET.*· Briefen\|IKKE[_ ]TESTET.*· Briefen" | cut -c1-300 | sed "s/^/SELE MELLEMSTRUP FEJL: /"
  if echo "$UDMS" | grep -aq "^FEJLET.*· Briefen\|IKKE[_ ]TESTET.*· Briefen"; then BS_OK=0; elif ! echo "$UDMS" | grep -aq "· Briefen"; then echo "SELE MELLEMSTRUP FEJL: ingen af briefens scener blev maalt"; BS_OK=0; else echo "SELE MELLEMSTRUP OK: $(echo "$UDMS" | grep -a "· Briefen" | grep -ac BESTÅET) af briefens scener uden hop med CPU'en sat 8 gange ned"; fi
fi
# INDBESKED (Ida 12/12: »en besked jeg skriver til en kunde via indbakken skal blot lande i kundens indbakke og … give kunden en synlig notifikation … klokke oppe i
# Hjørnet og et notifikation ud fra indbakken ovre i menuen«): probe-indbakkebesked.js — en besked fra Ida (stub, intet skrives i basen) giver prik paa klokken (390) og tal ved
# Indbakken i menuen (390 og 1440), staar i Indbakken, og tallet falder med een ved Set. Modproevet: faldt paa 3639 (2 fund pr. bredde), bestaar efter kundeBeskederFrisk.
KIB=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1]).read()))" "$ROD/tools/designlaas/probe-indbakkebesked.js")
for IBV in HINGES2026 ACORNS2026; do for IBB in "390 1200" "1440 940"; do
  set -- $IBB
  RAAIB=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),$(($2+60)) --virtual-time-budget=40000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/sele.html?vis=kunde&fil=index-sele.html%3Fselekode%3D$IBV&bred=$1&hoej=$2&kode=$KIB" 2>&1)
  UDIB=$(echo "$RAAIB" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE INDBESKED')
  [ -z "$UDIB" ] && UDIB="SELE INDBESKED FEJL: ingen maaling fra browseren"
  echo "$UDIB" | sed "s/^/[$IBV $1] /"
  echo "$UDIB" | grep -q "SELE INDBESKED OK" || BS_OK=0
done; done
# HVIDFLISE (Ida 13/12 på live 3648: »jeg mangler grå rammer om alle fliser på b2b og admin og kan stadig ikke se skyggerne på hver enkel flise når en hvid flise er på hvid baggrund«):
# probe-hvidflise.js går alle sider igennem på b2b (Forsiden, Content kalenderen i uge · 14 dage · dag · måned med opslag og story, hver side i menuen) og admin (19 sider), 390 og 1440.
# HVER hvid flise på hvid skal have den grå ramme (1 px #DEDEDE) OG den dybe skygge (blur >= 20 px). Modprøvet: faldt på 3648 (b2b 1440 7 fund, admin 36), består med rettelsen.
KHVF=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1]).read()))" "$ROD/tools/designlaas/probe-hvidflise.js")
for HVV in kunde dash; do for HVB in "390 844" "1440 940"; do
  set -- $HVB
  if [ "$HVV" = dash ]; then HVU="sele.html?vis=dash&side=overblik&fil=index-sele.html"; else HVU="sele.html?vis=kunde&fil=index-sele.html%3Fselekode%3DHINGES2026"; fi
  RAAHV=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=200000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/$HVU&bred=$1&hoej=$2&kode=$KHVF" 2>&1)
  UDHV=$(echo "$RAAHV" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE HVIDFLISE')
  [ -z "$UDHV" ] && UDHV="SELE HVIDFLISE FEJL: ingen maaling fra browseren ($HVV $1)"
  echo "$UDHV" | sed "s/^/[$HVV $1] /"
  echo "$UDHV" | grep -q "SELE HVIDFLISE OK" || BS_OK=0
done; done
# TALELED (Ida 12/12 fra telefonen: »Jeg kunne godt tænke mig atNår vi kommer til resultatAt der …« · »laver ikke afsnit … skriver 2 ord sammen … laver ikke tegnsætning«): probe-taleled.js
# med en falsk talegenkendelse i alle felter med mikrofonen — Backstage (Tøm hovedet · manus · to-do) og kundesiden (idé · ny idé · to-do · Idébanken · briefen) paa 390 og 1440:
# mellemrum, punktum foran en ny saetning, ny linje efter over 4 sekunders pause, stort begyndelsesbogstav. Modproevet: faldt paa live 3630 (»atNår … resultatat«), bestaar efter rettelsen.
KTL=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1]).read()))" "$ROD/tools/designlaas/probe-taleled.js")
for TLV in dash kunde; do for TLB in "390 1200" "1440 940"; do
  set -- $TLB
  if [ "$TLV" = dash ]; then TLU="sele.html?vis=dash&side=overblik&fil=index-sele.html"; else TLU="sele.html?vis=kunde&fil=index-sele.html%3Fselekode%3DHINGES2026"; fi
  RAATL=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),$(($2+60)) --virtual-time-budget=60000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/$TLU&bred=$1&hoej=$2&kode=$KTL" 2>&1)
  UDTL=$(echo "$RAATL" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE TALELED')
  [ -z "$UDTL" ] && UDTL="SELE TALELED FEJL: ingen maaling fra browseren"
  echo "$UDTL" | sed "s/^/[$TLV $1] /"
  echo "$UDTL" | grep -q "SELE TALELED OK" || BS_OK=0
done; done
# HJEMMIK (Ida 12/12 kl. 11.23 fra appen på hjemmeskærmen, Tøm hovedet: »så skriver den ingenting … den der tekst skal ikke komme op … hver gang … give den tilladelse«; via Le Chef 17/12, prioritet 1):
# probe-hjemmik.js efterligner en iPhone og trykker på mikrofonen i Backstage (Tøm hovedet · To-do) og kundesiden (Ny idé · Idébanken) paa 390 og 1440 — paa hjemmeskærmen startes
# talegenkendelsen aldrig (iOS giver den ikke dér, WebKit 225298, og spurgte om lov hver gang) og feltet faar fokus; ingen grå linje »Tryk i feltet …«, heller ikke i Safari efter 6 sek. eller ved nej.
# Faldt paa live 3794 (10 fund pr. flade), bestaar med rettelsen.
# ÆNDRET EFTER IDAS KLIK 29/12 (MIKALLE): Ida på sin egen iPhone fra hjemmeskærmen, ordret »Rød, og den skrev tekst«, og i kundeporten »Ja, tænd for alle«: nu kræves den røde mikrofon med én start, et tryk mere stopper,
# og intet på 6 s / nej / startfejl → tastaturet. Kravet »ingen grå linje« står uændret. Faldt på 4052 (dc8ade79).
KHM=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1]).read()))" "$ROD/tools/designlaas/probe-hjemmik.js")
for HMV in dash kunde; do for HMB in "390 844" "1440 940"; do
  set -- $HMB
  if [ "$HMV" = dash ]; then HMU="sele.html?vis=dash&side=overblik&fil=index-sele.html"; else HMU="sele.html?vis=kunde&fil=index-sele.html%3Fselekode%3DHINGES2026"; fi
  RAAHM=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),$(($2+60)) --virtual-time-budget=120000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/$HMU&bred=$1&hoej=$2&kode=$KHM" 2>&1)
  UDHM=$(echo "$RAAHM" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE HJEMMIK')
  [ -z "$UDHM" ] && UDHM="SELE HJEMMIK FEJL: ingen maaling fra browseren"
  echo "$UDHM" | sed "s/^/[$HMV $1] /"
  echo "$UDHM" | grep -q "SELE HJEMMIK OK" || BS_OK=0
done; done
# MIKRØD (Ida 29/12 via Chef: »Microfonen bliver aldrig rød når jeg klikker på den??«): prøven, der kun tændes på Idas telefon (localStorage, Idas hold på mikrofonen i 2 sekunder). Slukket = som live (HJEMMIK ovenfor er uændret).
# probe-mikroed.js efterligner en iPhone på hjemmeskærmen i »Ny idé«: slukket startes talegenkendelsen aldrig; tændt er knappen rød med det samme, tekst lander i feltet, intet på 6 s eller nej → tastaturet; loggen uden tekst, højst 5. Faldt på 4050.
KMR=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1], encoding='utf-8').read()))" "$ROD/tools/designlaas/probe-mikroed.js")
for MRB in "390 844" "1440 940"; do
  set -- $MRB
  RAAMR=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),$(($2+60)) --virtual-time-budget=120000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/sele.html?vis=kunde&fil=index-sele.html%3Fselekode%3DHINGES2026&bred=$1&hoej=$2&kode=$KMR" 2>&1)
  UDMR=$(echo "$RAAMR" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE MIKROED')
  [ -z "$UDMR" ] && UDMR="SELE MIKROED FEJL $1: ingen maaling fra browseren"
  echo "$UDMR" | sed "s/^/[kunde $1] /"
  echo "$UDMR" | grep -q "SELE MIKROED OK $1" || BS_OK=0
done
# INDBAKKEN SOM IDEBANKEN (Ida 9/12: »overskrifter med stort« · »mangler skygger på fliserne inde i« · klik »Ja, sådan«): probe-indbakke-ovs.js paa 390 og 1440 — taeller med i Backstage-udfaldet.
KIO=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1]).read()))" "$ROD/tools/designlaas/probe-indbakke-ovs.js")
for IOK in "390 1200" "1440 940"; do
  set -- $IOK
  RAAIO=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),$(($2+60)) --virtual-time-budget=60000 --enable-logging=stderr --v=0 --screenshot="$MAAL/indbakkeovs-$1.png" "http://127.0.0.1:$PORT/sele.html?vis=dash&side=overblik&fil=index-sele.html&bred=$1&hoej=$2&kode=$KIO" 2>&1)
  UDIO=$(echo "$RAAIO" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE INDBAKKEOVS')
  [ -z "$UDIO" ] && UDIO="SELE INDBAKKEOVS FEJL: ingen maaling fra browseren"
  echo "$UDIO" | sed "s/^/[$1] /"
  echo "$UDIO" | grep -q "SELE INDBAKKEOVS OK" || BS_OK=0
done
# INDBAKKEN GAAR ALDRIG UD OVER SKAERMEN (Ida 15/12: »hvad helvede er dette??« · »layoutet går ud over skærmen!!«): probe-ibbred.js med lange links og navne paa 390, 768, 1000, 1440 og 1920 — taeller med i Backstage-udfaldet.
KIB=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1]).read()))" "$ROD/tools/designlaas/probe-ibbred.js")
for IBB in "390 844" "768 900" "1000 900" "1440 940" "1920 1080"; do
  set -- $IBB
  RAAIB=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),$(($2+60)) --virtual-time-budget=60000 --enable-logging=stderr --v=0 --screenshot="$MAAL/ibbred-$1.png" "http://127.0.0.1:$PORT/sele.html?vis=dash&side=overblik&fil=index-sele.html&bred=$1&hoej=$2&kode=$KIB" 2>&1)
  UDIB=$(echo "$RAAIB" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE IBBRED')
  [ -z "$UDIB" ] && UDIB="SELE IBBRED FEJL: ingen maaling fra browseren"
  echo "$UDIB" | sed "s/^/[$1] /"
  echo "$UDIB" | grep -q "SELE IBBRED OK" || BS_OK=0
done
[ "$BS_OK" = "1" ] && echo "SELE BACKSTAGE OK: alle sider holder laasen paa 390 og 1440" || echo "SELE BACKSTAGE FEJL: fund staar ovenfor"
# GENSTARTEN (28/9, Ida: »Det her må ikke ske« — »Appen kunne ikke starte« i Backstage): admin startes RIGTIGT med hver side gemt; taeppet skal lette uden fejlfladen.
RAAG=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=1480,940 --virtual-time-budget=400000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/genstart.html" 2>&1)
UDG=$(echo "$RAAG" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE GENSTART')
echo "${UDG:-SELE GENSTART FEJL: ingen maaling}"
# CRMAABNING aabningsbilledet venter paa sidens indhold, ikke paa sikkerhedsnettet (REN FEJL 30/12, Ny kunde via Chef: CRM laa bag billedet i ca. 8,5 sek. ved hver genindlaesning)
# aabning.html genstarter appen RIGTIGT paa 14 Backstage-sider (1200 og 390) og kundeappens Hjem (390) med 600 opdigtede kontakter, 40 rum og 250 ms svartid. Faldt paa 4068 (crm 9050 ms).
for ABB in "dash 1200 900" "dash 390 844" "kunde 390 844"; do
  set -- $ABB
  RAAAB=$(${TO/90/240} "$C" $HL --no-sandbox --disable-gpu --window-size=$(($2+40)),$(($3+60)) --virtual-time-budget=600000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/aabning.html?hvem=$1&bred=$2&hoej=$3&selelat=250" 2>&1)
  UDAB=$(echo "$RAAAB" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE CRMAABNING' | grep -av 'INFO')
  echo "${UDAB:-SELE CRMAABNING FEJL $2: ingen maaling ($1)}" | sed "s/^/[$1 $2] /" | cut -c1-900
  echo "$UDAB" | grep -q "SELE CRMAABNING OK" || HERO_OK=0
done
# ENS-PORTEN FOR BRIEFEN (17/9, Idas ord: »inden der bygges noget, kontrolleres systemet for hvordan de andre funktioner omkring ser ud«):
# briefen paa 1440 — forsiden + alle skrivetrin — piller, chips, versaler, fliser, felter og bjaelker skal vaere ens, og intet maa vaere rosa.
K3=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1]).read()))" "$ROD/tools/designlaas/probe-brief.js")
RAA3=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=1480,1000 --virtual-time-budget=30000 --enable-logging=stderr --v=0 --screenshot="$MAAL/brief.png" "http://127.0.0.1:$PORT/sele.html?vis=kunde&fil=index-sele.html%3Fselekode%3DACORNS2026&bred=1440&hoej=940&kode=$K3" 2>&1)
UD3=$(echo "$RAA3" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE BRIEF')
echo "$UD3"
[ -z "$UD3" ] && { echo "SELE BRIEF FEJL: ingen maaling fra chromium — de SIDSTE 30 konsollinjer (18/9: de foerste 20 var kun opstartsstoej):"; echo "$RAA3" | grep -a 'CONSOLE' | tail -30 | cut -c1-400; echo "--- og de foerste 5 raa linjer:"; echo "$RAA3" | head -5; }
# MAALPORTEN (Ida 4/11: »kontrol af ALT … hoejder, farver, fonte og stoerrelser paa alt, ogsaa knapper«): probe-maal.js maaler briefens sider mod MAALKORT.md paa 390 og 1440 —
# fliser, titler, etiketter, felter, chips (plus 6 px), knapper (tekst i midten), skillelinjer, feltflugt, ikonraekken, musen over heroen og daekfladen ved sideskift. Een afvigelse = FEJL.
cp "$ROD/tools/designlaas/probe-maal.js" "$MAAL/probe-maal.js"
MAAL_OK=1
for MK in "390 1200" "1440 940"; do
  set -- $MK
  RAAM=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),$(($2+60)) --virtual-time-budget=90000 --enable-logging=stderr --v=0 --screenshot="$MAAL/maal-$1.png" "http://127.0.0.1:$PORT/sele.html?vis=kunde&fil=index-sele.html%3Fselekode%3DHINGES2026&bred=$1&hoej=$2&kodefil=probe-maal.js" 2>&1)   # kodefil (19/11): probe-maal.js er over 64 KB — for lang til en adresse
  UDM=$(echo "$RAAM" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE MAAL')
  echo "[$1] ${UDM:-SELE MAAL FEJL: ingen maaling fra chromium}"
  echo "$UDM" | grep -q "SELE MAAL OK" || MAAL_OK=0
done
[ "$MAAL_OK" = "1" ] && echo "SELE MAAL OK: maalkortet holder paa 390 og 1440" || echo "SELE MAAL FEJL: afvigelser staar ovenfor"
# REGEL-PORTEN (Ida 14/11: »lås i designlåsen og implementer i hele systemet«): valgt chip = rød uden flueben · dropdown i kalenderens form · knap med tekst = 56 — paa 390 og 1440.
KR=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1]).read()))" "$ROD/tools/designlaas/probe-regler.js")
REGLER_OK=1
for RK in "390 1200" "1440 940"; do
  set -- $RK
  RAAR=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),$(($2+60)) --virtual-time-budget=60000 --enable-logging=stderr --v=0 --screenshot="$MAAL/regler-$1.png" "http://127.0.0.1:$PORT/sele.html?vis=kunde&fil=index-sele.html%3Fselekode%3DHINGES2026&bred=$1&hoej=$2&kode=$KR" 2>&1)
  UDR=$(echo "$RAAR" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE REGLER')
  echo "[$1] ${UDR:-SELE REGLER FEJL: ingen maaling fra chromium}"
  echo "$UDR" | grep -q "SELE REGLER OK" || REGLER_OK=0
done
# FLISE-PORTEN (Ida 14/11, UX-politiet): overskrift over flisen uden streg · flise → flise 12 · overskrift → flise 8 · chips → indhold 20 · titel → beskrivelse 4 · chipsene staar stille ved fold — paa 390 og 1440, Content aaben og laast.
KF=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote('window.SELE_BEGGE=1;' + open(sys.argv[1]).read()))" "$ROD/tools/designlaas/probe-fliser.js")
for FK in "390 1200" "1440 940"; do
  set -- $FK
  RAAF=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),$(($2+60)) --virtual-time-budget=60000 --enable-logging=stderr --v=0 --screenshot="$MAAL/fliser-$1.png" "http://127.0.0.1:$PORT/sele.html?vis=kunde&fil=index-sele.html%3Fselekode%3DHINGES2026&bred=$1&hoej=$2&kode=$KF" 2>&1)
  UDF=$(echo "$RAAF" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE FLISER')
  echo "$UDF" | sed "s/^/[$1] /"
  [ -z "$UDF" ] && echo "[$1] SELE FLISER FEJL: ingen maaling fra chromium"
  echo "$UDF" | grep -q "SELE FLISER OK" || REGLER_OK=0
done
# FARVE-PORTEN (LAAST 14/11, Idas klik »variation 1 + 7«): ingen sandflade (#FAF9F5 · #F1EFEA · #F3F0EA · #F4F2EE · #F2F0ED) paa kundeappens sider, og siden er hvid — paa 390 og 1440.
KFA=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1]).read()))" "$ROD/tools/designlaas/probe-farver.js")
FARVER_OK=1
for FA in "390 1200" "1440 940"; do
  set -- $FA
  RAAFA=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),$(($2+60)) --virtual-time-budget=90000 --enable-logging=stderr --v=0 --screenshot="$MAAL/farver-$1.png" "http://127.0.0.1:$PORT/sele.html?vis=kunde&fil=index-sele.html%3Fselekode%3DHINGES2026&bred=$1&hoej=$2&kode=$KFA" 2>&1)
  UDFA=$(echo "$RAAFA" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE FARVER')
  echo "$UDFA" | sed "s/^/[$1] /"
  [ -z "$UDFA" ] && echo "[$1] SELE FARVER FEJL: ingen maaling fra chromium"
  echo "$UDFA" | grep -q "SELE FARVER OK" || FARVER_OK=0
done
[ "$FARVER_OK" = "1" ] && echo "SELE FARVER OK: ingen sandflade og hvid side paa 390 og 1440" || { echo "SELE FARVER FEJL: fund staar ovenfor"; REGLER_OK=0; }
[ "$REGLER_OK" = "1" ] && echo "SELE REGLER OK: de tre regler holder paa 390 og 1440" || echo "SELE REGLER FEJL: afvigelser staar ovenfor"
# REGEL-PORTEN, DEL 2 (Ida 14/11: »få porten til at måle ark og backstage også«): de samme tre regler paa Backstages sider og inde i ark og popups, aabnet én for én — kundeappen og Backstage, 390 og 1440.
for RF in "kunde 390 1200" "dash 390 1200" "kunde 1440 940" "dash 1440 940"; do
  set -- $RF
  KR2=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote('var REGLER_FLADE=\"'+sys.argv[2]+'\";'+open(sys.argv[1]).read()))" "$ROD/tools/designlaas/probe-regler2.js" "$1")
  [ "$1" = "dash" ] && VIS2="vis=dash&side=overblik&" || VIS2="vis=kunde&"
  RAAR2=$(${TO/90/240} "$C" $HL --no-sandbox --disable-gpu --window-size=$(($2+40)),$(($3+60)) --virtual-time-budget=300000 --enable-logging=stderr --v=0 --screenshot="$MAAL/regler2-$1-$2.png" "http://127.0.0.1:$PORT/sele.html?${VIS2}fil=index-sele.html%3Fselekode%3DHINGES2026&bred=$2&hoej=$3&kode=$KR2" 2>&1)
  UDR2=$(echo "$RAAR2" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE REGLER2')
  echo "[$1 $2] ${UDR2:-SELE REGLER2 FEJL: ingen maaling fra chromium}"
  echo "$UDR2" | grep -q "SELE REGLER2 OK" || REGLER_OK=0
done
[ "$REGLER_OK" = "1" ] && echo "SELE REGLER2 OK: reglerne holder ogsaa i ark og i Backstage" || echo "SELE REGLER2 FEJL: afvigelser staar ovenfor"
# HEROENS PLADS (HAARD, Ida 26/9): titlen 40 px over coverets bund, 20/48 px fra venstre — kundeappen og Backstage, 390 og 1440.
KH=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1]).read()))" "$ROD/tools/designlaas/probe-hero.js")
HERO_OK=1
# CHROMES MAPPER VOKSER IKKE (Le Chef 14/12, disken paa 96 %): tjek_chromemapper.py starter Chrome tre gange gennem lag2.chromium() (to almindelige og en stoppet med TERM)
# og henter en side med et unikt maerke — ingen scoped_dir med maerket, ingen profilmappe og ingen Chrome maa vaere tilbage. Modproevet: faldt paa 593f2fdc med 2 efterladte mapper.
UDCM=$(CHROME="$C" python3 "$ROD/tools/sikkerhedschefen/tjek_chromemapper.py" 2>&1 | grep -a "SELE CHROMEMAPPER")
echo "${UDCM:-SELE CHROMEMAPPER FEJL: ingen maaling}"
echo "$UDCM" | grep -q "SELE CHROMEMAPPER OK\|SELE CHROMEMAPPER IKKE MAALT" || HERO_OK=0
# CHROMERING (Le Chef 15/12: byggetrådens port i byg-276 og Studios port kl. 08.33 hang for evigt — CHROME stod til husets indpakning, porten lagde sin egen udenom, og den indre kaldte sig selv i ring;
# på macOS var der ingen tidsgrænse). tjek_chromering.py kører portens egen Chrome-valgblok, indpakningen og lag2.chromium() i de stillinger, der gav ringen, hver med en hård grænse udefra:
# Chrome skal svare, intet må være tilbage, og et Chrome-trin, der hænger, skal stoppes af portens tidsgrænse og af indpakningens loft (CHROME_LOFT). Modprøvet: faldt på f8f2be1e (3698).
UDCR=$(python3 "$ROD/tools/sikkerhedschefen/tjek_chromering.py" "$ROD" 2>&1 | grep -a "SELE CHROMERING")
echo "${UDCR:-SELE CHROMERING FEJL: ingen maaling}"
echo "$UDCR" | grep -q "SELE CHROMERING OK\|SELE CHROMERING IKKE MAALT" || HERO_OK=0
# INGEN FORKLARINGSLINJER OM PLUSSET (spaerre for fejlen 8/12, Idas billede af Bibliotekets underside: »Plusset tilføjer en dropdown.« stod som en flise). forklaringslinjer-kilde.py laeser index.html.
UDFK=$(python3 "$ROD/tools/designlaas/forklaringslinjer-kilde.py" "$ROD/index.html"); echo "$UDFK"
echo "$UDFK" | grep -q "FORKLARINGSLINJE OK" || HERO_OK=0
# APPEN BEDER KUN OM KOLONNER, TABELLEN HAR (spaerre for fejlen 8/12: Mails › Nyhedsbrev skrev »Tilmeldingerne kunne ikke hentes«, fordi appen bad om created_at, som tabellen ikke har). kolonner-kilde.py laeser index.html.
UDKO=$(python3 "$ROD/tools/designlaas/kolonner-kilde.py" "$ROD/index.html"); echo "$UDKO"
echo "$UDKO" | grep -q "KOLONNER OK" || HERO_OK=0
# KAPLØBET: DEN, DER ER KOMMET LÆNGST, STÅR ØVERST (spaerre for fejlen 11/12, Ida: »formålet med kapløbet er at jeg kan se hvilken kunde der er kommet længst!«). kapraekke-kilde.js koerer kapHtml paa seks kunder.
UDKR=$(node "$ROD/tools/designlaas/kapraekke-kilde.js" "$ROD/index.html"); echo "$UDKR"
echo "$UDKR" | grep -q "KAPRAEKKE OK" || HERO_OK=0
# SWIPE OP MAA IKKE RULLE SIDEN BAGVED (spaerre for fejlen 9/12, Ida: »swiper op på 1. side … tøm hovedet … virker det ikke ved første klik«). swipe-kilde.py laeser index.html.
UDSW=$(python3 "$ROD/tools/designlaas/swipe-kilde.py" "$ROD/index.html"); echo "$UDSW"
echo "$UDSW" | grep -q "SWIPE OK" || HERO_OK=0
# OKMOENSTER: EN BLOK FINDER ALTID SIN OK-LINJE (spærre for fejlen 23/12, Fejltråden: 3955 faldt hos GitHub i design-14 »uden en FEJL-linje«). POSTCAPTION krævede »OK $1«, men prøven skriver »OK 13 390:«,
# så HERO_OK blev 0 uden et ord. okmoenster-kilde.py læser koer.sh og prøverne og melder hver blok, hvor prøvens OK-linje ikke har bredden lige efter »OK «. Faldt på 3955, består med rettelsen.
UDOKM=$(python3 "$ROD/tools/designlaas/okmoenster-kilde.py" "$ROD" 2>&1); echo "$UDOKM"
echo "$UDOKM" | grep -q "SELE OKMOENSTER OK" || HERO_OK=0
# REGEL3HUL: ET STILLE FALD ELLER EN NY SPÆRRES FALD HEDDER ALDRIG GAMMEL FEJL (spærre 23/12, Fejltråden efter Hurtigsporets mistanke: 3966 gik grønt med MEDIEHENT-blokkens stille fald, fordi »SELE SYNLIG SUM … fund«-linjer
# også stod på live, og regel 3 kaldte faldet gammelt). tjek_regel3.py kører koer_gruppe.sh's fund() og regel3_nye.py. Faldt på 3969, består med rettelsen.
UDR3=$(python3 "$ROD/tools/hurtigspor/tjek_regel3.py" "$ROD" 2>&1); echo "$UDR3"
echo "$UDR3" | grep -q "SELE REGEL3HUL OK" || { echo "SELE REGEL3HUL FEJL: tjekket sagde ikke OK"; HERO_OK=0; }
# STJERNE SIDST I EN VÆLGER (spærre for fejlen 10/12: rødtekst-reglen sluttede på » *« og gjorde kalenderen 15–18 % tungere hos GitHub). stjerne-kilde.py læser index.html.
UDST=$(python3 "$ROD/tools/designlaas/stjerne-kilde.py" "$ROD/index.html"); echo "$UDST"
echo "$UDST" | grep -q "STJERNE OK" || HERO_OK=0
for HK in "390 kunde" "1440 kunde" "390 admin" "1440 admin"; do
  set -- $HK
  VIS=""; [ "$2" = "kunde" ] && VIS="vis=kunde&"
  RAAH=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),900 --virtual-time-budget=60000 --enable-logging=stderr --v=0 --screenshot="$MAAL/hero-$1-$2.png" "http://127.0.0.1:$PORT/sele.html?${VIS}fil=index-sele.html%3Fselekode%3DHINGES2026&bred=$1&hoej=880&kode=$KH" 2>&1)
  UDH=$(echo "$RAAH" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE HERO')
  echo "[$1 $2] ${UDH:-SELE HERO FEJL: ingen maaling}"
  echo "$UDH" | grep -q "SELE HERO OK" || HERO_OK=0
done
# SPOEGELSESJAEGEREN I PORTEN (Ida 22/10: »Der er stadig masser af spøgelsessider« · »Kan du sørge for at dette aldrig sker igen«):
# hvert sideskift filmes paa 390 og 1440 — ingen tredje side, ingen tom skaerm, intet taeppe-blink, og den gamle side maa ikke skifte form, foer den nye er klar.
UDJ=$(CHROME="$C" python3 -c "
import sys; sys.path.insert(0, sys.argv[1] + '/tools/sikkerhedschefen')
import tjek_spoegelse as t
fejl = 0
for b in (390, 1440):
    for r in t.jaeger(sys.argv[1], b):
        if r.tilstand != 'BESTÅET': fejl += 1; print('SELE SPOEGELSE FEJL: ' + r.navn + ' · ' + r.tilstand + ((' · ' + r.detalje) if r.detalje else ''))
print('SELE SPOEGELSE OK: alle sideskift er rene paa 390 og 1440' if not fejl else 'SELE SPOEGELSE FEJL: %d fund' % fejl)
" "$ROD" 2>&1)
echo "$UDJ"
echo "$UDJ" | grep -q "SELE SPOEGELSE OK" || HERO_OK=0
# HAKJAEGEREN I PORTEN (Ida 19/11: »jeg oplever en masse hak i b2b siden når man vil navigere frem og tilbage - spøgelsessider mm. - specielt ved coveret i briefen«):
# i RIGTIG tid (realtid.mjs) filmes kalender → brief → Tilbage, brief → brief, browserens Tilbage/Frem og menuskift paa 390 og 1440 — loaderen maa ikke blinke,
# en brief maa ikke vise den forrige, coveret maa ikke blinke eller springe, intet maa hoppe, og siden maa ikke fryse over 300 ms. Modproevet paa v3385: 16 fund.
# GITHUB HAR NODE 20 UDEN WEBSOCKET (19/11: nøglen, der lægger ud, må ikke rette .github/workflows): dér siges det højt, og hakjægeren springes over — lokalt (Node 22+) er den altid med, og den køres før hver udrulning.
if ! node -e "if(typeof WebSocket==='undefined')process.exit(1)" 2>/dev/null; then UDK="SELE HAK IKKE MAALT: Node $(node -v 2>/dev/null) har ingen WebSocket — hakjaegeren koeres lokalt foer udrulning"; [ -n "${GITHUB_ACTIONS:-}" ] && echo "::notice title=Hakjægeren ikke målt::Node uden WebSocket"; else
UDK=$(CHROME="$C" python3 -c "
import sys; sys.path.insert(0, sys.argv[1] + '/tools/sikkerhedschefen')
import tjek_hak as t
fejl = 0
for b in (390, 1440):
    for r in t.jaeger(sys.argv[1], b):
        if r.tilstand != 'BESTÅET': fejl += 1; print('SELE HAK FEJL: ' + r.navn + ' · ' + r.tilstand + ((' · ' + r.detalje) if r.detalje else ''))
print('SELE HAK OK: ingen hak i sideskiftene paa 390 og 1440' if not fejl else 'SELE HAK FEJL: %d fund' % fejl)
" "$ROD" 2>&1); fi
echo "$UDK"
echo "$UDK" | grep -q "SELE HAK OK\|SELE HAK IKKE MAALT" || HERO_OK=0
# BRIEFVAGTEN MAALER IKKE, MENS BRIEFEN BYGGES (hakket 14/12, 3679/3681 efter udgivelsen 1440: »Kalenderen → brief med cover« froes 588–695 ms): briefKlikVagtStart kaldte
# elementFromPoint i hvert billede i op til 4 sek. og tvang layoutet regnet om midt i opbygningen. probe-briefvagt.js i RIGTIG tid (requestAnimationFrame koerer ikke i virtuel tid) paa 390 og 1440:
# ingen maaling, mens briefen ikke er aktiv eller holdet skjuler den; maaling, naar den staar fremme. Modproevet: faldt paa 593f2fdc (3682) med 2 fund paa hver bredde.
if ! node -e "if(typeof WebSocket==='undefined')process.exit(1)" 2>/dev/null; then echo "SELE BRIEFVAGT IKKE MAALT: Node $(node -v 2>/dev/null) har ingen WebSocket"; else
for BVB in "390 844" "1440 940"; do
  set -- $BVB
  KBV=$(python3 -c "import urllib.parse,sys;s=open(sys.argv[1],encoding='utf-8').read().replace('console.log(fejl.length','console.log(\"@@\"+fejl.map(function(f){return \"SELE BRIEFVAGT FEJL \"+innerWidth+\": \"+f;}).join(\" | \")+\" \"+(fejl.length?\"SELE BRIEFVAGT FEJL \"+innerWidth+\": \"+fejl.length+\" fund\":\"SELE BRIEFVAGT OK \"+innerWidth+\": \"+n+\" tjek\")+\"@@\");console.log(fejl.length');print(urllib.parse.quote(s))" "$ROD/tools/designlaas/probe-briefvagt.js")
  UDBV=$(node "$ROD/tools/sikkerhedschefen/lag2/realtid.mjs" "$C" "http://127.0.0.1:$PORT/sele.html?vis=kunde&fil=index-sele.html%3Fselekode%3DHINGES2026&bred=$1&hoej=$2&kode=$KBV" "$1" "$2" 60 2>&1 | grep -a 'SELE BRIEFVAGT' | sed 's/@@//g' | tail -1)
  echo "${UDBV:-SELE BRIEFVAGT FEJL $1: ingen maaling}"
  echo "$UDBV" | grep -q "SELE BRIEFVAGT OK $1" || HERO_OK=0
done; fi
# KALFL-SKIFT (Chef 31/12; fejlen KALFLISER-SKIFT: 4074 blev taget ud med 4075, fordi hvert sideskift var 2–3 gange langsommere end live — titelklippet maalte alle titler forfra med layout i hver
# halvering, 3–5 gange pr. skift, og KALFL-FART maalte kun hele ruten): tools/designlaas/kalflskift.py koerer probe-kalflskift.js i RIGTIG tid (WebSocket) paa den nye udgave og paa origin/produktion
# skiftevis, 244 opslag, 7 skift af hver, fra trykket til billedet er tegnet: Kalenderen → Forsiden, Forsiden → Kalenderen, uge → måned, næste og forrige uge, ved 1200 og ved 390 med CPU 4 gange ned.
# Hvert skift højst +10 % eller +15 ms over live (det største). Modproevet: falder paa 594353e0 (4074), bestaar paa kalfl-live-4075.
if ! node -e "if(typeof WebSocket==='undefined')process.exit(1)" 2>/dev/null; then echo "SELE KALFLSKIFT IKKE MAALT: Node $(node -v 2>/dev/null) har ingen WebSocket"; else
UDKFS=$(CHROME="$C" python3 "$ROD/tools/designlaas/kalflskift.py" "$ROD" ${KALFLSKIFT_REF:+--ref "$KALFLSKIFT_REF"} 2>&1)
echo "$UDKFS" | grep -a "^KALFLSKIFT \|SELE KALFLSKIFT" | cut -c1-900
echo "$UDKFS" | grep -q "SELE KALFLSKIFT OK" || HERO_OK=0
fi
# KALENDERENS RINGE TEGNES FÆRDIGE (Hurtigsporet 16/12 for Le Chef — SELE MELLEMTILSTANDE 1440 rød på 3752: »Kalenderen: plusset → Nyt opslag« UFÆRDIGT INDHOLD div.kfs-ringe.mb-flise,
# 447 ms med CPU'en 4 gange ned): fordelingsflisens ringe-afsnit blev tegnet uden .mb-flise, og ensretteren satte den på bagefter. probe-kfsringe.js åbner kalenderen på 1440,
# tegner ringene om og tjekker i samme øjeblik, at hvert afsnit allerede har .mb-flise. Modprøvet: faldt på 3753 (6389947d), består med rettelsen.
KKF=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1]).read()))" "$ROD/tools/designlaas/probe-kfsringe.js")
RAAKF=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=1480,1000 --virtual-time-budget=30000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/sele.html?vis=kunde&fil=index-sele.html%3Fselekode%3DHINGES2026&bred=1440&hoej=940&kode=$KKF" 2>&1)
UDKF=$(echo "$RAAKF" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE KFSRINGE' | tail -1)
echo "${UDKF:-SELE KFSRINGE FEJL: ingen maaling fra chromium}"
echo "$UDKF" | grep -q "SELE KFSRINGE OK" || HERO_OK=0
# FORSIDENS RINGFLISE RØRES IKKE AF ENSRETTEREN (Fejltråden 26/12 — GitHubs rigtig-tid-1 på graab-hs2: SELE MELLEMTILSTANDE 1440 »Rundvisningen: forsiden med velkomsten«
# div.hu-ring.mb-flise »kommer først til efter første billede«, 239–251 ms): GRÅLÅSEN VEJ B gav ringen 1 px #DEDEDE, så husets ensretter satte .mb-flise på bagefter. probe-huringflise.js
# tegner forsiden som YOU GOT THIS-kunde og ser efter 2 sek., at ingen .hu-ring har fået .mb-flise, og at klassen intet ville ændre på ringen. Modprøvet: faldt på B uden rettelsen (1440), består med den.
KHU=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1]).read()))" "$ROD/tools/designlaas/probe-huringflise.js")
for HUB in "1440 940" "390 844"; do
  set -- $HUB
  RAAHU=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=60000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/sele.html?vis=kunde&fil=index-sele.html%3Fselekode%3DHINGES2026&bred=$1&hoej=$2&kode=$KHU" 2>&1)
  UDHU=$(echo "$RAAHU" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a "SELE HURINGFLISE" | tail -1)
  echo "${UDHU:-SELE HURINGFLISE FEJL $1: ingen maaling fra chromium}"
  echo "$UDHU" | grep -q "SELE HURINGFLISE OK $1" || HERO_OK=0
done
# STARTKORTET STAAR — VAGTEN HENTER IKKE FORFRA (Hurtigsporet 16/12 for Le Chef, Idas Chrome på 3752: »Appen kunne ikke starte« tre gange i træk logget ind): appens ærlige kort »Kunne ikke åbne« (somKundeFejl —
# login uden læsbar kundeopsætning, fx admin med kode eller en ny CRM-kunde) blev ikke kendt af startvagten; efter 9 sek. hentede den siden forfra (?frisk=), og næste start fik
# fejlfladen oven på kortet. Selen logger ind med en kode uden opsætning (tom base), og forældresiden følger appen i 30 sek. virtuel tid, også hen over en genindlæsning:
# kortet skal stå, og siden må aldrig hentes forfra, aldrig få fejlfladen og aldrig efterlade energida_boot_igen.
cat > "$MAAL/startkort.html" <<'SKEOF'
<!doctype html><meta charset="utf-8"><body style="margin:0"><script>
var f = document.createElement("iframe"); f.style.cssText = "border:0;width:1440px;height:900px"; f.src = "index-sele.html?selekode=STARTKORTSELE2026"; document.body.appendChild(f);
var t0 = Date.now(), frisk = false, fejl = false, kort = false, igen = null, n = 0;
var iv = setInterval(function () {
  try { var w = f.contentWindow, d = w.document; n++;
    if (/[?&]frisk=/.test(w.location.search)) frisk = true;
    var l = d.getElementById("appLoader"); if (l && l.getAttribute("data-fejl") === "1" && w.getComputedStyle(l).display !== "none") fejl = true;
    kort = /kunne ikke åbne/i.test((d.body && d.body.innerText) || "");
    try { igen = w.sessionStorage.getItem("energida_boot_igen"); } catch (e) {}
  } catch (e) {}
  if (Date.now() - t0 > 30000) { clearInterval(iv);
    var u = []; if (frisk) u.push("siden blev hentet forfra (?frisk=)"); if (fejl) u.push("fejlfladen »Appen kunne ikke starte« blev vist"); if (!kort) u.push("kortet »Kunne ikke åbne« stod ikke fremme"); if (igen) u.push("energida_boot_igen stod tilbage");
    console.log(u.length ? "SELE STARTKORT FEJL: " + u.join(" · ") + " (" + n + " målinger)" : "SELE STARTKORT OK: kortet »Kunne ikke åbne« står i 30 sek. uden genindlæsning og uden fejlflade (" + n + " målinger)"); }
}, 200);
</script>
SKEOF
RAASK=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=1480,940 --virtual-time-budget=45000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/startkort.html" 2>&1)
UDSKO=$(echo "$RAASK" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE STARTKORT')
echo "${UDSKO:-SELE STARTKORT FEJL: ingen maaling fra chromium}"
echo "$UDSKO" | grep -q "SELE STARTKORT OK" || HERO_OK=0
# EN LANGSOM TELEFON STARTER APPEN UDEN GENINDLAESNING (fejltraaden 16/12 for Le Chef — MAALT i rigtig tid med CPU'en sat 16 gange ned: menuen efter 10,6 sek., siden efter 13,3; startvagten
# fyrede efter 9 sek. midt i opstarten, hentede siden forfra og endte i fejlfladen — paa alle versioner). tjek_bootstrup.py starter appen i mellemtilstandenes sele (husk-stubben, data, 200 ms svartid) med CPU'en sat 16 gange ned fra foerste oejeblik paa 1440:
# appen kommer frem uden ?frisk=, uden vagtens aarsag og uden fejlflade. Faldt paa 3741, bestaar med hjerteslaget i startvagten. Koerer kun paa Macen (GitHubs maskine er langsom i forvejen).
if [ -z "${GITHUB_ACTIONS:-}" ] && node -e "if(typeof WebSocket==='undefined')process.exit(1)" 2>/dev/null; then
  UDBS=$(CHROME="$C" python3 "$ROD/tools/sikkerhedschefen/tjek_bootstrup.py" "$ROD" --bredde 1440 2>&1 | grep -a 'SELE BOOTSTRUP' | tail -1)
  echo "${UDBS:-SELE BOOTSTRUP FEJL 1440: ingen maaling}"
  echo "$UDBS" | grep -q "SELE BOOTSTRUP OK 1440" || HERO_OK=0
fi
# FORBEREDELSEN TAGER UNDER 70 % AF 3741'S TID VED 16 GANGE NED (fejltraaden 16/12 for Le Chef, vej A — HAK 1440 paa GitHub: Brief <-> Kalender og browserens Tilbage/Frem froes 440–590 ms;
# MAALT i CPU-profilen: forberedelsen af den nye side tvang 7–10 omregninger af hele siden, hver 30–100 ms pga. husets :has()-regler). tjek_hakforb.py koerer hakjaegerens scener paa 1440 med
# CPU'en sat 16 gange ned, efter at appen er startet, og maaler den samlede tid i skHoldForbered. Faldt paa 3741 3/3 (4970–5148 ms), bestaar med vej A 3/3 (3025–3130). Kun Macen.
if [ -z "${GITHUB_ACTIONS:-}" ] && node -e "if(typeof WebSocket==='undefined')process.exit(1)" 2>/dev/null; then
  UDHF=$(CHROME="$C" python3 "$ROD/tools/sikkerhedschefen/tjek_hakforb.py" "$ROD" 2>&1 | grep -a 'SELE HAKFORB16' | tail -1)
  echo "${UDHF:-SELE HAKFORB16 FEJL 1440: ingen maaling}"
  echo "$UDHF" | grep -q "SELE HAKFORB16 OK 1440" || HERO_OK=0
fi
# HTML, BODY OG .CONTENT SOEGER KUN I DERES BOERN (fejltraaden 16/12 for Le Chef, vej B, :has() med > — HAK 1440: MAALT med Chromes selector-
# statistik under hakjaegerens scener ved CPU 16x: html:has(body…), body:has(#dagensKort), body:has(#isRum .is3), .content:has(#screen3…)
# m.fl. soegte i alle ~5.700 elementer, hver gang body fik en ny klasse = hvert skaermskift). tjek_hasbarn.py laeser CSS'en: hver :has()
# paa html/body/.content skal vaere :has(> …); #briefRail og #hcHost er undtaget med vilje. Under et sekund, ingen Chrome, koerer ogsaa paa
# GitHub. Faldt paa 3741 (27 regler), bestaar efter vej B; stilen er ens i 50 tilstande og skaermbillederne identiske med 3741.
UDHB=$(python3 "$ROD/tools/sikkerhedschefen/tjek_hasbarn.py" "$ROD" 2>&1 | grep -a 'SELE HASBARN' | tail -1)
echo "${UDHB:-SELE HASBARN FEJL: ingen maaling}"
echo "$UDHB" | grep -q "SELE HASBARN OK" || HERO_OK=0
# PORTENS RESULTAT SKRIVES VED GROEN OG ROED (Le Chef 14/12): to EXIT-traps — den sidste erstattede skriveren, saa port_resultat aldrig blev skrevet efter en rigtig maaling.
# tjek_portslut.py koerer porten med proevekrogen PORT_PROEVE_SLUT=0 og =1 og en tom resultatmappe: exitkoden foeres igennem, og filen siger GROEN hhv. ROED. Modproevet: faldt paa 8ac1f468 (intet skrevet).
UDPS=$(CHROME="$C" python3 "$ROD/tools/sikkerhedschefen/tjek_portslut.py" "$ROD" 2>&1 | grep -a "SELE PORTSLUT")
echo "${UDPS:-SELE PORTSLUT FEJL: ingen maaling}"
echo "$UDPS" | grep -q "SELE PORTSLUT OK" || HERO_OK=0
# MELLEMTILSTANDE I PORTEN (Ida 22/11: »GRUNDIGT gennemgår at alle klik på siden går naturligt og der ikke kommer alle de forstyrrende elementer«, sikkerhedschefens loefte 57):
# et klik giver ÉT skift. tjek_mellemtilstande.py filmer i RIGTIG tid (realtid.mjs) menuen, Forsiden, hver popup, briefen, moedesiden, lektionen og Backstage paa 390 og 1440
# og navngiver tre slags brud: forskydning · blink · ufaerdigt indhold. Et fund taeller foerst, naar det er set i to koersler. Kendte fund (mt-grundlinje.json) vises, men vaelter ikke porten;
# et NYT fund vaelter den. Samme Node-krav som hakjaegeren: er Node for gammel, siges det hoejt, og tjekket springes over — det staar ALDRIG som bestaaet uden at vaere koert.
if ! node -e "if(typeof WebSocket==='undefined')process.exit(1)" 2>/dev/null; then UDMT="SELE MELLEMTILSTANDE IKKE MAALT: Node $(node -v 2>/dev/null) har ingen WebSocket — maales lokalt foer udrulning"; [ -n "${GITHUB_ACTIONS:-}" ] && echo "::notice title=Mellemtilstande ikke målt::Node uden WebSocket"; else
UDMT=$(CHROME="$C" python3 -c "
import sys; sys.path.insert(0, sys.argv[1] + '/tools/sikkerhedschefen')
import tjek_mellemtilstande as t
fejl = ikke = kendte = 0
for r in t.koer(sys.argv[1]):
    if r.tilstand == 'FEJLET': fejl += 1; print('SELE MELLEMTILSTANDE FEJL: ' + r.navn + ' · ' + r.detalje)
    elif r.tilstand != 'BESTÅET': ikke += 1; print('SELE MELLEMTILSTANDE IKKE TESTET: ' + r.navn + ((' · ' + r.detalje) if r.detalje else ''))
    elif r.detalje: kendte += 1
print(('SELE MELLEMTILSTANDE OK: ingen nye mellemtilstande paa 390 og 1440 (scener med kendte fund: %d · scener ikke testet: %d)' % (kendte, ikke)) if not fejl else 'SELE MELLEMTILSTANDE FEJL: %d scener med nye fund' % fejl)
" "$ROD" 2>&1); fi
echo "$UDMT"
echo "$UDMT" | grep -q "SELE MELLEMTILSTANDE OK\|SELE MELLEMTILSTANDE IKKE MAALT" || HERO_OK=0
# BRIEFEN I RIGTIG TID (v3430, Idas fund 22/11: »bjælken og tilbageknappen i briefen må ikke gå ud over faktaboksen« · »ved skift fra overblikket til fang dem ser jeg ikke mindre end 2 spøgelsesider«):
# brief-rt.py maaler paa 1280 og 1440 i RIGTIG tid, at Tilbage, bjaelken og faktaboksen flugter med aaben OG sammenklappet menu (body.nav-smal), at »Tilføj« ses under faktaboksen,
# og at hvert trinskift (trinnet, Næste, Skriv · Optag · Post) er ÉT skift. Samme Node-krav som hakjaegeren; paa GitHub (Node 20) siges det hoejt og springes over.
if ! node -e "if(typeof WebSocket==='undefined')process.exit(1)" 2>/dev/null; then UDRT="SELE BRIEFRT IKKE MAALT: Node $(node -v 2>/dev/null) har ingen WebSocket — maales lokalt foer udrulning"; else
UDRT=$(CHROME="$C" python3 "$ROD/tools/designlaas/brief-rt.py" "$ROD" 2>&1); fi
echo "$UDRT"
if echo "$UDRT" | grep -q "SELE BRIEFRT FEJL"; then HERO_OK=0; fi
echo "$UDRT" | grep -q "SELE BRIEFRT OK 1280" && echo "$UDRT" | grep -q "SELE BRIEFRT OK 1440" || echo "$UDRT" | grep -q "SELE BRIEFRT IKKE MAALT" || HERO_OK=0
# STIEN I MELLEMBREDDEN (Ida 19/11: »hvordan er det MULIGT at jeg kan finde denne sti???«): mellem 761 og 899 px (iPad paa hoejkant, smalt vindue) gjaldt hverken telefonens
# eller computerens sti-regel. Her maales kalenderen og briefen som kunde paa 768 og 834 px: intet synligt led i stien (Hjem / Content kalenderen / …) og ingen »/«.
KS=$(python3 -c "import urllib.parse;print(urllib.parse.quote('setTimeout(function(){try{dagensKortLuk()}catch(e){} [8,7].forEach(function(t){});var n=[].filter.call(document.querySelectorAll(\".navsti-led,.navsti-nu,.navsti-skil\"),function(e){var r=e.getBoundingClientRect(),c=getComputedStyle(e);return r.width>0&&r.height>0&&c.display!==\"none\"&&c.visibility!==\"hidden\"&&parseFloat(c.opacity)>0.05});console.log(n.length?\"SELE STI FEJL: \"+innerWidth+\" px viser stien: \"+n.map(function(e){return e.innerText.trim()}).join(\" \"):\"SELE STI OK \"+innerWidth)},2500)'))")
STI_OK=1
for SB in 768 834; do
  RAAS=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$((SB+40)),1000 --virtual-time-budget=20000 --enable-logging=stderr --v=0 --screenshot="$MAAL/sti-$SB.png" "http://127.0.0.1:$PORT/sele.html?vis=kunde&fil=index-sele.html%3Fselekode%3DHINGES2026&tab=8&bred=$SB&hoej=940&kode=$KS" 2>&1)
  UDS=$(echo "$RAAS" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE STI')
  echo "${UDS:-SELE STI FEJL: ingen maaling paa $SB}"
  echo "$UDS" | grep -q "SELE STI OK" || STI_OK=0
done
[ "$STI_OK" = "1" ] || HERO_OK=0
# KUNDEREJSEN PUNKT 1 (v3438, Ida 22/11: »stod siden stadig på “Opretter …”«): »Opret profil« paa siden fra adgangsmailen skal aabne appen, sige fejlen efter 15 sek., og et ubrugt link til en ANDEN mail
# maa aldrig aabne den konto, browseren i forvejen er logget ind paa (sikkerhedskontraktens §8, signup/invitation). probe-opret.js, 9 proever, login efterlignet. v3446: noeglen bruges ikke uden et menneske, og forsiden ses ikke foer profilen.
KOP=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1]).read()))" "$ROD/tools/designlaas/probe-opret.js")
RAAO=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=1480,1000 --virtual-time-budget=90000 --enable-logging=stderr --v=0 --screenshot="$MAAL/opret.png" "http://127.0.0.1:$PORT/sele.html?vis=kunde&fil=index-sele.html%3Fselekode%3DHINGES2026&bred=1440&hoej=940&kode=$KOP" 2>&1)
UDO=$(echo "$RAAO" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE OPRET')
echo "${UDO:-SELE OPRET FEJL: ingen maaling}"
echo "$UDO" | grep -q "SELE OPRET OK" || HERO_OK=0
# HVER STATUS, CRM VISER, KAN REDIGERES (spaerre for fejlen 8/12: kundekoder uden valgt status viste det indbyggede ord »Kunde«, som ikke staar under »Redigér egenskaber«). probe-crmstatus.js, Backstage 1440.
KCS=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1]).read()))" "$ROD/tools/designlaas/probe-crmstatus.js")
RAACR=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=1480,1000 --virtual-time-budget=40000 --enable-logging=stderr --v=0 --screenshot="$MAAL/crmstatus.png" "http://127.0.0.1:$PORT/sele.html?vis=dash&side=overblik&fil=index-sele.html&bred=1440&hoej=940&kode=$KCS" 2>&1)
UDCR=$(echo "$RAACR" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE CRMSTATUS')
echo "${UDCR:-SELE CRMSTATUS FEJL: ingen maaling}"
echo "$UDCR" | grep -q "SELE CRMSTATUS OK" || HERO_OK=0
# ALLE KUNDER FAAR KUNDEMAILS (Ida 10/12: »hvorfor bliver nye kunder ikke tilmeldt nyhedsbrev?«): probe-allekunder.js, Backstage 1440 — en kunde med kode og mail staar paa »Alle kunder« i Mails, ikke paa nyhedsbrevet, og taelles ikke som koeb. Basen stubbet. Faldt paa 8d61d901, bestaar efter.
KAK=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1]).read()))" "$ROD/tools/designlaas/probe-allekunder.js")
RAAAK=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=1480,1000 --virtual-time-budget=40000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/sele.html?vis=dash&side=overblik&fil=index-sele.html&bred=1440&hoej=940&kode=$KAK" 2>&1)
UDAK=$(echo "$RAAAK" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE ALLEKUNDER')
echo "${UDAK:-SELE ALLEKUNDER FEJL: ingen maaling}"
echo "$UDAK" | grep -q "SELE ALLEKUNDER OK" || HERO_OK=0
# TAGS SKRIVES DIREKTE I CRM-CELLEN, OGSAA PAA KUNDER MED KODE (Ida 10/12: »her skal jeg kunne skrive tag direkte ligesom ved status«). probe-crmtags.js, Backstage 1440: klik i Tags aabner »Tilføj tag«, ikke kunden; tagget staar i cellen. Faldt paa 8d61d901, bestaar efter.
KCT=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1]).read()))" "$ROD/tools/designlaas/probe-crmtags.js")
RAACT=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=1480,1000 --virtual-time-budget=40000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/sele.html?vis=dash&side=overblik&fil=index-sele.html&bred=1440&hoej=940&kode=$KCT" 2>&1)
UDCT=$(echo "$RAACT" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE CRMTAGS')
echo "${UDCT:-SELE CRMTAGS FEJL: ingen maaling}"
echo "$UDCT" | grep -q "SELE CRMTAGS OK" || HERO_OK=0
# HVEM TAELLER PAA BACKSTAGES HJEM (v3439, Ida 22/11: »men INGEN you got this kunder skal kunne have sæt contentmøde på deres crm« · »og hvorfor synkroniseres køb ikke?!?!«):
# en YOU GOT THIS-kundes side har 0 × »contentmøde«, en kode uden opsaetning aabner aldrig kundesiden, og slettede koder og testkoeb staar i 0 fliser (probe-hjemtaeller.js).
KHT=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1]).read()))" "$ROD/tools/designlaas/probe-hjemtaeller.js")
RAAH=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=1480,1000 --virtual-time-budget=40000 --enable-logging=stderr --v=0 --screenshot="$MAAL/hjemtaeller.png" "http://127.0.0.1:$PORT/sele.html?vis=dash&side=overblik&fil=index-sele.html&bred=1440&hoej=940&kode=$KHT" 2>&1)
UDH=$(echo "$RAAH" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE HJEMTAELLER')
echo "${UDH:-SELE HJEMTAELLER FEJL: ingen maaling}"
echo "$UDH" | grep -q "SELE HJEMTAELLER OK" || HERO_OK=0
# »GODT NYT« ER VAEK FRA HJEM (Ida 9/12: »fjern dette godt nyt, da det alligevel ike synkroniseres«): en kunde, der har set et helt modul i dag, giver ingen »Godt nyt«-raekke, og »Nye koeb siden i gaar« staar der stadig (probe-godtnyt.js).
KGN=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1]).read()))" "$ROD/tools/designlaas/probe-godtnyt.js")
RAAGN=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=1480,1000 --virtual-time-budget=40000 --enable-logging=stderr --v=0 --screenshot="$MAAL/godtnyt.png" "http://127.0.0.1:$PORT/sele.html?vis=dash&side=overblik&fil=index-sele.html&bred=1440&hoej=940&kode=$KGN" 2>&1)
UDGN=$(echo "$RAAGN" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE GODTNYT')
echo "${UDGN:-SELE GODTNYT FEJL: ingen maaling}"
echo "$UDGN" | grep -q "SELE GODTNYT OK" || HERO_OK=0
# INGEN TEKST UD OVER SIN FLISE PAA BACKSTAGES HJEM (spaerre for fejlen rettet i 3527; Idas ordre 8/12 »hver fejl lukkes med en spaerre«): probe-hjemflisetekst.js maaler hver synlig teksts egne bokse
# mod den naermeste flises kant paa 390, 1024, 1280 og 1440 og saar den lange undertekst fra 3527 i talfliserne.
KHF=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1]).read()))" "$ROD/tools/designlaas/probe-hjemflisetekst.js")
for HFB in "390 844" "1024 800" "1280 800" "1440 940"; do
  set -- $HFB
  RAAHF=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=40000 --enable-logging=stderr --v=0 --screenshot="$MAAL/hjemflisetekst-$1.png" "http://127.0.0.1:$PORT/sele.html?vis=dash&side=overblik&fil=index-sele.html&bred=$1&hoej=$2&kode=$KHF" 2>&1)
  UDHF=$(echo "$RAAHF" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE HJEMFLISETEKST')
  echo "${UDHF:-SELE HJEMFLISETEKST FEJL $1: ingen maaling}"
  echo "$UDHF" | grep -q "SELE HJEMFLISETEKST OK $1" || HERO_OK=0
done
# DE FASTGJORTE CHIPS PAA BACKSTAGES HJEM STAAR PAA EEN RAEKKE MED SWIPE (Ida 9/12 med billede fra telefonen: »Mine fastgjorte chips skal staa paa en raekke saa jeg kan swipe
# mellem dem saa de kun fylder 1 raekke«): probe-hjemchips.js fastgoer otte kunder og maaler paa 390, at alle chips staar paa samme linje, at raekken ruller sidelaens,
# at siden selv ikke goer, og at den sidste chip kan swipes ind og rammes; paa 1440 staar den samme chip-raekke (ingen fliser med naal paa Hjem, Idas ord 9/12).
KHC=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1]).read()))" "$ROD/tools/designlaas/probe-hjemchips.js")
for HCB in "390 844" "1440 940"; do
  set -- $HCB
  RAAHC=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=40000 --enable-logging=stderr --v=0 --screenshot="$MAAL/hjemchips-$1.png" "http://127.0.0.1:$PORT/sele.html?vis=dash&side=overblik&fil=index-sele.html&bred=$1&hoej=$2&kode=$KHC" 2>&1)
  UDHC=$(echo "$RAAHC" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE HJEMCHIPS')
  echo "${UDHC:-SELE HJEMCHIPS FEJL $1: ingen maaling}"
  echo "$UDHC" | grep -q "SELE HJEMCHIPS OK $1" || HERO_OK=0
done
# BRANCHECHIP (Le Chef 12/12, set paa live 3647 paa 390: »Bank, forsikring, revisor, ejendomsmægler og bilforhandler« stak ud over skaermen i profilen og velkomsten):
# probe-branchechip.js aabner begge steder, fagene vaelges, og maaler hver chip inden for skaermen, inden for sin raekke og med teksten inde i chippen.
# Modproevet: faldt paa 3647 paa 390 (profilen 35–426 af 390, velkomsten -1–391), bestaar med rettelsen paa 390 og 1440.
KBC=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1]).read()))" "$ROD/tools/designlaas/probe-branchechip.js")
for BCB in "390 844" "1440 940"; do
  set -- $BCB
  RAABC=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=40000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/sele.html?vis=kunde&fil=index-sele.html%3Fselekode%3DHINGES2026&bred=$1&hoej=$2&kode=$KBC" 2>&1)
  UDBC=$(echo "$RAABC" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE BRANCHECHIP')
  echo "[$1] ${UDBC:-SELE BRANCHECHIP FEJL: ingen maaling}"
  echo "$UDBC" | grep -q "SELE BRANCHECHIP OK" || HERO_OK=0
done
# MENUAFSTAND (FEJL 15/12, Ida paa live 3709: »jeg vil ikke se forskellige afstande her i højden i menuen«): pilen ved Værktøjskassen gjorde punktet 54 px hoejt mod 42.
# probe-menuafstand.js tegner kundens sidemenu (1440) og Mere-menuen (390) for kursus i modul 2 og 7, kursus med alt aabent, Content Planner / SoMe med forloeb (rejsen laast og aaben) og kunden som den er:
# alle synlige naboer har samme hoejde og samme afstand (±1 px). Modproevet: faldt paa 3710 (5781eb5d) paa 1440 (Værktøjskassen 54 px), bestaar med rettelsen.
KMA=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1], encoding='utf-8').read()))" "$ROD/tools/designlaas/probe-menuafstand.js")
for PMA in "390 844" "1440 940"; do
  set -- $PMA
  RAAMA=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=40000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/sele.html?vis=kunde&fil=index-sele.html%3Fselekode%3DHINGES2026&bred=$1&hoej=$2&kode=$KMA" 2>&1)
  UDMA=$(echo "$RAAMA" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE MENUAFSTAND')
  echo "${UDMA:-SELE MENUAFSTAND FEJL $1: ingen maaling}"
  echo "$UDMA" | grep -q "SELE MENUAFSTAND OK $1" || HERO_OK=0
done
# FARVEKORTET AABENT UDEN FARVE SPAERRER DEN ROEDE KNAP I 2.4 (fejltraaden 16/12, brugertestene af Modul 2: Birgit kunne paa 1440 markere 2.4 faerdig, mens farvekortet for »Lavede mad« stod aabent uden farve).
# probe-m2farve.js: kort aabent paa en aktivitet uden farve = knappen graa (computer) eller skjult (telefon) og intet markeres; kort paa en aktivitet med farve og lukket kort = knappen virker (Idas regel 14/12). 390 og 1440. Modproevet: faldt paa 3752 (a406e2b6), bestaar med k24KortUdenFarve.
KM2FA=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1], encoding='utf-8').read()))" "$ROD/tools/designlaas/probe-m2farve.js")
for M2FAB in "390 844" "1440 940"; do
  set -- $M2FAB
  RAAM2FA=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=300000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/sele.html?vis=kunde&fil=index-sele.html%3Fselekode%3DHINGES2026&bred=$1&hoej=$2&kode=$KM2FA" 2>&1)
  UDM2FA=$(echo "$RAAM2FA" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE M2FARVE')
  echo "${UDM2FA:-SELE M2FARVE FEJL $1: ingen maaling}"
  echo "$UDM2FA" | grep -q "SELE M2FARVE OK $1" || HERO_OK=0
done
# FARVEKORTET I 2.4 BRUGER IDAS EGNE FARVEORD (fejltraaden 16/12, ekstern test af Modul 2, QA16: introen sagde »Roed: Aktiviteten tog din energi«, kortet »draenede dig for energi«).
# probe-m2farveord.js: med Idas Studio-tekst (ret_ind) staar kortets tre linjer ordret som hendes; uden den kodens ord som foer. 390 og 1440. Modproevet: faldt paa 3752 (a406e2b6), bestaar med kontoBesk.
KM2FO=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1], encoding='utf-8').read()))" "$ROD/tools/designlaas/probe-m2farveord.js")
for M2FOB in "390 844" "1440 940"; do
  set -- $M2FOB
  RAAM2FO=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=300000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/sele.html?vis=kunde&fil=index-sele.html%3Fselekode%3DHINGES2026&bred=$1&hoej=$2&kode=$KM2FO" 2>&1)
  UDM2FO=$(echo "$RAAM2FO" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE M2FARVEORD')
  echo "${UDM2FO:-SELE M2FARVEORD FEJL $1: ingen maaling}"
  echo "$UDM2FO" | grep -q "SELE M2FARVEORD OK $1" || HERO_OK=0
done
# K24HAK (Ida 15/12 via Le Chef: »ikke en rød ramme … men så bliver der bare sat et flueben … et energida flueben … det med cirklen«): farvekortet i skemaet med kontakten K24_HAK_TIL tændt —
# grå ramme om alle tre fliser, husets 24 px enkeltvalgs-cirkel (tom grå / rød med hvidt flueben), intet tyndt rødt ✓. Modproevet: faldt paa aa614a25, bestaar med bygningen.
KKH=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1], encoding='utf-8').read()))" "$ROD/tools/designlaas/probe-k24hak.js")
for PKH in "390 844" "1440 940"; do
  set -- $PKH
  RAAKH=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=40000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/sele.html?vis=kunde&fil=index-sele.html%3Fselekode%3DHINGES2026&bred=$1&hoej=$2&kode=$KKH" 2>&1)
  UDKH=$(echo "$RAAKH" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE K24HAK')
  echo "${UDKH:-SELE K24HAK FEJL $1: ingen maaling}"
  echo "$UDKH" | grep -q "SELE K24HAK OK $1" || HERO_OK=0
done
# ET TRYK RAMMER KNAPPEN (v3447, Ida 23/11: briefens top reagerede ikke paa telefon — »Tilbage«s usynlige trykfelt daekkede Skriv/Optag/Post, status, prikkerne og blyanten).
# probe-brieftop.js spoerger browseren, hvad der ligger i hver knaps midte (elementFromPoint), paa 390 og 1440 i en aaben brief.
KBT=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1]).read()))" "$ROD/tools/designlaas/probe-brieftop.js")
for BTB in "390 844" "1440 940"; do
  set -- $BTB
  RAABT=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=40000 --enable-logging=stderr --v=0 --screenshot="$MAAL/brieftop-$1.png" "http://127.0.0.1:$PORT/sele.html?vis=kunde&fil=index-sele.html%3Fselekode%3DHINGES2026&bred=$1&hoej=$2&kode=$KBT" 2>&1)
  UDBT=$(echo "$RAABT" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE BRIEFTOP')
  echo "${UDBT:-SELE BRIEFTOP FEJL $1: ingen maaling}"
  echo "$UDBT" | grep -q "SELE BRIEFTOP OK $1" || HERO_OK=0
done
# HVERT AFSNIT PAA BACKSTAGES HJEM STAAR I EN RAMME (spaerre for fejlen 8/12; Ida 7/12: »lav tydelige baggrundsfliser paa mit admin dashboard«; laas 8/12): probe-hjemrammer.js, 390 og 1440. »Tilfoej to-do« har ingen mikrofon.
KHR=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1]).read()))" "$ROD/tools/designlaas/probe-hjemrammer.js")
for HRB in "390 844" "1440 940"; do
  set -- $HRB
  RAAHR=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=40000 --enable-logging=stderr --v=0 --screenshot="$MAAL/hjemrammer-$1.png" "http://127.0.0.1:$PORT/sele.html?vis=dash&side=overblik&fil=index-sele.html&bred=$1&hoej=$2&kode=$KHR" 2>&1)
  UDHR=$(echo "$RAAHR" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE HJEMRAMMER')
  echo "${UDHR:-SELE HJEMRAMMER FEJL $1: ingen maaling}"
  echo "$UDHR" | grep -q "SELE HJEMRAMMER OK $1" || HERO_OK=0
done
# DET NYE HJEM I BACKSTAGE (Ida 12/12 via Le Chef, SLUKKET bag HJ_NY_TIL; proben taender den selv): handle-raekkefoelgen, hvide fliser, Udvikling fastgoeres/tilfoejes/faar frist i kalenderen/klares til Lavet, hold og traek huskes. probe-hjemny.js, 390 og 1440.
KHNY=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1]).read()))" "$ROD/tools/designlaas/probe-hjemny.js")
for HNYB in "390 844" "1440 940"; do
  set -- $HNYB
  RAAHNY=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=40000 --enable-logging=stderr --v=0 --screenshot="$MAAL/hjemny-$1.png" "http://127.0.0.1:$PORT/sele.html?vis=dash&side=overblik&fil=index-sele.html&bred=$1&hoej=$2&kode=$KHNY" 2>&1)
  UDHNY=$(echo "$RAAHNY" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE HJEMNY')
  echo "${UDHNY:-SELE HJEMNY FEJL $1: ingen maaling}"
  echo "$UDHNY" | grep -q "SELE HJEMNY OK $1" || HERO_OK=0
done
# DATO VED STATUSSKIFT I CRM (Ida 14/12 via Le Chef, SLUKKET bag CRMDATO_TAENDT; proben taender den selv): datoen staar paa i dag i Status-boksen og paa kortet, gemmes i crm_statusdatoer,
# kan rettes, staar efter genindlaesning; skift fra tabellen giver en ny linje, samme status ingen. Slukket ses intet. probe-crmdato.js (huskende stub, intet rigtigt gemmes), 390 og 1440.
KCRMD=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1]).read()))" "$ROD/tools/designlaas/probe-crmdato.js")
for CRDB in "390 844" "1440 940"; do
  set -- $CRDB
  RAACRD=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=60000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/sele.html?vis=dash&fil=index-sele.html&bred=$1&hoej=$2&kode=$KCRMD" 2>&1)
  UDCRD=$(echo "$RAACRD" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE CRMDATO' | grep -v statusvalg)
  echo "${UDCRD:-SELE CRMDATO FEJL $1: ingen maaling}"
  echo "$UDCRD" | grep -q "SELE CRMDATO OK $1" || HERO_OK=0
done
# KUNDENS INDSTILLINGER (spaerre for fejlen 8/12, Idas billeder: »Ingen logins« paa en brugt kode, popup i stedet for rullemenu, for stor side). probe-kundeindst.js, Backstage 390 og 1440.
KKIN=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1]).read()))" "$ROD/tools/designlaas/probe-kundeindst.js")
for KINM in "390 844" "1440 940"; do
  KINB=${KINM% *}; KINH=${KINM#* }
  RAAKIN=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=1480,1000 --virtual-time-budget=45000 --enable-logging=stderr --v=0 --screenshot="$MAAL/kundeindst-$KINB.png" "http://127.0.0.1:$PORT/sele.html?vis=dash&side=overblik&fil=index-sele.html&bred=$KINB&hoej=$KINH&kode=$KKIN" 2>&1)
  UDKIN=$(echo "$RAAKIN" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE KUNDEINDST')
  echo "${UDKIN:-SELE KUNDEINDST FEJL $KINB: ingen maaling}"
  echo "$UDKIN" | grep -q "SELE KUNDEINDST OK $KINB" || HERO_OK=0
done
# HVEM DER VAR INDE, OG HVAD DE LAVEDE (Ida 8/12 om flisen »Aktive kunder lige nu« paa Backstages Hjem: »jeg vil have en flise med hvad kunden lavede derinde ... og vigtigst vil jeg kunne klikke paa kunden«).
# probe-indehvad.js, Backstage paa 390 og 1440, med den huskende base: en raekke pr. person med virksomhed, tid og det, hun lavede; kundens egne ord staar der aldrig; raekken aabner kundens side.
KIH=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1]).read()))" "$ROD/tools/designlaas/probe-indehvad.js")
cp "$MAAL/sb-stub.js" "$MAAL/sb-stub.js.foer-indehvad" && cp "$ROD/tools/sikkerhedschefen/lag2/husk-stub.js" "$MAAL/sb-stub.js"
for IHB in "390 844" "1440 940"; do
  set -- $IHB
  RAAIH=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=40000 --enable-logging=stderr --v=0 --screenshot="$MAAL/indehvad-$1.png" "http://127.0.0.1:$PORT/sele.html?vis=dash&side=overblik&fil=index-sele.html&bred=$1&hoej=$2&kode=$KIH" 2>&1)
  UDIH=$(echo "$RAAIH" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE INDEHVAD')
  echo "${UDIH:-SELE INDEHVAD FEJL $1: ingen maaling}"
  echo "$UDIH" | grep -q "SELE INDEHVAD OK $1" || HERO_OK=0
done
cp "$MAAL/sb-stub.js.foer-indehvad" "$MAAL/sb-stub.js"
# PINSTAB (Ida 15/12 kl. ca. 10.30: »mine genveje er fjernet fra forsiden??« · klik »Fastgjorte på Backstage«): probe-pinstab.js, Backstage paa 390 og 1440 med den huskende base og Idas raekker kunde_pins/side_pins:
# basen kommer for sent (sb = null et sekund) eller svarer langsomt med fejl → de fastgjorte genveje staar paa Hjem bagefter; et fastgør-klik, mens basen ikke svarer, skriver intet og ændrer ikke listen; med basen skrives de gamle punkter + det nye.
# Modproevet: faldt paa 3699 (5 fund paa 390 og 1440), bestaar med rettelsen (9 tjek).
KPST=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1], encoding='utf-8').read()))" "$ROD/tools/designlaas/probe-pinstab.js")
cp "$MAAL/sb-stub.js" "$MAAL/sb-stub.js.foer-pinstab" && cp "$ROD/tools/sikkerhedschefen/lag2/husk-stub.js" "$MAAL/sb-stub.js"
for PSTB in "390 844" "1440 940"; do
  set -- $PSTB
  RAAPST=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=120000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/sele.html?vis=dash&side=overblik&fil=index-sele.html&bred=$1&hoej=$2&kode=$KPST" 2>&1)
  UDPST=$(echo "$RAAPST" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE PINSTAB')
  echo "${UDPST:-SELE PINSTAB FEJL $1: ingen maaling}"
  echo "$UDPST" | grep -q "SELE PINSTAB OK $1" || HERO_OK=0
done
cp "$MAAL/sb-stub.js.foer-pinstab" "$MAAL/sb-stub.js"
# HJFANER (Ida 15/12 kl. 14.0x via Le Chef: »faner i den ene to do boks« · to-do i højre spalte under Aktive kunder, Køb i dag og Kapløbet under I dag): probe-hjfaner.js, Backstages Hjem paa 390 og 1440 med prøvedata:
# slukket er Hjem urørt; tændt står I dag og Køb i dag i venstre spalte, Aktive kunder og ÉN flise med fanerne To-do og Udvikling i højre; fanen Udvikling har rullemenu, felt og mikrofon; på telefonen står fanerne lige under I dag.
# Modproevet: faldt paa 3703 (ingen fliseboks paa 390 og 1440), bestaar med bygningen (18 + 14 tjek).
KHFN=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1], encoding='utf-8').read()))" "$ROD/tools/designlaas/probe-hjfaner.js")
for PHFN in "390 844" "1440 940"; do
  set -- $PHFN
  RAAHFN=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=40000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/sele.html?vis=dash&side=overblik&fil=index-sele.html&bred=$1&hoej=$2&kode=$KHFN" 2>&1)
  UDHFN=$(echo "$RAAHFN" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE HJFANER')
  echo "${UDHFN:-SELE HJFANER FEJL $1: ingen maaling}"
  echo "$UDHFN" | grep -q "SELE HJFANER OK $1" || HERO_OK=0
done
# UDVNYESTE (Ida 23/12 via Le Chef: »To-do bliver som nu. Kun Udvikling får nyeste øverst.«): probe-udvnyeste.js, Backstages Hjem paa 390 og 1440 med prøvedata —
# fanen Udvikling: punkter med frist først efter frist, punkter uden frist med det nyeste øverst; et lige tilføjet punkt står øverst under fristerne. To-do er uændret (v2705).
KUNY=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1], encoding='utf-8').read()))" "$ROD/tools/designlaas/probe-udvnyeste.js")
for PUNY in "390 844" "1440 940"; do
  set -- $PUNY
  RAAUNY=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=40000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/sele.html?vis=dash&side=overblik&fil=index-sele.html&bred=$1&hoej=$2&kode=$KUNY" 2>&1)
  UDUNY=$(echo "$RAAUNY" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE UDVNYESTE')
  echo "${UDUNY:-SELE UDVNYESTE FEJL $1: ingen maaling}"
  echo "$UDUNY" | grep -q "SELE UDVNYESTE OK [0-9]* $1" || HERO_OK=0
done
# »ENERGIDAS IDEBANK« ER ET VALG I TOEM HOVEDET I BACKSTAGE (Ida 9/12, klik »ja, byg det«): probe-toemegbank.js gaar vejen som Ida med den huskende base paa 390 og 1440 —
# valget staar een gang, arket gemmer, praecis een ny KLADDE (udgivet = false) i energida_idebank, kvitteringen vises, og intet skrives i cs_ideer.
KTE=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1]).read()))" "$ROD/tools/designlaas/probe-toemegbank.js")
cp "$MAAL/sb-stub.js" "$MAAL/sb-stub.js.foer-toemegbank" && cp "$ROD/tools/sikkerhedschefen/lag2/husk-stub.js" "$MAAL/sb-stub.js"
for TEB in "390 844" "1440 940"; do
  set -- $TEB
  RAATE=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=40000 --enable-logging=stderr --v=0 --screenshot="$MAAL/toemegbank-$1.png" "http://127.0.0.1:$PORT/sele.html?vis=dash&side=overblik&fil=index-sele.html&bred=$1&hoej=$2&kode=$KTE" 2>&1)
  UDTE=$(echo "$RAATE" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE TOEMEGBANK')
  echo "${UDTE:-SELE TOEMEGBANK FEJL $1: ingen maaling}"
  echo "$UDTE" | grep -q "SELE TOEMEGBANK OK $1" || HERO_OK=0
done
cp "$MAAL/sb-stub.js.foer-toemegbank" "$MAAL/sb-stub.js"
# SLETTET ER SLETTET · IDEER TIL MANUS (Ida 10/12: »igår slettede jeg disse - hvorfor er de kommet tilbage??«): probe-ideer-slettet.js spiller to browsere med den huskende base paa 390 og 1440 —
# en slettet ide maa ikke komme tilbage fra en gammel kopi i browseren, en base, der allerede har faaet den tilbage, renses, og en ny ide, der kun ligger i browseren, bevares. Modproevet: faldt paa 6ea09cc med 5 fund.
KIS=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1]).read()))" "$ROD/tools/designlaas/probe-ideer-slettet.js")
cp "$MAAL/sb-stub.js" "$MAAL/sb-stub.js.foer-ideerslettet" && cp "$ROD/tools/sikkerhedschefen/lag2/husk-stub.js" "$MAAL/sb-stub.js"
for ISB in "390 844" "1440 940"; do
  set -- $ISB
  RAAIS=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=60000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/sele.html?vis=dash&side=overblik&fil=index-sele.html&bred=$1&hoej=$2&kode=$KIS" 2>&1)
  UDIS=$(echo "$RAAIS" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE IDEERSLETTET' | tail -2)
  echo "${UDIS:-SELE IDEERSLETTET FEJL $1: ingen maaling}"
  echo "$UDIS" | grep -q "SELE IDEERSLETTET OK $1" || HERO_OK=0
done
cp "$MAAL/sb-stub.js.foer-ideerslettet" "$MAAL/sb-stub.js"
# LINKCHIP (REN FEJL, byggetråden 27/12, målt på live 4019): i Studios »Idéer til manus« blev et link delt i chip og løs rest (»…NTVt« + »MjA0«), fordi ordskilleren fra 15/12 skilte inde i adressen.
# probe-linkchip.js: ét link = én chip med hele adressen, ingen løs rest, »Ret idéen« viser adressen uændret, og ordskilleren virker stadig uden for adresser. Faldt på 4019 (390 og 1440).
KLC=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1], encoding='utf-8').read()))" "$ROD/tools/designlaas/probe-linkchip.js")
for LCB in "390 844" "1440 940"; do
  set -- $LCB
  RAALC=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=30000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/sele.html?vis=dash&side=overblik&fil=index-sele.html&bred=$1&hoej=$2&kode=$KLC" 2>&1)
  UDLC=$(echo "$RAALC" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE LINKCHIP')
  echo "${UDLC:-SELE LINKCHIP FEJL $1: ingen maaling}"
  echo "$UDLC" | grep -q "SELE LINKCHIP OK $1$" || HERO_OK=0
done
# EN GAMMEL FANE SKRIVER ALDRIG EN NYERE PLACERING VAEK · IDEER TIL MANUS (Ida 14/12 kl. 21.50: »nu har jeg lige flyttet en ide til manus til modul 4 og den kommer ikke frem under modul 4???«):
# probe-manusflet.js spiller to faner med den huskende base paa 390 og 1440 — en flytning i den anden fane bliver ved et gem i den gamle, Energida Studio henter listen igen,
# fanens egen flytning vinder, en slettet ide kommer ikke tilbage, og en ny fra den anden fane bevares. Modproevet: faldt paa 593f2fdc (3682) med 1 fund paa hver bredde.
KMF=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1]).read()))" "$ROD/tools/designlaas/probe-manusflet.js")
cp "$MAAL/sb-stub.js" "$MAAL/sb-stub.js.foer-manusflet" && cp "$ROD/tools/sikkerhedschefen/lag2/husk-stub.js" "$MAAL/sb-stub.js"
for MFB in "390 844" "1440 940"; do
  set -- $MFB
  RAAMF=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=60000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/sele.html?vis=dash&side=overblik&fil=index-sele.html&bred=$1&hoej=$2&kode=$KMF" 2>&1)
  UDMF=$(echo "$RAAMF" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE MANUSFLET' | tail -2)
  echo "${UDMF:-SELE MANUSFLET FEJL $1: ingen maaling}"
  echo "$UDMF" | grep -q "SELE MANUSFLET OK $1" || HERO_OK=0
done
cp "$MAAL/sb-stub.js.foer-manusflet" "$MAAL/sb-stub.js"
# KUNDEMAILS (Ida 28/12: »de mails jeg ser i studio på kundens profil skal KUN være dem kunden har fået ikke mig!«): afsnittet »Mails« på kundens profil viser kun mails, kunden selv har fået,
# aldrig Idas egne beskeder (aktiveret, køb, status, ugerapport, fejl). probe-kundemails.js, Backstage paa 390, 1200 og 1440 med den huskende base.
KKM=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1]).read()))" "$ROD/tools/designlaas/probe-kundemails.js")
cp "$MAAL/sb-stub.js" "$MAAL/sb-stub.js.foer-kundemails" && cp "$ROD/tools/sikkerhedschefen/lag2/husk-stub.js" "$MAAL/sb-stub.js"
for STB in "390 844" "1200 900" "1440 940"; do
  set -- $STB
  RAAKM=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=40000 --enable-logging=stderr --v=0 --screenshot="$MAAL/kundemails-$1.png" "http://127.0.0.1:$PORT/sele.html?vis=dash&side=overblik&fil=index-sele.html&bred=$1&hoej=$2&kode=$KKM" 2>&1)
  UDKM=$(echo "$RAAKM" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE KUNDEMAILS')
  echo "${UDKM:-SELE KUNDEMAILS FEJL $1: ingen maaling}"
  echo "$UDKM" | grep -q "SELE KUNDEMAILS OK $1" || HERO_OK=0
done
mv "$MAAL/sb-stub.js.foer-kundemails" "$MAAL/sb-stub.js"
# STARTET, IKKE BARE 0 (v3462, Ida 24/11 med Avantis kort: »han er igang med modul 0 men jeg ikke kan se han har set nogle lektioner«): en kode med aabnede, men ikke faerdige lektioner
# (lektion_visdage uden lektion_set_) staar som »0 af 5 faerdige · 1 startet« med »Sidst: Startede paa lektion 0.1 · i dag kl. …«. probe-startet.js, Backstage paa 390 og 1440.
KST=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1]).read()))" "$ROD/tools/designlaas/probe-startet.js")
cp "$MAAL/sb-stub.js" "$MAAL/sb-stub.js.foer-startet" && cp "$ROD/tools/sikkerhedschefen/lag2/husk-stub.js" "$MAAL/sb-stub.js"   # prøven saar data: den huskende base, som sikkerhedschefens lag 2 — portens egen base husker ikke indsatte raekker (v3462)
for STB in "390 844" "1440 940"; do
  set -- $STB
  RAAST=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=40000 --enable-logging=stderr --v=0 --screenshot="$MAAL/startet-$1.png" "http://127.0.0.1:$PORT/sele.html?vis=dash&side=overblik&fil=index-sele.html&bred=$1&hoej=$2&kode=$KST" 2>&1)
  UDST2=$(echo "$RAAST" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE STARTET')
  echo "${UDST2:-SELE STARTET FEJL $1: ingen maaling}"
  echo "$UDST2" | grep -q "SELE STARTET OK $1" || HERO_OK=0
done
mv "$MAAL/sb-stub.js.foer-startet" "$MAAL/sb-stub.js"
# UGEBS (REN FEJL, Idas »Ja, ud nu« 23/12 til at fjerne ugenummeret helt, via Le Chef; UGEHERO 28/12 »Ja, sæt det tilbage«: kun heroens datolinje maa have det): ingen » · Uge N« paa Backstages Hjem uden for heroen, »Se alle« uden versaler,
# og rullemenuen i »Det skal goeres« siger kun datoerne i naeste uge. probe-ugebs.js, Backstage og kundens forside paa 390 og 1440.
KUB=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1]).read()))" "$ROD/tools/designlaas/probe-ugebs.js")
for UB in "390 844 dash" "1440 940 dash" "390 844 kunde" "1440 940 kunde"; do
  set -- $UB
  UBQ="vis=dash&side=overblik&fil=index-sele.html"; [ "$3" = "kunde" ] && UBQ="vis=kunde&fil=index-sele.html%3Fselekode%3DHINGES2026"
  RAAUB=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=60000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/sele.html?$UBQ&bred=$1&hoej=$2&kode=$KUB" 2>&1)
  UDUB=$(echo "$RAAUB" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE UGEBS')
  echo "${UDUB:-SELE UGEBS FEJL $1: ingen maaling ($3)}" | sed "s/^/[$3 $1] /" | cut -c1-600
  echo "$UDUB" | grep -q "SELE UGEBS OK $1" || HERO_OK=0
done
# INGEN VERSALER PAA KUNDENS SIDE I BACKSTAGE (REN FEJL, laast 11/12 · Ida 23/12 via Le Chef med billede af »STJERNER OG FEEDBACK«): afsnitsnavne og talfliser uden
# text-transform og spatiering, og »Stjerner og feedback« staar over flisen (laast 22/12). probe-versalks.js med den huskende base, Backstage paa 390 og 1440.
KVK=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1]).read()))" "$ROD/tools/designlaas/probe-versalks.js")
cp "$MAAL/sb-stub.js" "$MAAL/sb-stub.js.foer-versalks" && cp "$ROD/tools/sikkerhedschefen/lag2/husk-stub.js" "$MAAL/sb-stub.js"
for VK in "390 844" "1440 940"; do
  set -- $VK
  RAAVK=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=40000 --enable-logging=stderr --v=0 --screenshot="$MAAL/versalks-$1.png" "http://127.0.0.1:$PORT/sele.html?vis=dash&side=overblik&fil=index-sele.html&bred=$1&hoej=$2&kode=$KVK" 2>&1)
  UDVK=$(echo "$RAAVK" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE VERSALKS')
  echo "${UDVK:-SELE VERSALKS FEJL $1: ingen maaling}"
  echo "$UDVK" | grep -q "SELE VERSALKS OK $1" || HERO_OK=0
done
mv "$MAAL/sb-stub.js.foer-versalks" "$MAAL/sb-stub.js"
# CRM's SOEGEFELT ER EEN PILLE, OG E-MAILEN STAAR I LISTEN (spaerre for fejlen 8/12, Idas billede: hvid kasse oven paa den graa pille, naar hun skriver). probe-crmsoeg.js, Backstage 390 og 1440.
KCSG=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1]).read()))" "$ROD/tools/designlaas/probe-crmsoeg.js")
for CSGM in "390 844" "1440 940"; do
  CSGB=${CSGM% *}; CSGH=${CSGM#* }
  RAACSG=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=1480,1000 --virtual-time-budget=40000 --enable-logging=stderr --v=0 --screenshot="$MAAL/crmsoeg-$CSGB.png" "http://127.0.0.1:$PORT/sele.html?vis=dash&side=overblik&fil=index-sele.html&bred=$CSGB&hoej=$CSGH&kode=$KCSG" 2>&1)
  UDCSG=$(echo "$RAACSG" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE CRMSOEG')
  echo "${UDCSG:-SELE CRMSOEG FEJL $CSGB: ingen maaling}"
  echo "$UDCSG" | grep -q "SELE CRMSOEG OK $CSGB" || HERO_OK=0
done
# CRM · skift visning uden at flytte data.
KCOV=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1]).read()))" "$ROD/tools/designlaas/probe-crmoverblik.js")
for COVM in "390 844" "1440 940"; do
  COVB=${COVM% *}; COVH=${COVM#* }
  RAACOV=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=1480,1000 --virtual-time-budget=40000 --enable-logging=stderr --v=0 --screenshot="$MAAL/crmoverblik-$COVB.png" "http://127.0.0.1:$PORT/sele.html?vis=dash&side=overblik&fil=index-sele.html&bred=$COVB&hoej=$COVH&kode=$KCOV" 2>&1)
  UDCOV=$(echo "$RAACOV" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE CRMOVERBLIK')
  echo "${UDCOV:-SELE CRMOVERBLIK FEJL $COVB: ingen maaling}"
  echo "$UDCOV" | grep -q "SELE CRMOVERBLIK OK $COVB" || HERO_OK=0
done
# TILBAGE FRA EN KUNDE VISER SAMME SOEGNING I CRM (Ida 8/12). probe-crmtilbage.js, Backstage 1440.
KCTB=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1]).read()))" "$ROD/tools/designlaas/probe-crmtilbage.js")
RAACTB=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=1480,1000 --virtual-time-budget=45000 --enable-logging=stderr --v=0 --screenshot="$MAAL/crmtilbage.png" "http://127.0.0.1:$PORT/sele.html?vis=dash&side=overblik&fil=index-sele.html&bred=1440&hoej=940&kode=$KCTB" 2>&1)
UDCTB=$(echo "$RAACTB" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE CRMTILBAGE')
echo "${UDCTB:-SELE CRMTILBAGE FEJL: ingen maaling}"
echo "$UDCTB" | grep -q "SELE CRMTILBAGE OK" || HERO_OK=0
# MENUENS SOEGNING FINDER DE SAMME KUNDER SOM CRM (spaerre for fejlen 8/12, Idas billede: »Ingenting matcher „Ida live test“ endnu«). probe-menusoeg.js, Backstage 1440.
KMSG=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1]).read()))" "$ROD/tools/designlaas/probe-menusoeg.js")
RAAMSG=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=1480,1000 --virtual-time-budget=45000 --enable-logging=stderr --v=0 --screenshot="$MAAL/menusoeg.png" "http://127.0.0.1:$PORT/sele.html?vis=dash&side=overblik&fil=index-sele.html&bred=1440&hoej=940&kode=$KMSG" 2>&1)
UDMSG=$(echo "$RAAMSG" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE MENUSOEG')
echo "${UDMSG:-SELE MENUSOEG FEJL: ingen maaling}"
echo "$UDMSG" | grep -q "SELE MENUSOEG OK" || HERO_OK=0
# EN AFTALE PAA HJEM AABNER AFTALEN (v3463, Ida 24/11: »naar jeg klikker paa personalebriefen for at skrive noter kommer jeg ikke til aftalen men ind paa mit crm?«): Backstage › Hjem,
# probe-aftale.js paa 390 og 1440: en kommende aftale (ogsaa uden tid) aabner aftalens ark med Referat, »I dag« goer det samme, et contentmoede aabner kundens side med markoeren i »Noter til naeste moede«, og Luk foerer tilbage til Hjem.
KAF=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1]).read()))" "$ROD/tools/designlaas/probe-aftale.js")
cp "$MAAL/sb-stub.js" "$MAAL/sb-stub.js.foer-aftale" && cp "$ROD/tools/sikkerhedschefen/lag2/husk-stub.js" "$MAAL/sb-stub.js"   # prøven saar aftaler: den huskende base (v3463)
for AFB in "390 844" "1440 940"; do
  set -- $AFB
  RAAAF=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=60000 --enable-logging=stderr --v=0 --screenshot="$MAAL/aftale-$1.png" "http://127.0.0.1:$PORT/sele.html?vis=dash&side=overblik&fil=index-sele.html&bred=$1&hoej=$2&kode=$KAF" 2>&1)
  UDAF=$(echo "$RAAAF" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE AFTALE')
  echo "${UDAF:-SELE AFTALE FEJL $1: ingen maaling}"
  echo "$UDAF" | grep -q "SELE AFTALE OK $1" || HERO_OK=0
done
mv "$MAAL/sb-stub.js.foer-aftale" "$MAAL/sb-stub.js"
# EN NY KUNDE KOM IKKE VIDERE PAA »VAELG DIN ADGANGSKODE« (v3464, Mia 24/11: »Linket er udloebet«, selv om linket var brugt faa sekunder foer): probe-kode.js paa 390 og 1440 som kunde.
# Sessionen fornyes og gemningen proeves én gang til; fejlen siger ikke »linket er udloebet« om en session; knappen »Send et nyt link« staar i SAMME boks, 12 over Naeste; den raa fejl logges til Idas fejlliste; andre fejl proeves ikke igen.
KKO=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1]).read()))" "$ROD/tools/designlaas/probe-kode.js")
for KOB in "390 844" "1440 940"; do
  set -- $KOB
  RAAKO=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=60000 --enable-logging=stderr --v=0 --screenshot="$MAAL/kode-$1.png" "http://127.0.0.1:$PORT/sele.html?vis=kunde&fil=index-sele.html%3Fselekode%3DHINGES2026&bred=$1&hoej=$2&kode=$KKO" 2>&1)
  UDKO=$(echo "$RAAKO" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE KODE')
  echo "${UDKO:-SELE KODE FEJL $1: ingen maaling}"
  echo "$UDKO" | grep -q "SELE KODE OK $1" || HERO_OK=0
done
# TO-DO-POPUPPEN ER LILLE (spaerre for fejlen 8/12, Ida: »den er ALT for stor og bred. Fjern microfpnen her«). probe-todopopup.js, Backstage 390 og 1440.
KTDP=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1]).read()))" "$ROD/tools/designlaas/probe-todopopup.js")
for TDPM in "390 844" "1440 940"; do
  TDPB=${TDPM% *}; TDPH=${TDPM#* }
  RAATDP=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=1480,1000 --virtual-time-budget=45000 --enable-logging=stderr --v=0 --screenshot="$MAAL/todopopup-$TDPB.png" "http://127.0.0.1:$PORT/sele.html?vis=dash&side=overblik&fil=index-sele.html&bred=$TDPB&hoej=$TDPH&kode=$KTDP" 2>&1)
  UDTDP=$(echo "$RAATDP" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE TODOPOPUP')
  echo "${UDTDP:-SELE TODOPOPUP FEJL $TDPB: ingen maaling}"
  echo "$UDTDP" | grep -q "SELE TODOPOPUP OK $TDPB" || HERO_OK=0
done
# OPTAGEDAGEN I ENERGIDA STUDIO (v3465, Ida 24/11: »Jeg skal til at optage flere moduler de kommende dage …« · »1. Optaget · Naeste lektion, 2. Status paa modulsiden, 5–7. Ryddeligere prompter og video«):
# probe-studio.js paa 390 og 1440 med den huskende base: Optaget · Naeste lektion (status skrives, naeste klar lektion aabner, ingen naeste → Optaget · Luk), statusord paa modulsiden,
# en Luk-knap, toppen vaek under afspilning, 3-2-1 med nummer og navn, og videoen under linket.
KSTU=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1]).read()))" "$ROD/tools/designlaas/probe-studio.js")
cp "$MAAL/sb-stub.js" "$MAAL/sb-stub.js.foer-studio" && cp "$ROD/tools/sikkerhedschefen/lag2/husk-stub.js" "$MAAL/sb-stub.js"   # proeven saar data: den huskende base (v3465)
for STUB in "390 844" "1440 940"; do
  set -- $STUB
  RAASTU=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=60000 --enable-logging=stderr --v=0 --screenshot="$MAAL/studio-$1.png" "http://127.0.0.1:$PORT/sele.html?vis=dash&side=overblik&fil=index-sele.html&bred=$1&hoej=$2&kode=$KSTU" 2>&1)
  UDSTU=$(echo "$RAASTU" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE STUDIO')
  echo "${UDSTU:-SELE STUDIO FEJL $1: ingen maaling}"
  echo "$UDSTU" | grep -q "SELE STUDIO OK $1" || HERO_OK=0
done
mv "$MAAL/sb-stub.js.foer-studio" "$MAAL/sb-stub.js"
# INTET PLUS OVEN I EN FLISE (Ida 14/12: »hvad laver plusset her i lektionsflisen?«): probe-lekplus.js paa 390 og 1440 med den huskende base (afsnittet saetter den selv) — Studio › Modul 2 med en aaben
# lektionsflise: ingen knap i flisen oven i hovedet eller ud over kanten, hoejst eet plus paa siden og intet i en flise, »Tilfoej materiale« aabner filvaelgeren. Faldt paa 3662 (3 fund), bestaar efter.
KLPL=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1]).read()))" "$ROD/tools/designlaas/probe-lekplus.js")
cp "$MAAL/sb-stub.js" "$MAAL/sb-stub.js.foer-lekplus" && cp "$ROD/tools/sikkerhedschefen/lag2/husk-stub.js" "$MAAL/sb-stub.js"   # afsnittet saetter SELV den huskende base (14/12: laant fra STUDIO faldt LEKPLUS i hurtigsporets design-5, run 49251729162)
for LPB in "390 844" "1440 940"; do
  set -- $LPB
  RAALPL=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=60000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/sele.html?vis=dash&fil=index-sele.html&bred=$1&hoej=$2&kode=$KLPL" 2>&1)
  UDLPL=$(echo "$RAALPL" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE LEKPLUS')
  echo "${UDLPL:-SELE LEKPLUS FEJL $1: ingen maaling}"
  echo "$UDLPL" | grep -q "SELE LEKPLUS OK $1" || HERO_OK=0
done
mv "$MAAL/sb-stub.js.foer-lekplus" "$MAAL/sb-stub.js"
# HEALTH COACH AABNER ET DASHBOARD MED MAPPEN »KLIENTER« (Ida 8/12). probe-hcdash.js, Backstage 390 og 1440.
KHCD=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1]).read()))" "$ROD/tools/designlaas/probe-hcdash.js")
for HCDM in "390 844" "1440 940"; do
  HCDB=${HCDM% *}; HCDH=${HCDM#* }
  RAAHCD=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=1480,1000 --virtual-time-budget=45000 --enable-logging=stderr --v=0 --screenshot="$MAAL/hcdash-$HCDB.png" "http://127.0.0.1:$PORT/sele.html?vis=dash&side=overblik&fil=index-sele.html&bred=$HCDB&hoej=$HCDH&kode=$KHCD" 2>&1)
  UDHCD=$(echo "$RAAHCD" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE HCDASH')
  echo "${UDHCD:-SELE HCDASH FEJL $HCDB: ingen maaling}"
  echo "$UDHCD" | grep -q "SELE HCDASH OK $HCDB" || HERO_OK=0
done
# PRIVATPERSON (v3466, Ida 24/11, Mia skrev »Ingen« i virksomhedsfeltet: »burde vi have en - jeg er her som privatperson« → »Ja, alle fire dele«): probe-privat.js som kunde paa 390 og 1440 med den huskende base
# (privat forvalgt fra koebet · valget midt i guiden goer navnet til personens og springer branche, afdelinger og ansatte over uden at naevneren skifter · fortryd · privat: true gemmes i kundens oplysninger).
# Kundekortet (maerket »Privatperson« og »Om <fornavn>«) maales i probe-startet.js (Backstage).
KPR=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1]).read()))" "$ROD/tools/designlaas/probe-privat.js")
cp "$MAAL/sb-stub.js" "$MAAL/sb-stub.js.foer-privat" && cp "$ROD/tools/sikkerhedschefen/lag2/husk-stub.js" "$MAAL/sb-stub.js"   # proeven saar data: den huskende base (v3466)
for PRB in "390 844" "1440 940"; do
  set -- $PRB
  RAAPR=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=60000 --enable-logging=stderr --v=0 --screenshot="$MAAL/privat-$1.png" "http://127.0.0.1:$PORT/sele.html?vis=kunde&fil=index-sele.html%3Fselekode%3DHINGES2026&bred=$1&hoej=$2&kode=$KPR" 2>&1)
  UDPR=$(echo "$RAAPR" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE PRIVAT')
  echo "${UDPR:-SELE PRIVAT FEJL $1: ingen maaling}"
  echo "$UDPR" | grep -q "SELE PRIVAT OK $1" || HERO_OK=0
done
mv "$MAAL/sb-stub.js.foer-privat" "$MAAL/sb-stub.js"
# DE LANGE VALG I »NYT OPSLAG« STAAR 12 FRA HINANDEN (v3467, Ida 24/11: »Ja, 12 som knapperne« — undtagelsen fra 12-laasen er fjernet): probe-chips.js som kunde paa 390 og 1440 med den huskende base.
KCH=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1]).read()))" "$ROD/tools/designlaas/probe-chips.js")
cp "$MAAL/sb-stub.js" "$MAAL/sb-stub.js.foer-chips" && cp "$ROD/tools/sikkerhedschefen/lag2/husk-stub.js" "$MAAL/sb-stub.js"   # proeven aabner arket med data: den huskende base (v3467)
for CHB in "390 844" "1440 940"; do
  set -- $CHB
  RAACH=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=40000 --enable-logging=stderr --v=0 --screenshot="$MAAL/chips-$1.png" "http://127.0.0.1:$PORT/sele.html?vis=kunde&fil=index-sele.html%3Fselekode%3DHINGES2026&bred=$1&hoej=$2&kode=$KCH" 2>&1)
  UDCH=$(echo "$RAACH" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE CHIPS')
  echo "${UDCH:-SELE CHIPS FEJL $1: ingen maaling}"
  echo "$UDCH" | grep -q "SELE CHIPS OK $1" || HERO_OK=0
done
mv "$MAAL/sb-stub.js.foer-chips" "$MAAL/sb-stub.js"
# MOEDESIDENS CHIPS STAAR PAA EEN LINJE (HAARD 2/11, fejltraaden 9/12): probe-moedechips.js som kunde paa 390 og 1440 — moedesiden og moedeforloebet: chiprækken brydes aldrig, hver chip viser hele teksten, flisen gaar aldrig ud over skaermen, og siden rulles ikke vandret. Modproevet: faldt paa 6ea09cc (raekken brydes) og paa den foerste rettelse (278 px ud over skaermen paa 390).
KMC=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1]).read()))" "$ROD/tools/designlaas/probe-moedechips.js")
for MCB in "390 844" "1440 940"; do
  set -- $MCB
  RAAMC=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=40000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/sele.html?vis=kunde&fil=index-sele.html%3Fselekode%3DHINGES2026&bred=$1&hoej=$2&kode=$KMC" 2>&1)
  UDMC=$(echo "$RAAMC" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE MOEDECHIPS' | tail -2)
  echo "${UDMC:-SELE MOEDECHIPS FEJL $1: ingen maaling}"
  echo "$UDMC" | grep -q "SELE MOEDECHIPS OK $1" || HERO_OK=0
done
# EN STORY SPOERGES ALDRIG »ER DET POSTET?« (Ida 10/12: »stories skal ALDRIG komme op under er det postet!!!«): probe-storypostet.js som kunde paa 390 og 1440 — en Reel, en med typen Story og en i pladsen Story, alle planlagt i gaar;
# kun Reelen staar i opslagPostetListe og i Indbakken. Modproevet: faldt paa dcdd2134 (3 fund paa begge bredder), bestaar efter.
KSP=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1]).read()))" "$ROD/tools/designlaas/probe-storypostet.js")
for SPB in "390 844" "1440 940"; do
  set -- $SPB
  RAASP=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=40000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/sele.html?vis=kunde&fil=index-sele.html%3Fselekode%3DHINGES2026&bred=$1&hoej=$2&kode=$KSP" 2>&1)
  UDSP=$(echo "$RAASP" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE STORYPOSTET')
  echo "${UDSP:-SELE STORYPOSTET FEJL $1: ingen maaling}"
  echo "$UDSP" | grep -q "SELE STORYPOSTET OK $1" || HERO_OK=0
done
# BUEN UNDER COVERET HAR SIDENS FARVE (Ida 10/12 med billede af Forsiden paa computeren: »seriøst den gamle fejl med baggrunden der skiller??!?!?!?! … hvorfor helvede er der ingen der tjekker det her pis«):
# probe-buefarve.js som kunde paa 390 og 1440 aabner hver side i menuen; har siden cover med den hvide bue, skal buens farve vaere netop den farve, siden har lige under buen. Modproevet: faldt paa dcdd2134 (Forsiden paa 1440: bue #FFF paa side #FAF9F5), bestaar efter rettelsen.
KBF=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1]).read()))" "$ROD/tools/designlaas/probe-buefarve.js")
for BFB in "390 844" "1440 940"; do
  set -- $BFB
  RAABF=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=40000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/sele.html?vis=kunde&fil=index-sele.html%3Fselekode%3DHINGES2026&bred=$1&hoej=$2&kode=$KBF" 2>&1)
  UDBF=$(echo "$RAABF" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE BUEFARVE')
  echo "${UDBF:-SELE BUEFARVE FEJL $1: ingen maaling}"
  echo "$UDBF" | grep -q "SELE BUEFARVE OK $1" || HERO_OK=0
done
# LOEFTE 30 · BRIEFENS »TILBAGE« ER FRI PAA TELEFONEN (10/12): skaermholdet efterlod #screen7 med en fast hoejde (frosset 1244.0625px, laest afrundet 1244.06px som »sidens egen«),
# saa bundmenuens roede plus laa over »Tilbage«. probe-briefhoejde.js: briefen → Forsiden → briefen → Kalenderen → briefen paa 390 og 1440. Faldt paa 2b84c3a1 (2 fund paa 390), bestaar efter.
KBH=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1]).read()))" "$ROD/tools/designlaas/probe-briefhoejde.js")
for BHB in "390 844" "1440 940"; do
  set -- $BHB
  RAABH=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=40000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/sele.html?vis=kunde&fil=index-sele.html%3Fselekode%3DHINGES2026&bred=$1&hoej=$2&kode=$KBH" 2>&1)
  UDBH=$(echo "$RAABH" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE BRIEFHOEJDE')
  echo "${UDBH:-SELE BRIEFHOEJDE FEJL $1: ingen maaling}"
  echo "$UDBH" | grep -q "SELE BRIEFHOEJDE OK $1" || HERO_OK=0
done
# IDA SOM TESTER: INTET STAAR FAERDIGT (Ida 11/12: »det er stadig ikke rette at jeg som tester ikke har alt markeret som done?« · klik »Intet skal stå færdigt«): probe-testerfaerdig.js paa 390 og 1440 —
# ser Ida som kunden, laeses enhedens »set« og »gjort« ikke; kundens egen enhed laeser dem stadig. Faldt paa 2b84c3a1 (2 fund paa begge bredder), bestaar efter.
KTF=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1]).read()))" "$ROD/tools/designlaas/probe-testerfaerdig.js")
for TFB in "390 844" "1440 940"; do
  set -- $TFB
  RAATF=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=30000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/sele.html?vis=kunde&fil=index-sele.html%3Fselekode%3DHINGES2026&bred=$1&hoej=$2&kode=$KTF" 2>&1)
  UDTF=$(echo "$RAATF" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE TESTERFAERDIG')
  echo "${UDTF:-SELE TESTERFAERDIG FEJL $1: ingen maaling}"
  echo "$UDTF" | grep -q "SELE TESTERFAERDIG OK $1" || HERO_OK=0
done
# FREMDRIFTEN BLIVER STAAENDE EFTER GENINDLAESNING (Ida 13/12 kl. ca. 16.15, gentesten af Modul 2 paa IDALIVETEST2026: »8/8 og 100 % … efter genindlaesning 0/8 og 0 %«): probe-fremdrift.js
# paa 390 og 1440 — Modul 2's lektioner gennemfoeres ad kundens vej og laeses igen (kursusHent), som almindelig kunde OG som Ida, der ser som kunden. Huskende stub, intet gemmes. Faldt paa 3656 (b966be33), bestaar efter.
KFR=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1]).read()))" "$ROD/tools/designlaas/probe-fremdrift.js")
for FRB in "390 844" "1440 940"; do
  set -- $FRB
  RAAFR=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=60000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/sele.html?vis=kunde&fil=index-sele.html%3Fselekode%3DHINGES2026&bred=$1&hoej=$2&kode=$KFR" 2>&1)
  UDFR=$(echo "$RAAFR" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE FREMDRIFT')
  echo "${UDFR:-SELE FREMDRIFT FEJL $1: ingen maaling}"
  echo "$UDFR" | grep -q "SELE FREMDRIFT OK $1" || HERO_OK=0
done
# FORSIDEN SYNKRONISERER MED KUNDEN (fejltråden 15/12 for Le Chef — Ida: »Den synkroniserer ikke!!«, Heidi via »Se som kunde« på 3712: Lektion 0.1, 1 af 22, 0 af 8; Kapløbet 1.2).
# probe-fremsynk.js paa 390 og 1440 via sikkerhedschefens tjek_fremsynk.py (samme prøve kører i det natlige Sikkerhedstjek): forsidens gennemførte lektioner og afkrydsede opgaver = Kapløbets
# på koden, som Ida, der ser som kunden, og som kunden selv med rækker under et andet stavet navn. Huskende stub, intet skrives. Faldt paa 3712, bestaar med rettelsen.
UDFS=$(CHROME="$C" python3 "$ROD/tools/sikkerhedschefen/tjek_fremsynk.py" "$ROD" 2>&1); echo "$UDFS" | sed "s/^/SELE FREMSYNK /"
echo "$UDFS" | grep -q -E "^(FEJLET|IKKE)" && HERO_OK=0
echo "$UDFS" | grep -q "^BESTÅET" || HERO_OK=0
# »GEM SOM FAVORIT« SOM KNAP (Ida 11/12 · klik »Ja, læg det ud«): probe-favchip.js paa 390 og 1440 — paa computeren har favoritknappen samme hoejde, kant, baggrund, skrift og farve som »Forrige«,
# og teksten staar i chippen; telefonen beholder hjertet. Faldt slukket (4 fund paa 1440), bestaar taendt.
KFC=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1]).read()))" "$ROD/tools/designlaas/probe-favchip.js")
for FCB in "390 844" "1440 940"; do
  set -- $FCB
  RAAFC=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=30000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/sele.html?vis=kunde&fil=index-sele.html%3Fselekode%3DHINGES2026&bred=$1&hoej=$2&kode=$KFC" 2>&1)
  UDFC=$(echo "$RAAFC" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE FAVCHIP')
  echo "${UDFC:-SELE FAVCHIP FEJL $1: ingen maaling}"
  echo "$UDFC" | grep -q "SELE FAVCHIP OK $1" || HERO_OK=0
done
# OPGAVEN FOERST, NAAR LEKTIONEN ER FAERDIG (Ida 11/12: »det er vigtigt at opgaverne kun kommer frem når kunden har markeret lektionen som færdig« · klik »Ja, læg det ud«): probe-opgfaerdig.js paa 390 og 1440 —
# en lektion med opgave uden flueben har hverken opgaveflise eller pil (ogsaa med »alt aabent«); med flueben har den. Faldt slukket (4 fund paa begge bredder), bestaar taendt.
KOF=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1]).read()))" "$ROD/tools/designlaas/probe-opgfaerdig.js")
for OFB in "390 844" "1440 940"; do
  set -- $OFB
  RAAOF=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=30000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/sele.html?vis=kunde&fil=index-sele.html%3Fselekode%3DHINGES2026&bred=$1&hoej=$2&kode=$KOF" 2>&1)
  UDOF=$(echo "$RAAOF" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE OPGFAERDIG')
  echo "${UDOF:-SELE OPGFAERDIG FEJL $1: ingen maaling}"
  echo "$UDOF" | grep -q "SELE OPGFAERDIG OK $1" || HERO_OK=0
done
# MINE REDSKABER (Le Chefs beslutning 14/12 paa Idas ordre om Energi · Strategi · Resultat, Min notesbog og Kontoudtoget): probe-mineredskaber.js paa 390 og 1440 —
# slukket maaler den, at appen er som foer; med kontakten taendt i proeven maaler den menuen (Min notesbog · Mine redskaber med Energi · Strategi · Resultat, ingen Vaerktoejskasse foer modulet, fire lige brede punkter paa telefonen),
# afdelingerne (hvid, ramme 1px #DEDEDE, dyb skygge, kun manualens farver, ingen versaler), Energis fire redskaber i Idas raekkefoelge, »Laases op i modul N«, Kontoudtoget i kundens farver og »Lav et nyt kontoudtog«.
# Faldt paa live (kontakten findes ikke) og med byttet raekkefoelge og fjernet ramme; bestaar efter. Proeven fejler ogsaa, hvis kontakten staar taendt i koden foer Idas klik.
KMR=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1]).read()))" "$ROD/tools/designlaas/probe-mineredskaber.js")
for MRB in "390 844" "1440 940"; do
  set -- $MRB
  RAAMR=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=60000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/sele.html?vis=kunde&fil=index-sele.html%3Fselekode%3DHINGES2026&bred=$1&hoej=$2&kode=$KMR" 2>&1)
  UDMR=$(echo "$RAAMR" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE MINEREDSKABER')
  echo "${UDMR:-SELE MINEREDSKABER FEJL $1: ingen maaling}"
  echo "$UDMR" | grep -q "SELE MINEREDSKABER OK $1" || HERO_OK=0
done
# MREDFLISE (HASTER, Ida 17/12 paa live 3780: »når jeg klikker på mit shinebarometer - så kommer jeg ind til lektionen!? her skal mit shinebarometer komme op i stedet!??«): hver flise i Mine redskaber aabner ALTID sit redskab, aldrig en lektion,
# ogsaa med tomme data og store grimme data; probe-mredflise.js paa 390 og 1440 (alle fire fliser). Faldt paa 3783 (8 fund), bestaar efter.
KMRF=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1], encoding='utf-8').read()))" "$ROD/tools/designlaas/probe-mredflise.js")
for MRFB in "390 844" "1440 940"; do
  set -- $MRFB
  RAAMRF=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=90000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/sele.html?vis=kunde&fil=index-sele.html%3Fselekode%3DHINGES2026&bred=$1&hoej=$2&kode=$KMRF" 2>&1)
  UDMRF=$(echo "$RAAMRF" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a -E 'SELE MREDFLISE (OK|FEJL)')
  echo "${UDMRF:-SELE MREDFLISE FEJL $1: ingen maaling}" | cut -c1-600
  echo "$UDMRF" | grep -q "SELE MREDFLISE OK $1" || HERO_OK=0
done
# MREDMENU (Ida 17/12: »Mine redskaber skal i menuen have underpunkterne Energi, strategi, resultat«; bygget slukket bag MRED_MENU): slukket som foer; taendt i proeven foldes
# Energi · Strategi · Resultat som Forloebet (pil synlig og drejet), det aktive afsnit er det eneste markerede, et tryk ruller til afsnittet, fliserne har modulets navn; probe-mredmenu.js paa 390 (Mere) og 1440 (sidemenu).
KMRM=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1], encoding='utf-8').read()))" "$ROD/tools/designlaas/probe-mredmenu.js")
for MRMB in "390 844" "1440 940"; do
  set -- $MRMB
  RAAMRM=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=90000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/sele.html?vis=kunde&fil=index-sele.html%3Fselekode%3DHINGES2026&bred=$1&hoej=$2&kode=$KMRM" 2>&1)
  UDMRM=$(echo "$RAAMRM" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a -E 'SELE MREDMENU (OK|FEJL)')
  echo "${UDMRM:-SELE MREDMENU FEJL $1: ingen maaling}" | cut -c1-600
  echo "$UDMRM" | grep -q "SELE MREDMENU OK $1" || HERO_OK=0
done
# MREDKUNYGT (REN FEJL, Ida 22/12: »min kunde Acorns som er I GOT YOU kan se min notesbog og mine redskaber?! Det skal KUN være you got this kunder!!!«): Min notesbog og Mine redskaber
# kun hos YOU GOT THIS og Gratis kursusadgang (ygtHold) — ikke hos Content Planner (ACORNS2026), forløb (HINGES2026) eller forløb med lektionsadgang; probe-mredkunygt.js paa 390 (Mere og Profil) og 1440 (sidemenu).
KMKY=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1], encoding='utf-8').read()))" "$ROD/tools/designlaas/probe-mredkunygt.js")
for MKYB in "390 844" "1440 940"; do
  set -- $MKYB
  RAAMKY=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=90000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/sele.html?vis=kunde&fil=index-sele.html%3Fselekode%3DHINGES2026&bred=$1&hoej=$2&kode=$KMKY" 2>&1)
  UDMKY=$(echo "$RAAMKY" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a -E 'SELE MREDKUNYGT (OK|FEJL)')
  echo "${UDMKY:-SELE MREDKUNYGT FEJL $1: ingen maaling}" | cut -c1-600
  echo "$UDMKY" | grep -q "SELE MREDKUNYGT OK $1" || HERO_OK=0
done
# PRISWGT (REN FEJL, Idas klik 22/12: »29.500 kr.« er prisen for WE GOT THIS, som på hjemmesiden): ingen 24.995 nogen steder, og hver pris ved WE GOT THIS er 29.500 (probe-priswgt.py, uden browser).
UDPW=$(python3 "$ROD/tools/designlaas/probe-priswgt.py" "$ROD/index.html" "$ROD/SD/index.html" 2>&1)
echo "$UDPW" | cut -c1-600
echo "$UDPW" | grep -q "^SELE PRISWGT OK" || HERO_OK=0
# KTRED (Ida 17/12 via Le Chef: »du skal slet ikke bruge rød, gul og grøn til noget som helst andet, end når man skal farvelægge kontoudtoget … et redskab, man kan vende tilbage til og vælge en ny dag …
# tidligere kontoudtog over i siden, helt enkelt«; bygget slukket bag KTRED): slukket som foer; taendt i proeven: »Ny dag« oeverst er den eneste roede knap, én dag i 2.3's kalender, farven vaelges i aktivitetens kort
# og skrives paa posten i 2.3's svar (gamle 2.4-farver gaar aldrig tabt), ingen talfliser/timer, roed/gul/groen kun paa aktiviteterne, »Gem ændringer« under dagen, »Tidligere kontoudtog« i siden (390: under),
# begge veje med lektion 2.4, 40 dage og lange ord uden vandret rul. probe-ktred.js paa 390 og 1440.
KKTR=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1], encoding='utf-8').read()))" "$ROD/tools/designlaas/probe-ktred.js")
for KTRB in "390 844" "1440 940"; do
  set -- $KTRB
  RAAKTR=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=90000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/sele.html?vis=kunde&fil=index-sele.html%3Fselekode%3DHINGES2026&bred=$1&hoej=$2&kode=$KKTR" 2>&1)
  UDKTR=$(echo "$RAAKTR" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a -E 'SELE KTRED (OK|FEJL)')
  echo "${UDKTR:-SELE KTRED FEJL $1: ingen maaling}" | cut -c1-900
  echo "$UDKTR" | grep -q "SELE KTRED OK $1" || HERO_OK=0
done
# MATERIALERNED (Ida 17/12 via Le Chef, ordret: »materialer skal flyttes ned under knapperne!«): »Materialer« paa opgavesiderne staar under knapraekken, ikke i opgavens flise; filflisen kan ses og trykkes. probe-materialerned.js paa 390 og 1440. Faldt paa live 3811.
KMTN=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1], encoding='utf-8').read()))" "$ROD/tools/designlaas/probe-materialerned.js")
for MTNB in "390 844" "1440 940"; do
  set -- $MTNB
  RAAMTN=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=90000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/sele.html?vis=kunde&fil=index-sele.html%3Fselekode%3DHINGES2026&bred=$1&hoej=$2&kode=$KMTN" 2>&1)
  UDMTN=$(echo "$RAAMTN" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a -E 'SELE MATERIALERNED (OK|FEJL)')
  echo "${UDMTN:-SELE MATERIALERNED FEJL $1: ingen maaling}" | cut -c1-900
  echo "$UDMTN" | grep -q "SELE MATERIALERNED OK $1" || HERO_OK=0
done
# HVIDPAAHVID (Ida 17/12, tredje gang: »og havde vi ikke aftalt at alle hvide felter oven på hvide baggrunde skulle have tydelige skygger?«) — APP-DAEKKENDE: probe-hvidpaahvid.js gaar kundens sider igennem paa 390 og 1440 GRÅLÅSEN 23/12: vendt til at kraeve 1 px #DEDEDE + tydelig skygge (laasen 23/12 kl. 13.10 vaelter »aldrig graa ramme«), kontakten GRAARAMME_TIL er taendt 24/12 efter Idas klik.
# (Forsiden, Forløbet, Mine redskaber, Shinebarometret, kontoudtogets fire sider med gemte aktiviteter, opgaverne i Modul 2) og finder hvert hvidt element paa hvid baggrund uden tydelig skygge eller med graa ramme. Feltboks og knapper er undtaget (DESIGNLÅS 17/12).
# Samme proeve kører natligt i Sikkerhedstjekket (loefte 59). Faldt paa 9e46c438 (3811: 47 og 37 fund), bestaar med POPSLOER.
KHPH=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1], encoding='utf-8').read()))" "$ROD/tools/designlaas/probe-hvidpaahvid.js")
for HPHB in "390 844" "1440 940"; do
  set -- $HPHB
  RAAHPH=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=90000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/sele.html?vis=kunde&fil=index-sele.html%3Fselekode%3DHINGES2026&bred=$1&hoej=$2&kode=$KHPH" 2>&1)
  UDHPH=$(echo "$RAAHPH" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a -E 'SELE HVIDPAAHVID (OK|FEJL)')
  echo "${UDHPH:-SELE HVIDPAAHVID FEJL $1: ingen maaling}" | cut -c1-900
  echo "$UDHPH" | grep -q "SELE HVIDPAAHVID OK $1" || HERO_OK=0
done
# KALUGENU (MELLEMTILSTANDE 18/12, eftertjekket hos GitHub paa 3827, 3829 og 3830: »Kalenderen: plusset → Nyt opslag · UFAERDIGT INDHOLD: #kalUgeTlf … efter 41–44 ms«): staar Kalenderen fremme, er ugen tegnet faerdig foer naeste billede; flere kald i samme klik = en tegning. probe-kalugenu.js paa 390 (ugen findes kun paa telefonen). Faldt paa 3834.
KKUN=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1], encoding='utf-8').read()))" "$ROD/tools/designlaas/probe-kalugenu.js")
for KUNB in "390 844"; do
  set -- $KUNB
  RAAKUN=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=90000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/sele.html?vis=kunde&fil=index-sele.html%3Fselekode%3DHINGES2026&bred=$1&hoej=$2&kode=$KKUN" 2>&1)
  UDKUN=$(echo "$RAAKUN" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a -E 'SELE KALUGENU (OK|FEJL)')
  echo "${UDKUN:-SELE KALUGENU FEJL $1: ingen maaling}" | cut -c1-900
  echo "$UDKUN" | grep -q "SELE KALUGENU OK $1" || HERO_OK=0
done
# HAKLOADER loaderen blinker aldrig ved et langsomt skift (REN FEJL 22/12, hakjægeren hos GitHub 3926 og 3929, rigtig-tid-2 »Kalenderen → brief med cover«: »loaderen (markbilledet) blinker i 313–367 ms«; paa Macen paa 3929 vist fra 1069 ms i 377 ms): de 450 ms taelles fra foerste billede med loaderen, ikke fra det oejeblik den saettes paa siden. probe-hakloader.js paa 390 og 1440 — skiftet holdes, siden er blokeret 200 ms foer loaderen males, og slippes skiftet straks efter, ses den stadig i mindst 400 ms. Modproevet: faldt paa live 3929 (240 ms), bestaar.
KHAKL=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1], encoding='utf-8').read()))" "$ROD/tools/designlaas/probe-hakloader.js")
for HAKLB in "390 844" "1440 940"; do
  set -- $HAKLB
  RAAHAKL=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=60000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/sele.html?vis=kunde&fil=index-sele.html%3Fselekode%3DHINGES2026&bred=$1&hoej=$2&kode=$KHAKL" 2>&1)
  UDHAKL=$(echo "$RAAHAKL" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE HAKLOADER')
  echo "${UDHAKL:-SELE HAKLOADER FEJL $1: ingen maaling}"
  echo "$UDHAKL" | grep -q "SELE HAKLOADER OK $1" || HERO_OK=0
done
# POPSLOER (Ida 17/12: »havde vi ikke aftalt at når der var pop up skulle baggrunden blive mørkere?« · hvid på hvid = tydelig skygge · »Vælg aktivitet« som samme liste som »Vælg kategori«): »Hvad lavede du her?« står paa husets sloer,
# kortet har hvid ramme og husets tydelige skygge, aktivitetslisten har kategorilistens raekker, og husets spoergeark staar paa sloer. probe-popsloer.js paa 390 og 1440. Faldt paa live 3811.
KPSL=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1], encoding='utf-8').read()))" "$ROD/tools/designlaas/probe-popsloer.js")
for PSLB in "390 844" "1440 940"; do
  set -- $PSLB
  RAAPSL=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=90000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/sele.html?vis=kunde&fil=index-sele.html%3Fselekode%3DHINGES2026&bred=$1&hoej=$2&kode=$KPSL" 2>&1)
  UDPSL=$(echo "$RAAPSL" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a -E 'SELE POPSLOER (OK|FEJL)')
  echo "${UDPSL:-SELE POPSLOER FEJL $1: ingen maaling}" | cut -c1-900
  echo "$UDPSL" | grep -q "SELE POPSLOER OK $1" || HERO_OK=0
done
# AKTKATSKIFT (Ida via Le Chef 17/12: »Hvis man først har valgt arbejde men det ikke var den rigtige kategori - så kan man ikke gå tilbage«): i »Hvad lavede du her?« kan kunden altid skifte kategori — også med aktivitetslisten foldet ud, efter valgt aktivitet og i Studio som kunde; skiftet nulstiller aktiviteten, listen er den nye kategoris, og Tilføj gemmer under den. 2.3 og Mine redskaber. probe-aktkatskift.js
KAKS=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1], encoding='utf-8').read()))" "$ROD/tools/designlaas/probe-aktkatskift.js")
for AKSB in "390 844" "1440 940"; do
  set -- $AKSB
  RAAAKS=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=90000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/sele.html?vis=kunde&fil=index-sele.html%3Fselekode%3DHINGES2026&bred=$1&hoej=$2&kode=$KAKS" 2>&1)
  UDAKS=$(echo "$RAAAKS" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a -E 'SELE AKTKATSKIFT (OK|FEJL)')
  echo "${UDAKS:-SELE AKTKATSKIFT FEJL $1: ingen maaling}" | cut -c1-900
  echo "$UDAKS" | grep -q "SELE AKTKATSKIFT OK $1" || HERO_OK=0
done
# OPGCLIPS (Ida via Le Chef 17/12; Le Chefs ja til clipsen: streg 1.6, #686868, menuikonernes stoerrelse): opgaver med materialer har en clips i lektionsmenuens flise; opgaver uden har ingen; slukket = ingen clips. probe-opgclips.js
KOCL=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1], encoding='utf-8').read()))" "$ROD/tools/designlaas/probe-opgclips.js")
for OCLB in "390 844" "1440 940"; do
  set -- $OCLB
  RAAOCL=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=90000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/sele.html?vis=kunde&fil=index-sele.html%3Fselekode%3DHINGES2026&bred=$1&hoej=$2&kode=$KOCL" 2>&1)
  UDOCL=$(echo "$RAAOCL" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a -E 'SELE OPGCLIPS (OK|FEJL)')
  echo "${UDOCL:-SELE OPGCLIPS FEJL $1: ingen maaling}" | sed "s/^/[$1] /" | cut -c1-900
  echo "$UDOCL" | grep -q "SELE OPGCLIPS OK [0-9][0-9]* $1:" || { echo "SELE OPGCLIPS FEJL $1: linjen sagde ikke OK med antal og bredde"; HERO_OK=0; }
done
# SBMET (Idas klik 17/12 »Ja, ét svar alle steder«, via Le Chef; bygget slukket bag SBMET): Rykker 1, Rykker 2 og Inkasso er det samme svar i opgaven til 3.2, opgaven til 3.3 og Mit Shinebarometer —
# retter kunden ét sted, viser de to andre steder rettelsen; det nyeste gælder, et urørt felt skrives aldrig i sin egen lektion (et gammelt svar i 3.3 slettes aldrig); en usendt rettelse vinder. probe-sbmet.js paa 390 og 1440.
KSBE=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1], encoding='utf-8').read()))" "$ROD/tools/designlaas/probe-sbmet.js")
for SBEB in "390 844" "1440 940"; do
  set -- $SBEB
  RAASBE=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=90000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/sele.html?vis=kunde&fil=index-sele.html%3Fselekode%3DHINGES2026&bred=$1&hoej=$2&kode=$KSBE" 2>&1)
  UDSBE=$(echo "$RAASBE" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a -E 'SELE SBMET (OK|FEJL)')
  echo "${UDSBE:-SELE SBMET FEJL $1: ingen maaling}" | cut -c1-900
  echo "$UDSBE" | grep -q "SELE SBMET OK $1" || HERO_OK=0
done
# DAGENS KOLONNE HAR LIGE HJOERNER SOM DE ANDRE (Ida 11/12: »der er en fejl på den dag man står på? der er hjørnet rundt?«): probe-idaghjoerne.js paa 390 og 1440 —
# i Contentkalenderens uge har dagens kolonne samme hjoerner som de andre dage. Faldt paa 3610 (16 px mod 0 px), bestaar efter.
KIH=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1]).read()))" "$ROD/tools/designlaas/probe-idaghjoerne.js")
for IHB in "390 844" "1440 940"; do
  set -- $IHB
  RAAIH=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=30000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/sele.html?vis=kunde&fil=index-sele.html%3Fselekode%3DHINGES2026&bred=$1&hoej=$2&kode=$KIH" 2>&1)
  UDIH=$(echo "$RAAIH" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE IDAGHJOERNE')
  echo "${UDIH:-SELE IDAGHJOERNE FEJL $1: ingen maaling}"
  echo "$UDIH" | grep -q "SELE IDAGHJOERNE OK $1" || HERO_OK=0
done
# OPGAVEN AABNER PAA FOERSTE SIDE, OGSAA KONTOUDTOGET I 2.3 (Ida 11/12: »når jeg klikker på opgaven, starter jeg midt inde i opgaven og altså ikke på 1. side af opgaven«): probe-oevside.js paa 390 og 1440 —
# kunden har vaeret paa trin 3; et tryk paa opgaven i menuen aabner trin 1. Faldt paa 2b84c3a1 (trin 3 paa begge bredder), bestaar efter.
KOS=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1]).read()))" "$ROD/tools/designlaas/probe-oevside.js")
for OSB in "390 844" "1440 940"; do
  set -- $OSB
  RAAOS=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=30000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/sele.html?vis=kunde&fil=index-sele.html%3Fselekode%3DHINGES2026&bred=$1&hoej=$2&kode=$KOS" 2>&1)
  UDOS=$(echo "$RAAOS" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE OEVSIDE')
  echo "${UDOS:-SELE OEVSIDE FEJL $1: ingen maaling}"
  echo "$UDOS" | grep -q "SELE OEVSIDE OK $1" || HERO_OK=0
done
# DEN VALGTE DAG I EKSEMPLET ER TYDELIG PAA TELEFONEN (Ida 11/12: »det ligner at alle 3 datoer står over den valgte dag«): probe-eksdag.js paa 390 og 1440 —
# i 2.3's eksempel har kun den valgte datofane appens roede cirkel. Faldt paa 3614 (0 roede), bestaar efter.
KED=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1]).read()))" "$ROD/tools/designlaas/probe-eksdag.js")
for EDB in "390 844" "1440 940"; do
  set -- $EDB
  RAAED=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=40000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/sele.html?vis=kunde&fil=index-sele.html%3Fselekode%3DHINGES2026&bred=$1&hoej=$2&kode=$KED" 2>&1)
  UDED=$(echo "$RAAED" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE EKSDAG')
  echo "${UDED:-SELE EKSDAG FEJL $1: ingen maaling}"
  echo "$UDED" | grep -q "SELE EKSDAG OK $1" || HERO_OK=0
done
# TIMERNE I KONTOUDTOGETS SKEMA STAAR I HUSETS KLOKKESLAET 12,5 GRAA (fejltraaden 16/12, brugertestene af Modul 2: Birgit fandt timerne i 2.3 for smaa, 11 px paa computer og 10 px paa telefon).
# probe-m2kl.js: hver time i skemaet i 2.3 og 2.4 er mindst 12,5 px, graa #686868 (LAAST 2/12), inde i tidsaksen og fri af nabotimen. 390 og 1440. Modproevet: faldt paa 3752 (a406e2b6, 32 fund pr. bredde), bestaar med .kok-kl 12,5.
KM2KL=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1], encoding='utf-8').read()))" "$ROD/tools/designlaas/probe-m2kl.js")
for M2KLB in "390 844" "1440 940"; do
  set -- $M2KLB
  RAAM2KL=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=300000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/sele.html?vis=kunde&fil=index-sele.html%3Fselekode%3DHINGES2026&bred=$1&hoej=$2&kode=$KM2KL" 2>&1)
  UDM2KL=$(echo "$RAAM2KL" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE M2KL ')
  echo "${UDM2KL:-SELE M2KL FEJL $1: ingen maaling}"
  echo "$UDM2KL" | grep -q "SELE M2KL OK $1" || HERO_OK=0
done
# STREGER OGSAA OPPE VED DATOERNE I KONTOUDTOGETS KALENDER (Ida 11/12: »der ikke er opdelinger oppe ved datoerne«): probe-kokstreg.js paa 390 og 1440 —
# i 2.3 (eksemplet og kundens egen kalender) har hver datocelle samme lodrette streg som dagen under. Faldt paa 3614 (6 fund paa 1440), bestaar efter.
KKS=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1]).read()))" "$ROD/tools/designlaas/probe-kokstreg.js")
for KSB in "390 844" "1440 940"; do
  set -- $KSB
  RAAKS=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=40000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/sele.html?vis=kunde&fil=index-sele.html%3Fselekode%3DHINGES2026&bred=$1&hoej=$2&kode=$KKS" 2>&1)
  UDKS=$(echo "$RAAKS" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE KOKSTREG')
  echo "${UDKS:-SELE KOKSTREG FEJL $1: ingen maaling}"
  echo "$UDKS" | grep -q "SELE KOKSTREG OK $1" || HERO_OK=0
done
# SIDEN ER HVID #FFFFFF SOM CONTENTKALENDEREN, OG HVID FLISE PAA HVID HAR SKYGGE (Ida 11/12: »den baggrundsfarve der er på contentkalenderen nu er den der bliver låst på ALLE sider … inkl tydelige skygger«): probe-hvidbund.js som YGT-kunde paa 390 og 1440 —
# Forsidens sidebaggrund (og html) er #FFFFFF, og hver hvid flise paa hvid har skygge. Faldt paa 3619 (#FAF9F5), bestaar efter.
KHB=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1]).read()))" "$ROD/tools/designlaas/probe-hvidbund.js")
for HBB in "390 844" "1440 940"; do
  set -- $HBB
  RAAHB=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=40000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/sele.html?vis=kunde&fil=index-sele.html%3Fselekode%3DHINGES2026&bred=$1&hoej=$2&kode=$KHB" 2>&1)
  UDHB=$(echo "$RAAHB" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE HVIDBUND')
  echo "${UDHB:-SELE HVIDBUND FEJL $1: ingen maaling}"
  echo "$UDHB" | grep -q "SELE HVIDBUND OK $1" || HERO_OK=0
done
# KALENDEREN STARTER VED I DAG PAA TELEFONEN (Ida 12/12: »det første en kunde ser da ikke være 7. dec når vi har d. 12!!«): probe-kalidag.js 390 og 1440. Faldt paa 3626, bestaar efter.
KKI=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1]).read()))" "$ROD/tools/designlaas/probe-kalidag.js")
for KIB in "390 844" "1440 940"; do
  set -- $KIB
  RAAKI=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=40000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/sele.html?vis=kunde&fil=index-sele.html%3Fselekode%3DHINGES2026&bred=$1&hoej=$2&kode=$KKI" 2>&1)
  UDKI=$(echo "$RAAKI" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE KALIDAG')
  echo "${UDKI:-SELE KALIDAG FEJL $1: ingen maaling}"
  echo "$UDKI" | grep -q "SELE KALIDAG OK $1" || HERO_OK=0
done
# EN SKREVET TANKE I 2.5 GAAR ALDRIG TABT (gennemgangen 11/12, fund 1): tanke uden farve + »Jeg goer det senere« staar der igen. Faldt paa 3620, bestaar efter.
# IDAS TEKST I 2.3 OG 2.4 VINDER OVER DE GAMLE STUDIO-RETTELSER (Ida 13/12 kl. ca. 16.15, gentesten af Modul 2: »Introduktionen til 2.3 viser stadig den gamle tekst … Kunden skal se Idas tekst ordret«):
# probe-m2ret.js som kunde paa 390 og 1440 — basens to gamle rettelser (3-3 ret_ind, 3-4 ret_spm) laegges ind, og Idas nye tekst skal staa ordret; en NY Studio-rettelse vinder stadig. Faldt paa 3656 (7 fund), bestaar efter.
KM2RET=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1]).read()))" "$ROD/tools/designlaas/probe-m2ret.js")
for M2RB in "390 844" "1440 940"; do
  set -- $M2RB
  RAAM2RET=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=60000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/sele.html?vis=kunde&fil=index-sele.html%3Fselekode%3DHINGES2026&bred=$1&hoej=$2&kode=$KM2RET" 2>&1)
  UDM2RET=$(echo "$RAAM2RET" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE M2RET')
  echo "${UDM2RET:-SELE M2RET FEJL $1: ingen maaling}"
  echo "$UDM2RET" | grep -q "SELE M2RET OK $1" || HERO_OK=0
done
KUSYNTANKE=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1]).read()))" "$ROD/tools/designlaas/probe-usyntanke.js")
for USYNTANKEB in "390 844" "1440 940"; do
  set -- $USYNTANKEB
  RAAUSYNTANKE=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=40000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/sele.html?vis=kunde&fil=index-sele.html%3Fselekode%3DHINGES2026&bred=$1&hoej=$2&kode=$KUSYNTANKE" 2>&1)
  UDUSYNTANKE=$(echo "$RAAUSYNTANKE" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE USYNTANKE')
  echo "${UDUSYNTANKE:-SELE USYNTANKE FEJL $1: ingen maaling}"
  echo "$UDUSYNTANKE" | grep -q "SELE USYNTANKE OK $1" || HERO_OK=0
done
# »DINE SVAR« VED 2.6 VISER REFLEKSIONEN (fejltraaden 16/12, ekstern test af Modul 2, QA16: oversigten viste de gamle tanker fra foer Tanketurneringen, ikke kundens svar paa refleksionen, noeglen refl).
# probe-m2svar.js: med M2X taendt staar refl i Dine svar ved 2.6 og de gamle tanker ikke; 2.3 staar som foer; overskrifterne i Dine svar uden versaler og spatiering (11/12) og med menuens nummer. 390 og 1440. Modproevet: faldt paa 3752 (a406e2b6), bestaar med ovSvarTekst/ovSvarSpm.
KM2SV=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1], encoding='utf-8').read()))" "$ROD/tools/designlaas/probe-m2svar.js")
for M2SVB in "390 844" "1440 940"; do
  set -- $M2SVB
  RAAM2SV=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=300000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/sele.html?vis=kunde&fil=index-sele.html%3Fselekode%3DHINGES2026&bred=$1&hoej=$2&kode=$KM2SV" 2>&1)
  UDM2SV=$(echo "$RAAM2SV" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE M2SVAR')
  echo "${UDM2SV:-SELE M2SVAR FEJL $1: ingen maaling}"
  echo "$UDM2SV" | grep -q "SELE M2SVAR OK $1" || HERO_OK=0
done
# RYKKER 1, 2 OG INKASSO I KUNDENS EGET SHINEBAROMETER (Ida 17/12 via Le Chef, slukket til Idas klik): probe-sbmryk.js som kunde paa 390 og 1440 med Idas tekster fra basen —
# opgaven til 4-2 paa een side som Shinebarometerets fliser, svarene lander i Din krop, det seneste af 4-2 og 4-3 gaelder, det tidligere staar under »Tidligere svar«, 4-3 slettes aldrig. Faldt uden stempel 17/12.
KSBMRYK=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1]).read()))" "$ROD/tools/designlaas/probe-sbmryk.js")
for SBMRB in "390 844" "1440 940"; do
  set -- $SBMRB
  RAASBMR=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=90000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/sele.html?vis=kunde&fil=index-sele.html%3Fselekode%3DHINGES2026&bred=$1&hoej=$2&kode=$KSBMRYK" 2>&1)
  UDSBMR=$(echo "$RAASBMR" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE SBMRYK')
  echo "${UDSBMR:-SELE SBMRYK FEJL $1: ingen maaling}"
  echo "$UDSBMR" | grep -q "SELE SBMRYK OK $1" || HERO_OK=0
done
# MODUL 4 FYLDER ENERGIBANKEN (Idas klik 16/12 via Le Chef: »Ja, laeg det ud«): probe-m4eb.js som kunde paa 390 og 1440 med 60 kontoudtogsposter og lange ord. 4.1–4.7 er hver sin opgave,
# 4.1 gennem skaermen lander under det valgte omraade og staar der igen efter »Jeg goer det senere«, de andre under deres omraade, 4.6's private svar ALDRIG i Energibanken,
# intet over kanten, tomt omraade har »Tag opgaven« til egen lektion, alle tekster har blyant i Studio, og Idas rettelse vinder. Modproevet 16/12: faldt med 4.6 c i Energibanken, bestaar uden.
KM4EB=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1]).read()))" "$ROD/tools/designlaas/probe-m4eb.js")
for M4EBB in "390 844" "1440 940"; do
  set -- $M4EBB
  RAAM4EB=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=90000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/sele.html?vis=kunde&fil=index-sele.html%3Fselekode%3DHINGES2026&bred=$1&hoej=$2&kode=$KM4EB" 2>&1)
  UDM4EB=$(echo "$RAAM4EB" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE M4EB')
  echo "${UDM4EB:-SELE M4EB FEJL $1: ingen maaling}"
  echo "$UDM4EB" | grep -q "SELE M4EB OK $1" || HERO_OK=0
done
# SHINEBAROMETERETS PUNKTER DELES ALDRIG EFTER »kl.« (17/12): probe-sbmlinjer.js som kunde paa 390 og 1440 — »kl. 10« og »kl. 20.30« blev til punkterne »10« og »30«. Faldt paa 3780, bestaar efter.
KSBML=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1]).read()))" "$ROD/tools/designlaas/probe-sbmlinjer.js")
for SBMLB in "390 844" "1440 940"; do
  set -- $SBMLB
  RAASBML=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=60000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/sele.html?vis=kunde&fil=index-sele.html%3Fselekode%3DHINGES2026&bred=$1&hoej=$2&kode=$KSBML" 2>&1)
  UDSBML=$(echo "$RAASBML" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE SBMLINJER')
  echo "${UDSBML:-SELE SBMLINJER FEJL $1: ingen maaling}"
  echo "$UDSBML" | grep -q "SELE SBMLINJER OK $1" || HERO_OK=0
done
# »DINE SVAR« VISER KUN DE AKTUELLE SPOERGSMAAL I MODUL 2 (Ida 13/12 kl. ca. 16.15, gentesten punkt 3): probe-dinesvarm2.js som kunde paa 390 og 1440 — svar med nye og gamle felter i 2.5, 2.7 og 2.8;
# kun de nye vises, de gamle ligger urørt i kundens data, og »Jeg har ingen røde aktiviteter« staar uden gamle aktivitetssvar. Faldt paa 3656 (7 fund), bestaar efter.
KDSM2=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1]).read()))" "$ROD/tools/designlaas/probe-dinesvarm2.js")
for DSB in "390 844" "1440 940"; do
  set -- $DSB
  RAADS=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=60000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/sele.html?vis=kunde&fil=index-sele.html%3Fselekode%3DHINGES2026&bred=$1&hoej=$2&kode=$KDSM2" 2>&1)
  UDDS=$(echo "$RAADS" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE DINESVARM2')
  echo "${UDDS:-SELE DINESVARM2 FEJL $1: ingen maaling}"
  echo "$UDDS" | grep -q "SELE DINESVARM2 OK $1" || HERO_OK=0
done
# ET AABENT FELT I KALENDEREN I 2.3 GAAR ALDRIG TABT (gennemgangen 11/12, fund 2): skrevet uden Enter + Forrige med tastaturet. Faldt paa 3620, bestaar efter.
KKTTAST=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1]).read()))" "$ROD/tools/designlaas/probe-kttast.js")
for KTTASTB in "390 844" "1440 940"; do
  set -- $KTTASTB
  RAAKTTAST=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=40000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/sele.html?vis=kunde&fil=index-sele.html%3Fselekode%3DHINGES2026&bred=$1&hoej=$2&kode=$KKTTAST" 2>&1)
  UDKTTAST=$(echo "$RAAKTTAST" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE KTTAST')
  echo "${UDKTTAST:-SELE KTTAST FEJL $1: ingen maaling}"
  echo "$UDKTTAST" | grep -q "SELE KTTAST OK $1" || HERO_OK=0
done
# PRINTET VISER DET, STUDIO VISER (Ida 14/12: »når jeg klikker print modul på modul 2 så synkrioniseres det ikke der står stadig det gamle 3.1?«): probe-printmodul.js i Backstage, 390 og 1440 —
# print modul, øko-print og print alle moduler skal have Studios modulnavn, lektionsnumre og rækkefølge (intet »Modul 3« eller »3.x«), og den åbne lektion printes med felterne nu. Faldt paa 3662 (11 fund), bestaar efter.
KPRM=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1]).read()))" "$ROD/tools/designlaas/probe-printmodul.js")
for PRMB in "390 844" "1440 940"; do
  set -- $PRMB
  RAAPRM=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=60000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/sele.html?vis=dash&fil=index-sele.html&bred=$1&hoej=$2&kode=$KPRM" 2>&1)
  UDPRM=$(echo "$RAAPRM" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE PRINTMODUL')
  echo "${UDPRM:-SELE PRINTMODUL FEJL $1: ingen maaling}"
  echo "$UDPRM" | grep -q "SELE PRINTMODUL OK $1" || HERO_OK=0
done
# ÉN FARVEKILDE I MODUL 2 (Ida 13/12 kl. ca. 16.15, gentesten punkt 4: »QA MODUL 2 – Gåtur« grøn i 2.4 og Dine svar, rød i 2.5 og i tællingen): probe-farvekilde.js som kunde paa 390 og 1440 —
# en gammel 2.5-justering maa ikke vinde; valget i 2.4, taellingen, de roede i 2.5 og Dine svar viser samme farve efter hvert skift (roed, gul, groen) og efter genindlaesning. Faldt paa 3656 (20 fund), bestaar efter.
KFARVEK=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1]).read()))" "$ROD/tools/designlaas/probe-farvekilde.js")
for FKB in "390 844" "1440 940"; do
  set -- $FKB
  RAAFK=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=60000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/sele.html?vis=kunde&fil=index-sele.html%3Fselekode%3DHINGES2026&bred=$1&hoej=$2&kode=$KFARVEK" 2>&1)
  UDFK=$(echo "$RAAFK" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE FARVEKILDE')
  echo "${UDFK:-SELE FARVEKILDE FEJL $1: ingen maaling}"
  echo "$UDFK" | grep -q "SELE FARVEKILDE OK $1" || HERO_OK=0
done
# SVARET SENDES TIL SERVEREN MED DET SAMME I 2.3-2.8 (gennemgangen 11/12, fund 3): Videre sender inden 400 ms. Faldt paa 3620, bestaar efter.
KSTRAKS=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1]).read()))" "$ROD/tools/designlaas/probe-straks.js")
for STRAKSB in "390 844" "1440 940"; do
  set -- $STRAKSB
  RAASTRAKS=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=40000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/sele.html?vis=kunde&fil=index-sele.html%3Fselekode%3DHINGES2026&bred=$1&hoej=$2&kode=$KSTRAKS" 2>&1)
  UDSTRAKS=$(echo "$RAASTRAKS" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE STRAKS')
  echo "${UDSTRAKS:-SELE STRAKS FEJL $1: ingen maaling}"
  echo "$UDSTRAKS" | grep -q "SELE STRAKS OK $1" || HERO_OK=0
done
# KALFLKLIPN (Chef 30/12; fejlen KALKLIP-RAF: fart-rettelsen planlagde titelklippet i rAF alene, og i virtuel tid kørte det ikke på 2100 ms, så nye titler stod uklippede): probe-kalflklip.js lægger 200 lange opslag i ugen og kræver præcis ét klip pr. ændring, også når rAF aldrig kører, intet klip i ro, og alle titler klippet inden 300 ms. Falder på 0b50779a, består med reserven (rAF + 50 ms).
KKALFLKLIPN=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1]).read()))" "$ROD/tools/designlaas/probe-kalflklip.js")
for KALFLKLIPNB in "390 844" "1440 940"; do
  set -- $KALFLKLIPNB
  RAAKALFLKLIPN=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=40000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/sele.html?vis=kunde&fil=index-sele.html%3Fselekode%3DHINGES2026&bred=$1&hoej=$2&kode=$KKALFLKLIPN" 2>&1)
  UDKALFLKLIPN=$(echo "$RAAKALFLKLIPN" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE KALFLKLIPN')
  echo "${UDKALFLKLIPN:-SELE KALFLKLIPN FEJL $1: ingen maaling}"
  echo "$UDKALFLKLIPN" | grep -q "SELE KALFLKLIPN OK $1" || HERO_OK=0
done
# KALFLKLIPENS (Chef 2/1, KALFL-FART2: klippet stoler på canvas uden måling i siden, når der er KALFL_KLIP_MARGEN px luft): probe-kalflklipens.js holder hver synlig titel og hver uges søjlevisning i uge, måned og på Forsiden op mod sidens egen binære søgning ved 390, 1200, 1280, 1366, 1440 og 1920 — 0 afvigelser. Skriver også største afvigelse canvas/side og childList-ændringer ved K→F. Falder på en variant uden kontrol, består på rettelsen.
KKALFLKLIPENS=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1]).read()))" "$ROD/tools/designlaas/probe-kalflklipens.js")
for KALFLKLIPENSB in "390 844" "1200 900" "1280 900" "1366 900" "1440 940" "1920 1080"; do
  set -- $KALFLKLIPENSB
  RAAKALFLKLIPENS=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1100 --virtual-time-budget=40000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/sele.html?vis=kunde&fil=index-sele.html%3Fselekode%3DHINGES2026&bred=$1&hoej=$2&kode=$KKALFLKLIPENS" 2>&1)
  UDKALFLKLIPENS=$(echo "$RAAKALFLKLIPENS" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE KALFLKLIPENS')
  echo "${UDKALFLKLIPENS:-SELE KALFLKLIPENS FEJL $1: ingen maaling}"
  echo "$UDKALFLKLIPENS" | grep -q "SELE KALFLKLIPENS OK $1" || HERO_OK=0
done
# KALFLGENTEGN (Chef 2/1, KALFL-FART2): probe-kalflgentegn.js kræver, at hver synlig titel står rigtigt inden 300 ms, efter at (a) titlen rettes, (b) opslaget flyttes til en anden dag, (c) vinduet skifter bredde og (d) skriften er hentet. Falder på en variant, der springer uændrede fliser over, består på rettelsen.
KKALFLGENTEGN=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1]).read()))" "$ROD/tools/designlaas/probe-kalflgentegn.js")
for KALFLGENTEGNB in "390 844" "1200 900" "1440 940"; do
  set -- $KALFLGENTEGNB
  RAAKALFLGENTEGN=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1100 --virtual-time-budget=40000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/sele.html?vis=kunde&fil=index-sele.html%3Fselekode%3DHINGES2026&bred=$1&hoej=$2&kode=$KKALFLGENTEGN" 2>&1)
  UDKALFLGENTEGN=$(echo "$RAAKALFLGENTEGN" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE KALFLGENTEGN')
  echo "${UDKALFLGENTEGN:-SELE KALFLGENTEGN FEJL $1: ingen maaling}"
  echo "$UDKALFLGENTEGN" | grep -q "SELE KALFLGENTEGN OK $1" || HERO_OK=0
done
# KALFLNAVN (Chef 1/1; fejlen: ved 1024 stod »OPSLAG · …« — navnet kunne ikke læses — og »kl.« stod sidst på en linje med »17.30« under): probe-kalflnavn.js lægger opslag med »Anna« kl. 17.30 i ugen og kræver ved 1024, 1200 og 1440, at typeordet og navnet kan læses ét sted hver (under 80 px står navnet efter klokkeslættet, Chefs valg: flisen må blive 14 px højere dér), at flisen fra 1200 ikke er højere end på 4c116001, og at første navn i »Mette · Sara« kan læses; »kl.« står aldrig sidst på en linje (også telefonens rækker ved 390). Falder på 4c116001, består på rettelsen.
KKALFLNAVN=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1]).read()))" "$ROD/tools/designlaas/probe-kalflnavn.js")
for KALFLNAVNB in "390 844" "1024 900" "1200 900" "1440 940"; do
  set -- $KALFLNAVNB
  RAAKALFLNAVN=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=40000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/sele.html?vis=kunde&fil=index-sele.html%3Fselekode%3DHINGES2026&bred=$1&hoej=$2&kode=$KKALFLNAVN" 2>&1)
  UDKALFLNAVN=$(echo "$RAAKALFLNAVN" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a '^SELE KALFLNAVN')
  echo "${UDKALFLNAVN:-SELE KALFLNAVN FEJL $1: ingen maaling}"
  echo "$UDKALFLNAVN" | grep -q "SELE KALFLNAVN OK [0-9][0-9]* $1:" || { echo "SELE KALFLNAVN FEJL $1: ingen OK-linje"; HERO_OK=0; }
done
# DEN FOERSTE PROCESRING PAA YOU GOT THIS-FORSIDEN TAELLER KUN DE AABNE MODULER (Ida 10/12: »Det er en kæmpe fejl.«): probe-ygtring.js som ny kunde paa dag 0 paa 390 og 1440 —
# Modul 2 og 3 laast, ingen lektion i dem kan aabnes, ringen taeller kun Modul 0 og 1. Faldt paa dcdd2134 (»af 23« i stedet for »af 12«), bestaar efter.
KYR=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1]).read()))" "$ROD/tools/designlaas/probe-ygtring.js")
for YRB in "390 844" "1440 940"; do
  set -- $YRB
  RAAYR=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=40000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/sele.html?vis=kunde&fil=index-sele.html%3Fselekode%3DHINGES2026&bred=$1&hoej=$2&kode=$KYR" 2>&1)
  UDYR=$(echo "$RAAYR" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE YGTRING')
  echo "${UDYR:-SELE YGTRING FEJL $1: ingen maaling}"
  echo "$UDYR" | grep -q "SELE YGTRING OK $1" || HERO_OK=0
done
# KUNDEN KAN SLETTE I INDBAKKEN (Ida 10/12: »en kunde kan ikke slette i indbakken også! Dette skal vi også have gjort bedre så det fungerer!!«): probe-ibslet.js som kunde paa 390 og 1440 —
# »Er det postet?« slettes (spoerger »Er du sikker?«, opslaget i Arkivet, raekken vaek; telefonen swipe, computeren Slet-knap), og hver raekke med set-maerke (fx Besked fra Ida) kan swipes/skraldes vaek. Modproevet: faldt paa dcdd2134 (3 fund paa 390, 8 paa 1440), bestaar efter.
KIS=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1]).read()))" "$ROD/tools/designlaas/probe-ibslet.js")
for ISB in "390 844" "1440 940"; do
  set -- $ISB
  RAAIS=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=40000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/sele.html?vis=kunde&fil=index-sele.html%3Fselekode%3DHINGES2026&bred=$1&hoej=$2&kode=$KIS" 2>&1)
  UDIS=$(echo "$RAAIS" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE IBSLET')
  echo "${UDIS:-SELE IBSLET FEJL $1: ingen maaling}"
  echo "$UDIS" | grep -q "SELE IBSLET OK $1" || HERO_OK=0
done
# INGEN ROEDE CIRKLER (Ida 10/12: »ingen cirkler skal være røde på den der måde«): probe-cirkler.js som kunde paa 390 og 1440 — opgaven i menuen, den naeste lektion i Forloebet og Venter paa dig er graa.
KCI=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1]).read()))" "$ROD/tools/designlaas/probe-cirkler.js")
for CIB in "390 844" "1440 940"; do
  set -- $CIB
  RAACI=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=40000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/sele.html?vis=kunde&fil=index-sele.html%3Fselekode%3DHINGES2026&bred=$1&hoej=$2&kode=$KCI" 2>&1)
  UDCI=$(echo "$RAACI" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE CIRKLER')
  echo "${UDCI:-SELE CIRKLER FEJL $1: ingen maaling}"
  echo "$UDCI" | grep -q "SELE CIRKLER OK $1" || HERO_OK=0
done
# FAVORITFLISERNE SOM MODULFLISERNE (Ida 11/12: »når jeg kommer ind på favoritter har sidens fliser et andet design!«): probe-favfliser.js som kunde paa 390 og 1440 — fliserne under Favoritter har modulflisernes bredde, kant, skygge, hjoerner, hoejde og luft; hvidt hjerte i den roede chip. Faldt paa v3608, bestaar med rettelsen.
KFF=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1]).read()))" "$ROD/tools/designlaas/probe-favfliser.js")
for FFB in "390 844" "1440 940"; do
  set -- $FFB
  RAAFF=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=40000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/sele.html?vis=kunde&fil=index-sele.html%3Fselekode%3DHINGES2026&bred=$1&hoej=$2&kode=$KFF" 2>&1)
  UDFF=$(echo "$RAAFF" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE FAVFLISER')
  echo "${UDFF:-SELE FAVFLISER FEJL $1: ingen maaling}"
  echo "$UDFF" | grep -q "SELE FAVFLISER OK $1" || HERO_OK=0
done
# RUNDVISNINGEN SPILLER MAX (Ida 16/12 via Le Chef, PRIORITET 1: »De ting her, der bliver fundet omkring rundvisningen, skal være absolut prioritet 1 … så skal oplevelsen spille max«; Hans/Mette og Birgit 16/12): probe-rundvismax.js som ny YOU GOT THIS-kunde paa 390 og 1440 — noterne hedder Min notesbog alle steder, hvert trin lyser det op, det taler om, og det staar paa skaermen (klokken, ikke mappen), »Rigtig god fornøjelse« kun sidst i lektionen, intet menutrin i lektionen, Spring over paa Forsiden fjerner ikke lektionens rundvisning, en genindlaesning fortsaetter paa trinnet, 7 dage nævnt, kortenes tekst og Spring over mindst 14 px, foedselsaaret aabner ved en voksen. Faldt paa 3754 (b07bf20b), bestaar med rettelsen.
KRVM=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1]).read()))" "$ROD/tools/designlaas/probe-rundvismax.js")
for RVMB in "390 844" "1440 940"; do
  set -- $RVMB
  RAARVM=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=60000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/sele.html?vis=kunde&fil=index-sele.html%3Fselekode%3DHINGES2026&bred=$1&hoej=$2&kode=$KRVM" 2>&1)
  UDRVM=$(echo "$RAARVM" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE RUNDVISMAX' | tail -1)
  echo "${UDRVM:-SELE RUNDVISMAX FEJL $1: ingen maaling}"
  echo "$UDRVM" | grep -q "SELE RUNDVISMAX OK $1" || HERO_OK=0
done
# ÉT NAVN TIL HVERT MODUL (Le Chef 16/12, beslutning 8 · Hans/Mette-testen af 3758: menuen sagde »Modul 0 · Introduktion«, resten »Modul 0 · Introduktion til forløbet«, og menuen skiftede efter en genindlæsning): probe-modulnavn.js paa 390 og 1440 — menuen under Forløbet bruger modulets titel fra basen som Forløbets flise, ogsaa naar titlerne kommer efter menuen. Faldt paa 3758, bestaar med rettelsen.
KMN=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1]).read()))" "$ROD/tools/designlaas/probe-modulnavn.js")
for MNB in "390 844" "1440 940"; do
  set -- $MNB
  RAAMN=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=30000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/sele.html?vis=kunde&fil=index-sele.html%3Fselekode%3DHINGES2026&bred=$1&hoej=$2&kode=$KMN" 2>&1)
  UDMN=$(echo "$RAAMN" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE MODULNAVN' | tail -1)
  echo "${UDMN:-SELE MODULNAVN FEJL $1: ingen maaling}"
  echo "$UDMN" | grep -q "SELE MODULNAVN OK $1" || HERO_OK=0
done
# MODUL 3 TÆLLER FRA 3.1 (fejl 16/12, Modul 2/3-klippetråden: »Lektion 3.2 … 3.5«, én for højt; basen har ingen 4-1): probe-leknr3.js paa 390 og 1440 — lektionsnumrene kommer af pladsen i modulet, og modulets navn staar, ogsaa naar moduler.titel er tom. Faldt paa 3778, bestaar med rettelsen.
KLN3=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1]).read()))" "$ROD/tools/designlaas/probe-leknr3.js")
for LN3B in "390 844" "1440 940"; do
  set -- $LN3B
  RAALN3=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=20000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/sele.html?vis=kunde&fil=index-sele.html%3Fselekode%3DHINGES2026&bred=$1&hoej=$2&kode=$KLN3" 2>&1)
  UDLN3=$(echo "$RAALN3" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE LEKNR3' | tail -1)
  echo "${UDLN3:-SELE LEKNR3 FEJL $1: ingen maaling}"
  echo "$UDLN3" | grep -q "SELE LEKNR3 OK $1" || HERO_OK=0
done
# EN GENINDLAESNING BLIVER I LEKTIONEN (Le Chef 16/12, beslutning 7 · Birgit og Hans/Mette paa 3758: »En genindlæsning midt i en lektion sender kunden til Forsiden«): probe-lekgenindl.js paa 390 og 1440 — den aabne lektion aabnes igen, naar lektionerne er hentet, og lektionens rundvisning fortsaetter paa sit trin; en lukket lektion aabnes ikke. Faldt paa 3758, bestaar med rettelsen.
KLG=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1]).read()))" "$ROD/tools/designlaas/probe-lekgenindl.js")
for LGB in "390 844" "1440 940"; do
  set -- $LGB
  RAALG=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=40000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/sele.html?vis=kunde&fil=index-sele.html%3Fselekode%3DHINGES2026&bred=$1&hoej=$2&kode=$KLG" 2>&1)
  UDLG=$(echo "$RAALG" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE LEKGENINDL' | tail -1)
  echo "${UDLG:-SELE LEKGENINDL FEJL $1: ingen maaling}"
  echo "$UDLG" | grep -q "SELE LEKGENINDL OK $1" || HERO_OK=0
done
# HELE ORDET KAN SES I FOEDSELSDAGEN (Le Chef 16/12, beslutning 6 · Hans/Mette paa 3758: »Dag« stod som »Da«, og »september« var skaaret): probe-foedselsdag.js paa 390 og 1440 — hvert valg i Dag, Maaned og Aar maales med skriftens egne maal mod feltets indre bredde. Faldt paa 3758, bestaar med rettelsen.
KFD=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1]).read()))" "$ROD/tools/designlaas/probe-foedselsdag.js")
for FDB in "390 844" "1440 940"; do
  set -- $FDB
  RAAFD=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=40000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/sele.html?vis=kunde&fil=index-sele.html%3Fselekode%3DHINGES2026&bred=$1&hoej=$2&kode=$KFD" 2>&1)
  UDFD=$(echo "$RAAFD" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE FOEDSELSDAG' | tail -1)
  echo "${UDFD:-SELE FOEDSELSDAG FEJL $1: ingen maaling}"
  echo "$UDFD" | grep -q "SELE FOEDSELSDAG OK $1" || HERO_OK=0
done
# TRINNET PROFIL VISER RAEKKEN »MIN NOTESBOG« (Le Chef 16/12, beslutning 1 · Birgit og Hans/Mette paa 3758: raekken stod 932 px nede, og trinnet lyste kun bundmenuen op; Profils raekkefoelge er laast 5/10): probe-profilrk.js paa 390 og 1440 — trinnet aabner Profil, raekken staar paa skaermen og lyser op, flisen daekker ingen af de to raekker, Naeste og Spring over gaar tilbage til Forsiden. Faldt paa 3758, bestaar med rettelsen.
KPR=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1]).read()))" "$ROD/tools/designlaas/probe-profilrk.js")
for PRB in "390 844" "1440 940"; do
  set -- $PRB
  RAAPR=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=60000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/sele.html?vis=kunde&fil=index-sele.html%3Fselekode%3DHINGES2026&bred=$1&hoej=$2&kode=$KPR" 2>&1)
  UDPR=$(echo "$RAAPR" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE PROFILRK' | tail -1)
  echo "${UDPR:-SELE PROFILRK FEJL $1: ingen maaling}"
  echo "$UDPR" | grep -q "SELE PROFILRK OK $1" || HERO_OK=0
done
# DEN FOERSTE OPLEVELSE PASSER TIL KUNDENS STATUS (Le Chef 16/12, beslutning 3, 5 og 9 · Birgit og Hans/Mette paa 3758): probe-foersteopl.js paa 390 og 1440 — NAESTEMODUL (Modul 1 venter paa Find dit udgangspunkt), SKEMATLF (kortet ogsaa paa telefonens Forside) og FASTGOER (trinnet siger, hvad knappen goer). Faldt paa 3758, bestaar med rettelsen.
KFO=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1]).read()))" "$ROD/tools/designlaas/probe-foersteopl.js")
for FOB in "390 844" "1440 940"; do
  set -- $FOB
  RAAFO=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=40000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/sele.html?vis=kunde&fil=index-sele.html%3Fselekode%3DHINGES2026&bred=$1&hoej=$2&kode=$KFO" 2>&1)
  UDFO=$(echo "$RAAFO" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE FOERSTEOPL' | tail -1)
  echo "${UDFO:-SELE FOERSTEOPL FEJL $1: ingen maaling}"
  echo "$UDFO" | grep -q "SELE FOERSTEOPL OK $1" || HERO_OK=0
done
# RUNDVISNINGEN I MIT FORLØB (Ida 14/12: »endnu en rundvisning når folk klikker første gang på mit forløb«; bygget SLUKKET bag FORLOEB_TUR_TIL, proben tænder den selv): probe-forloebtur.js som kunde paa 390 og 1440 — fem trin, kun menupunkter der findes (MINE_REDSKABER slukket og tændt, Le Chef 15/12) med appens egne dele, hvid flise med kant og dyb skygge, ens højde, Spring over huskes; Forsidens rundvisning uden lektionsting. Faldt paa v3668, bestaar med rundvisningen.
KFT=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1]).read()))" "$ROD/tools/designlaas/probe-forloebtur.js")
for FTB in "390 844" "1440 940"; do
  set -- $FTB
  RAAFT=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=40000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/sele.html?vis=kunde&fil=index-sele.html%3Fselekode%3DHINGES2026&bred=$1&hoej=$2&kode=$KFT" 2>&1)
  UDFT=$(echo "$RAAFT" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE FORLOEBTUR')
  echo "${UDFT:-SELE FORLOEBTUR FEJL $1: ingen maaling}"
  echo "$UDFT" | grep -q "SELE FORLOEBTUR OK $1" || HERO_OK=0
done
# MODULAABEN (Hans og Mette på live 3775, 16/12, HØJ: efter 0.5 sagde popuppen »Modul 1 er nu åben«, før 0.6 »Find dit udgangspunkt« var sendt, og »Videre« åbnede et låseark): probe-modulaaben.js som kunde paa 390 og 1440 — Modul 0 er først gennemført med 0.6, popuppen lover aldrig et låst modul (skema eller dato), og efter Send kommer den med »Videre« til Modul 1. Faldt paa 72ce4fcc (3779), bestaar med rettelsen.
KMA=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1]).read()))" "$ROD/tools/designlaas/probe-modulaaben.js")
for MAB in "390 844" "1440 940"; do
  set -- $MAB
  RAAMAB=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=60000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/sele.html?vis=kunde&fil=index-sele.html%3Fselekode%3DHINGES2026&bred=$1&hoej=$2&kode=$KMA" 2>&1)
  UDMAB=$(echo "$RAAMAB" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE MODULAABEN' | grep -v 'SELE MODULAABEN SET')
  echo "${UDMAB:-SELE MODULAABEN FEJL $1: ingen maaling}"
  echo "$UDMAB" | grep -q "SELE MODULAABEN OK $1" || HERO_OK=0
done
# BDNUMMER (ny kunde-gennemgangen 17/12 på live 3795, via Le Chef: Bullshit detektoren i Mine redskaber skrev »Opgave 2.7« og »Opgave 2.8« — Idas regel 14/12 siger opgavens eget nummer): probe-bdnummer.js paa 390 og 1440 — hver overskrift er opgEtiket(lektionen), aldrig med punktum. Faldt paa 3795, bestaar med rettelsen.
KBD=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1]).read()))" "$ROD/tools/designlaas/probe-bdnummer.js")
for MBD in "390 844" "1440 940"; do
  set -- $MBD
  RAABD=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=60000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/sele.html?vis=kunde&fil=index-sele.html%3Fselekode%3DHINGES2026&bred=$1&hoej=$2&kode=$KBD" 2>&1)
  UDBD=$(echo "$RAABD" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE BDNUMMER' | grep -v 'SELE BDNUMMER SET')
  echo "${UDBD:-SELE BDNUMMER FEJL $1: ingen maaling}"
  echo "$UDBD" | grep -q "SELE BDNUMMER OK $1" || HERO_OK=0
done
# NAESTEMODUL (Birgit-testen 16/12, fund 14, via Le Chef 17/12, prioritet 1: »Videre til næste modul« førte kunden til en låst side): probe-naestemodul.js som kunde lige efter Modul 2 paa 390 og 1440 — Modul 3 låst af datoen, uden video (Modul 4 låst / åben), låst af »én ad gangen« og åben. Siger knappen »Videre«, åbner trykket en lektion uden låseark; ellers står »Tilbage til …«. Faldt paa live 3788 (»én ad gangen« → låsearket), bestaar med rettelsen.
KNM=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1]).read()))" "$ROD/tools/designlaas/probe-naestemodul.js")
for MNM in "390 844" "1440 940"; do
  set -- $MNM
  RAANM=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=60000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/sele.html?vis=kunde&fil=index-sele.html%3Fselekode%3DHINGES2026&bred=$1&hoej=$2&kode=$KNM" 2>&1)
  UDNM=$(echo "$RAANM" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE NAESTEMODUL' | grep -v 'SELE NAESTEMODUL SET')
  echo "${UDNM:-SELE NAESTEMODUL FEJL $1: ingen maaling}"
  echo "$UDNM" | grep -q "SELE NAESTEMODUL OK $1" || HERO_OK=0
done
# TILFORLOEBET (ny kunde-gennemgangen 17/12 på live 3795, via Le Chef: »Tilbage til forløbet« efter et modul lukkede kun lektionen — kunden fra Forsiden landede på Forsiden): probe-tilforloebet.js som kunde lige efter Modul 2 med Modul 3 låst, på 390 og 1440, åbnet fra Forsiden og fra Forløbet — trykket skal ende på Forløbet (screen12) uden åben lektion. Faldt paa 3795, bestaar med rettelsen.
KTF=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1]).read()))" "$ROD/tools/designlaas/probe-tilforloebet.js")
for MTF in "390 844" "1440 940"; do
  set -- $MTF
  RAATF=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=60000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/sele.html?vis=kunde&fil=index-sele.html%3Fselekode%3DHINGES2026&bred=$1&hoej=$2&kode=$KTF" 2>&1)
  UDTF=$(echo "$RAATF" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE TILFORLOEBET' | grep -v 'SELE TILFORLOEBET SET')
  echo "${UDTF:-SELE TILFORLOEBET FEJL $1: ingen maaling}"
  echo "$UDTF" | grep -q "SELE TILFORLOEBET OK $1" || HERO_OK=0
done
# HVIDRAMME (Idas ordre 17/12 (via Le Chef): alle graa baggrundsrammer paa kundens sider i YOU GOT THIS er hvide med tydelig skygge (tokens --hvidramme-*). Ingen ramme med #F8F8F8-flade eller #DEDEDE-kant, hver ramme har skygge. Faldt paa 3804 (16 af 36), bestaar med rettelsen): probe-hvidramme.js paa 390 og 1440. GRÅLÅSEN 23/12: vendt til at kraeve 1 px #DEDEDE + tydelig skygge paa fliserne (graa flade stadig forbudt), kontakten GRAARAMME_TIL er taendt 24/12 efter Idas klik.
KHVIDRA=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1]).read()))" "$ROD/tools/designlaas/probe-hvidramme.js")
for MHVIDRA in "390 844" "1440 940"; do
  set -- $MHVIDRA
  RAAHVIDRA=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=60000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/sele.html?vis=kunde&fil=index-sele.html%3Fselekode%3DHINGES2026&bred=$1&hoej=$2&kode=$KHVIDRA" 2>&1)
  UDHVIDRA=$(echo "$RAAHVIDRA" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE HVIDRAMME' | grep -v 'SELE HVIDRAMME SET')
  echo "${UDHVIDRA:-SELE HVIDRAMME FEJL $1: ingen maaling}"
  echo "$UDHVIDRA" | grep -q "SELE HVIDRAMME OK $1" || HERO_OK=0
done
# FTSPALTE (ny kunde-gennemgangen 17/12, B3: forklaringskortet holder sig inde i lektionens spalte paa computeren (gik ud over kanten). Faldt paa basen, bestaar med rettelsen): probe-ftspalte.js paa 390 og 1440.
KFTSPAL=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1]).read()))" "$ROD/tools/designlaas/probe-ftspalte.js")
for MFTSPAL in "390 844" "1440 940"; do
  set -- $MFTSPAL
  RAAFTSPAL=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=60000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/sele.html?vis=kunde&fil=index-sele.html%3Fselekode%3DHINGES2026&bred=$1&hoej=$2&kode=$KFTSPAL" 2>&1)
  UDFTSPAL=$(echo "$RAAFTSPAL" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE FTSPALTE' | grep -v 'SELE FTSPALTE SET')
  echo "${UDFTSPAL:-SELE FTSPALTE FEJL $1: ingen maaling}"
  echo "$UDFTSPAL" | grep -q "SELE FTSPALTE OK $1" || HERO_OK=0
done
# DKSWIPEYGT (ny kunde-gennemgangen 17/12, B4: dagens kort lover ikke Content Studio, naar briefen er laast for YOU GOT THIS (Idas egne ord). Faldt paa basen, bestaar med rettelsen): probe-dkswipeygt.js paa 390 og 1440.
KDKSWIP=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1]).read()))" "$ROD/tools/designlaas/probe-dkswipeygt.js")
for MDKSWIP in "390 844" "1440 940"; do
  set -- $MDKSWIP
  RAADKSWIP=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=60000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/sele.html?vis=kunde&fil=index-sele.html%3Fselekode%3DHINGES2026&bred=$1&hoej=$2&kode=$KDKSWIP" 2>&1)
  UDDKSWIP=$(echo "$RAADKSWIP" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE DKSWIPEYGT' | grep -v 'SELE DKSWIPEYGT SET')
  echo "${UDDKSWIP:-SELE DKSWIPEYGT FEJL $1: ingen maaling}"
  echo "$UDDKSWIP" | grep -q "SELE DKSWIPEYGT OK $1" || HERO_OK=0
done
# SKEMAENS (ny kunde-gennemgangen 17/12, B7: skemaet aabnet fra Forsidens flise er det samme som i 0.6 (ingen popup). Faldt paa basen, bestaar med rettelsen): probe-skemaens.js paa 390 og 1440.
KSKEMAE=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1]).read()))" "$ROD/tools/designlaas/probe-skemaens.js")
for MSKEMAE in "390 844" "1440 940"; do
  set -- $MSKEMAE
  RAASKEMAE=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=60000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/sele.html?vis=kunde&fil=index-sele.html%3Fselekode%3DHINGES2026&bred=$1&hoej=$2&kode=$KSKEMAE" 2>&1)
  UDSKEMAE=$(echo "$RAASKEMAE" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE SKEMAENS' | grep -v 'SELE SKEMAENS SET')
  echo "${UDSKEMAE:-SELE SKEMAENS FEJL $1: ingen maaling}"
  echo "$UDSKEMAE" | grep -q "SELE SKEMAENS OK $1" || HERO_OK=0
done
# SPRINGHOEJRE (ny kunde-gennemgangen 17/12, B1 (Idas »Ja, læg det ud« via Le Chef): »Spring over« står lige til højre for »Næste« i Forsidens og lektionens rundvisning, 390 og 1440): probe-springhoejre.js paa 390 og 1440.
KSPRING=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1], encoding='utf-8').read()))" "$ROD/tools/designlaas/probe-springhoejre.js")
for MSPRING in "390 844" "1440 940"; do
  set -- $MSPRING
  RAASPRING=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=240000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/sele.html?vis=kunde&fil=index-sele.html%3Fselekode%3DHINGES2026&bred=$1&hoej=$2&kode=$KSPRING" 2>&1)
  UDSPRING=$(echo "$RAASPRING" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE SPRINGHOEJRE' | grep -v 'SELE SPRINGHOEJRE SET')
  echo "${UDSPRING:-SELE SPRINGHOEJRE FEJL $1: ingen maaling}"
  echo "$UDSPRING" | grep -q "SELE SPRINGHOEJRE OK $1" || HERO_OK=0
done
# SKEMAMIK (ny kunde-gennemgangen 17/12, B8 (Idas »Ja, læg det ud« via Le Chef): skalaen i spørgeskemaet har tal på mindst 44 px (telefonen i to rækker), og skemaets fritekstfelter og »Navn på aktiviteten« har mikrofonen): probe-skemamik.js paa 390 og 1440.
KSKEMAM=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1], encoding='utf-8').read()))" "$ROD/tools/designlaas/probe-skemamik.js")
for MSKEMAM in "390 844" "1440 940"; do
  set -- $MSKEMAM
  RAASKEMAM=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=240000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/sele.html?vis=kunde&fil=index-sele.html%3Fselekode%3DHINGES2026&bred=$1&hoej=$2&kode=$KSKEMAM" 2>&1)
  UDSKEMAM=$(echo "$RAASKEMAM" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE SKEMAMIK' | grep -v 'SELE SKEMAMIK SET')
  echo "${UDSKEMAM:-SELE SKEMAMIK FEJL $1: ingen maaling}"
  echo "$UDSKEMAM" | grep -q "SELE SKEMAMIK OK $1" || HERO_OK=0
done
# AKTIVFLISE (AKTIVFLISE (Idas valg »Forslag 3« 17/12 og »Ja, læg det ud« 18/12 via Le Chef): den lektion eller opgave, man står i, har rød ring med prik i cirklen og ingen rød ramme; hvid flise med tydelig skygge; de andre i grå): probe-aktivflise.js paa 390 og 1440.
KAKTIVF=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1], encoding='utf-8').read()))" "$ROD/tools/designlaas/probe-aktivflise.js")
for MAKTIVF in "390 844" "1440 940"; do
  set -- $MAKTIVF
  RAAAKTIVF=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=240000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/sele.html?vis=kunde&fil=index-sele.html%3Fselekode%3DHINGES2026&bred=$1&hoej=$2&kode=$KAKTIVF" 2>&1)
  UDAKTIVF=$(echo "$RAAAKTIVF" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE AKTIVFLISE' | grep -v 'SELE AKTIVFLISE SET')
  echo "${UDAKTIVF:-SELE AKTIVFLISE FEJL $1: ingen maaling}"
  echo "$UDAKTIVF" | grep -q "SELE AKTIVFLISE OK $1" || HERO_OK=0
done
# SBBCHAT (Idas klik 23/12 ›Den gamle tilbage‹; Annette, Acorns: »Kan jeg få den tilbage?«): probe-sbbchat.js paa 390 og 1440 kræver nu den GAMLE Spørgsmålsboble fra 20/11 — chatten er slukket (SBBCHAT_TAENDT false, sbcTil() false, ingen .sbc-*), kun ACORNS2026 åbner side 34 og ser døren i Skabeloner, fliserne Afsender · Initialer i cirklen · Spørgsmål · Sådan ser den ud, »Hent som PNG« er husets knap fra 20/11 (ingen anden rød knap) og giver et PNG, intet over kanten. Faldt på 3946 og 3979 (chatten), bestaar på 3980 (lagt ud af Hurtigsporet oven på 3979). (Før: Idas »Ja, læg det ud« 19/12 krævede chatten med video.)
KSBBCHAT=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1], encoding='utf-8').read()))" "$ROD/tools/designlaas/probe-sbbchat.js")
for MSBBCHAT in "390 844" "1440 940"; do
  set -- $MSBBCHAT
  RAASBBCHAT=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=240000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/sele.html?vis=kunde&fil=index-sele.html%3Fselekode%3DHINGES2026&bred=$1&hoej=$2&kode=$KSBBCHAT" 2>&1)
  UDSBBCHAT=$(echo "$RAASBBCHAT" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE SBBCHAT' | grep -v 'SELE SBBCHAT SET')
  echo "${UDSBBCHAT:-SELE SBBCHAT FEJL $1: ingen maaling}"
  echo "$UDSBBCHAT" | grep -q "SELE SBBCHAT OK $1" || HERO_OK=0
done
# NAESTESLUKT (ny kunde-gennemgangen 17/12, B6 udvidet (Idas »Ja, læg det ud« via Le Chef): »Næste« i spørgeskemaet og »Videre« på hver spørgsmålsside er husets slukkede knap (hvid, grå kant, grå tekst), til der er svaret — afløser »Næste er altid rød« fra 27/10): probe-naesteslukt.js paa 390 og 1440.
KNAESTE=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1], encoding='utf-8').read()))" "$ROD/tools/designlaas/probe-naesteslukt.js")
for MNAESTE in "390 844" "1440 940"; do
  set -- $MNAESTE
  RAANAESTE=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=240000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/sele.html?vis=kunde&fil=index-sele.html%3Fselekode%3DHINGES2026&bred=$1&hoej=$2&kode=$KNAESTE" 2>&1)
  UDNAESTE=$(echo "$RAANAESTE" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE NAESTESLUKT' | grep -v 'SELE NAESTESLUKT SET')
  echo "${UDNAESTE:-SELE NAESTESLUKT FEJL $1: ingen maaling}"
  echo "$UDNAESTE" | grep -q "SELE NAESTESLUKT OK $1" || HERO_OK=0
done
# SKEMAMSG (uafhaengig 1:1 af B6 22/12, REN FEJL efter Idas regel 6): sporgeskema-popuppen (#skemaBack) skriver ingen graa linje »Svar for at komme videre« under »Naeste« (laasen 17/12); en roed fejl ses stadig. probe-skemamsg.js som kunde paa 390 og 1440. Modproevet: falder paa live 4021, bestaar med rettelsen.
KSKMS=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1], encoding='utf-8').read()))" "$ROD/tools/designlaas/probe-skemamsg.js")
for SKMSB in "390 844" "1440 940"; do
  set -- $SKMSB
  RAASKMS=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=60000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/sele.html?vis=kunde&fil=index-sele.html%3Fselekode%3DHINGES2026&bred=$1&hoej=$2&kode=$KSKMS" 2>&1)
  UDSKMS=$(echo "$RAASKMS" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE SKEMAMSG')
  echo "${UDSKMS:-SELE SKEMAMSG FEJL $1: ingen maaling (kunde)}" | sed "s/^/[kunde $1] /"
  echo "$UDSKMS" | grep -q "SELE SKEMAMSG OK $1" || HERO_OK=0
done
# SWNAVN (REN FEJL efter Idas regel 6; laasen 11/12 INGEN VERSALER): sporgeskema-popuppens overskrift #swNavn er Poppins uden versaler og spatiering, og intet i popuppen staar i versaler. probe-swnavn.js som kunde paa 390 og 1440. Modproevet: falder paa live 4021, bestaar med rettelsen.
KSWN=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1], encoding='utf-8').read()))" "$ROD/tools/designlaas/probe-swnavn.js")
for SWNB in "390 844" "1440 940"; do
  set -- $SWNB
  RAASWN=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=60000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/sele.html?vis=kunde&fil=index-sele.html%3Fselekode%3DHINGES2026&bred=$1&hoej=$2&kode=$KSWN" 2>&1)
  UDSWN=$(echo "$RAASWN" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE SWNAVN')
  echo "${UDSWN:-SELE SWNAVN FEJL $1: ingen maaling (kunde)}" | sed "s/^/[kunde $1] /"
  echo "$UDSWN" | grep -q "SELE SWNAVN OK $1" || HERO_OK=0
done
# SKEMAKVIT (Hans og Mette på live 3775, 16/12, fund 2: efter »Send til Ida« i 0.6 forsvandt skemaet, og listen stod på »5 af 6« uden flueben til genindlæsning): probe-skemakvit.js som kunde paa 390 og 1440, ad begge veje ind i skemaet (listen og låsearkets/Forsidens knap) — kvittering inden 3 s og 0.6 med flueben. Faldt paa 72ce4fcc (3779) og paa MODULAABEN alene, bestaar med rettelsen.
KSKV=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1]).read()))" "$ROD/tools/designlaas/probe-skemakvit.js")
for SKVB in "390 844" "1440 940"; do
  set -- $SKVB
  RAASKV=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=80000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/sele.html?vis=kunde&fil=index-sele.html%3Fselekode%3DHINGES2026&bred=$1&hoej=$2&kode=$KSKV" 2>&1)
  UDSKV=$(echo "$RAASKV" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a -E 'SELE SKEMAKVIT (OK|FEJL)')
  echo "${UDSKV:-SELE SKEMAKVIT FEJL $1: ingen maaling}"
  echo "$UDSKV" | grep -q "SELE SKEMAKVIT OK $1" || HERO_OK=0
done
# MENUMARK (Hans og Mette på live 3775, 16/12, MELLEM 8 — lås 16/12 »det aktive punkt er altid markeret«, modulet er det eneste markerede): probe-menumark.js som kunde paa 390 og 1440 — Forsiden præcis ét punkt, en lektion fra Forsiden kun modulet (390: bundbjælken på Forløbet), lukket igen Forsiden, »Spring over« fra hvert trin Forsiden. Faldt paa 72ce4fcc (3779), bestaar med rettelsen.
KMMK=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1]).read()))" "$ROD/tools/designlaas/probe-menumark.js")
for MMKB in "390 844" "1440 940"; do
  set -- $MMKB
  RAAMMK=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=90000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/sele.html?vis=kunde&fil=index-sele.html%3Fselekode%3DHINGES2026&bred=$1&hoej=$2&kode=$KMMK" 2>&1)
  UDMMK=$(echo "$RAAMMK" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a -E 'SELE MENUMARK (OK|FEJL)')
  echo "${UDMMK:-SELE MENUMARK FEJL $1: ingen maaling}"
  echo "$UDMMK" | grep -q "SELE MENUMARK OK $1" || HERO_OK=0
done
# FORLØBET I FIRE DELE (Idas klik 17/12 »Ja, læg det ud«): probe-fldele.js som kunde paa 390 og 1440 — menuen under Forløbet er præcis de fire dele, et tryk på en del viser kun dens moduler under en Poppins-overskrift OVER baggrundsflisen (husets afsnitsramme), hvert modul i egen flise, præcis ét markeret punkt (også i en lektion), »Forløbet« viser alle fire, slukket som før.
KFLD=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1]).read()))" "$ROD/tools/designlaas/probe-fldele.js")
for FLDB in "390 844" "1440 940"; do
  set -- $FLDB
  RAAFLD=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=90000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/sele.html?vis=kunde&fil=index-sele.html%3Fselekode%3DHINGES2026&bred=$1&hoej=$2&kode=$KFLD" 2>&1)
  UDFLD=$(echo "$RAAFLD" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a -E 'SELE FLDELE (OK|FEJL)')
  echo "${UDFLD:-SELE FLDELE FEJL $1: ingen maaling}"
  echo "$UDFLD" | grep -q "SELE FLDELE OK $1" || HERO_OK=0
done
# KUN BREVO (Idas klik 10/12 »Ja, kun Brevo«): probe-kunbrevo.js som kunde paa 390 og 1440 — en YOU GOT THIS-kunde med start meldes aldrig paa Mailchimp. Faldt paa 8d61d901, bestaar efter.
KKB=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1]).read()))" "$ROD/tools/designlaas/probe-kunbrevo.js")
for KBB in "390 844" "1440 940"; do
  set -- $KBB
  RAAKB=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=40000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/sele.html?vis=kunde&fil=index-sele.html%3Fselekode%3DHINGES2026&bred=$1&hoej=$2&kode=$KKB" 2>&1)
  UDKB=$(echo "$RAAKB" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE KUNBREVO')
  echo "${UDKB:-SELE KUNBREVO FEJL $1: ingen maaling}"
  echo "$UDKB" | grep -q "SELE KUNBREVO OK $1" || HERO_OK=0
done
# CSS-KLAMMERNE GAAR OP (10/12): en ulukket @media (v3569) gjorde Indbakkens regler (v3570) til telefon-regler. tjek-css-klammer.py stopper porten ved hver ulukket { og hver } for meget i index.html.
python3 "$ROD/tools/designlaas/tjek-css-klammer.py" "$ROD/index.html" || HERO_OK=0
# BRANDKIT UNDER PROFIL (v3469, Ida 24/11: »Det er, at vi under profil laver et Brandkit … uploade sit logo … favorit skrifttyper … skabeloner med baggrunde … heksfarver« · »Ja, byg det nu«):
# probe-brandkit.js som kunde paa 390 og 1440 med den huskende base (lageret og virksomhedens id er byttet ud): flisen paa Profil, siden med fem fliser, farver (hex, loft), favoritskrifter, upload i det lukkede lager,
# editoren »Lav et billede« (format, Skabelon · Baggrund · Logo, baggrunden tegnes, »Gem som skabelon«, knapper 44 hoeje med 12 imellem), det frie billede roerer ingen brief, og en konto uden virksomhed kan intet.
KBK=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1]).read()))" "$ROD/tools/designlaas/probe-brandkit.js")
cp "$MAAL/sb-stub.js" "$MAAL/sb-stub.js.foer-brandkit" && cp "$ROD/tools/sikkerhedschefen/lag2/husk-stub.js" "$MAAL/sb-stub.js"   # proeven saar data: den huskende base (v3469)
for BKB in "390 844" "1440 940"; do
  set -- $BKB
  RAABK=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=90000 --enable-logging=stderr --v=0 --screenshot="$MAAL/brandkit-$1.png" "http://127.0.0.1:$PORT/sele.html?vis=kunde&fil=index-sele.html%3Fselekode%3DHINGES2026&bred=$1&hoej=$2&kode=$KBK" 2>&1)
  UDBK=$(echo "$RAABK" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE BRANDKIT')
  echo "${UDBK:-SELE BRANDKIT FEJL $1: ingen maaling}"
  echo "$UDBK" | grep -q "SELE BRANDKIT OK $1" || HERO_OK=0
done
mv "$MAAL/sb-stub.js.foer-brandkit" "$MAAL/sb-stub.js"
# CONTENT STUDIO I BACKSTAGE + KUNDENS TO FANER I IDEBANKEN (v____, Ida 24/11: »Ja, byg det«):
# probe-contentstudio.js som kunde (to faner, kun udgivne idéer, Gem med brief.fraEnergida, tom tilstand og fejl, laasene) og i Backstage (menuen, Content Studio, tomme skaller, Energidas idebank med kladde, mappe,
# Udgivet-kontakt og Slet, laasene) paa 390 og 1440 med den huskende base. Intet rigtigt gemmes; der er 0 testdata tilbage.
cp "$MAAL/sb-stub.js" "$MAAL/sb-stub.js.foer-contentstudio" && cp "$ROD/tools/sikkerhedschefen/lag2/husk-stub.js" "$MAAL/sb-stub.js"   # proeven saar data: den huskende base (v____)
for CSF in kunde dash; do
  { echo "var CS_FLADE='$CSF';"; cat "$ROD/tools/designlaas/probe-contentstudio.js"; } > "$MAAL/probe-contentstudio-$CSF.js"   # lang probe: ligger som fil (kodefil), som probe-maal.js
  [ "$CSF" = "dash" ] && VCS="vis=dash&side=overblik&fil=index-sele.html" || VCS="vis=kunde&fil=index-sele.html%3Fselekode%3DHINGES2026"
  for CSB in "390 844" "1440 940"; do
    set -- $CSB
    RAACS=$(${TO/90/150} "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=120000 --enable-logging=stderr --v=0 --screenshot="$MAAL/contentstudio-$CSF-$1.png" "http://127.0.0.1:$PORT/sele.html?${VCS}&bred=$1&hoej=$2&kodefil=probe-contentstudio-$CSF.js" 2>&1)
    UDCS=$(echo "$RAACS" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE CONTENTSTUDIO')
    echo "${UDCS:-SELE CONTENTSTUDIO FEJL $1: ingen maaling ($CSF)}"
    echo "$UDCS" | grep -q "SELE CONTENTSTUDIO OK $1" || HERO_OK=0
  done
done
mv "$MAAL/sb-stub.js.foer-contentstudio" "$MAAL/sb-stub.js"
# RUNDVISNINGEN (v3450, Ida 23/11: »man kan paa ingen maade afslutte rundvisningen!« · »alt det her hak skal vaek!!!«): samme boks paa velkomsten og alle trin, hoejst én flise, »Spring over« afslutter med ét klik. probe-tur.js, 390 og 1440.
KTU=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1]).read()))" "$ROD/tools/designlaas/probe-tur.js")
for TUB in "390 844" "1440 940"; do
  set -- $TUB
  RAATU=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=60000 --enable-logging=stderr --v=0 --screenshot="$MAAL/tur-$1.png" "http://127.0.0.1:$PORT/sele.html?vis=kunde&fil=index-sele.html%3Fselekode%3DHINGES2026&bred=$1&hoej=$2&kode=$KTU" 2>&1)
  UDTU=$(echo "$RAATU" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE TUR')
  echo "${UDTU:-SELE TUR FEJL $1: ingen maaling}"
  echo "$UDTU" | grep -q "SELE TUR OK $1" || HERO_OK=0
done
# FEJNING (Le Chef 23/12 med Idas »det er galt ALLE steder«): fejeprøven over Backstage; porten fejer kun de rettede, låste sider (FEJNING_LAAST: Indbakken), og en låst side må intet fund have
# (a løse rækker i baggrundsflisen · b Poppins-overskrift inde i baggrundsflisen · c versaler/spatiering · d flise uden 1 px #DEDEDE + skygge · e grå hjælpesætning · f over 12 px mellem fliser). probe-fejning.js, 390 og 1440.
KFEJ=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote('var FEJNING_PORT = 1;\n' + open(sys.argv[1]).read()))" "$ROD/tools/designlaas/probe-fejning.js")
for FEJB in "390 844" "1440 940"; do
  set -- $FEJB
  RAAFEJ=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=90000 --enable-logging=stderr --v=0 --screenshot="$MAAL/fejning-$1.png" "http://127.0.0.1:$PORT/sele.html?vis=dash&side=overblik&fil=index-sele.html&bred=$1&hoej=$2&kode=$KFEJ" 2>&1)
  UDFEJ=$(echo "$RAAFEJ" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE FEJNING')
  echo "${UDFEJ:-SELE FEJNING FEJL $1: ingen maaling}"
  echo "$UDFEJ" | grep -q "SELE FEJNING OK backstage $1" || HERO_OK=0
done
# TEMAMIK (REN FEJL efter låsen 20/11, Le Chef 24/12): »Tilføj idé til tema …« på Tema-fanen har husets mikrofon — synlig i feltet, taleToggle til feltet, rører hverken send-knappen eller teksten, trykfelt 44 × 44, et tryk starter talen (stubbet). probe-temamik.js, 390 og 1440. Faldt på 3981.
KTMK=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1]).read()))" "$ROD/tools/designlaas/probe-temamik.js")
for TMKB in "390 844" "1440 940"; do
  set -- $TMKB
  RAATMK=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=60000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/sele.html?vis=kunde&fil=index-sele.html%3Fselekode%3DHINGES2026&bred=$1&hoej=$2&kode=$KTMK" 2>&1)
  UDTMK=$(echo "$RAATMK" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE TEMAMIK')
  echo "${UDTMK:-SELE TEMAMIK FEJL $1: ingen maaling}" | cut -c1-900
  echo "$UDTMK" | grep -q "SELE TEMAMIK OK $1" || HERO_OK=0
done
# SYNLIGLAAST (Le Chef 24/12, SYNLIG-23-12): de rettede steder fra SYNLIG-målingen (listen SYNLIG_LAAST i probe-synlig.js) må ikke få fundet igen — porten fejer kun de låste sider (SYNLIG_PORT = 1), 390 og 1440. STOPPER porten; resten af SYNLIG er stadig rapport.
for SLB in "dash 390 844" "dash 1440 940"; do
  set -- $SLB
  KSLQ=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote('var SYNLIG_FLADE=\''+sys.argv[2]+'\';var SYNLIG_PORT=1;'+open(sys.argv[1]).read()))" "$ROD/tools/designlaas/probe-synlig.js" "$1")
  RAASL=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($2+40)),$(($3+60)) --virtual-time-budget=60000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/sele.html?vis=dash&side=overblik&fil=index-sele.html&bred=$2&hoej=$3&kode=$KSLQ" 2>&1)
  UDSL=$(echo "$RAASL" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE SYNLIG LAAST')
  echo "${UDSL:-SELE SYNLIG LAAST FEJL $1 $2: ingen maaling}" | cut -c1-900
  echo "$UDSL" | grep -q "SELE SYNLIG LAAST OK $1 $2" || HERO_OK=0
done
# FEJNING i kundeappen (Profil låst 23/12): samme fejeprøve på kundefladen; porten fejer kun de låste kundesider
for FEJK in "390 844" "1440 940"; do
  set -- $FEJK
  RAAFEK=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=90000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/sele.html?vis=kunde&fil=index-sele.html%3Fselekode%3DHINGES2026&bred=$1&hoej=$2&kode=$KFEJ" 2>&1)
  UDFEK=$(echo "$RAAFEK" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE FEJNING')
  echo "${UDFEK:-SELE FEJNING FEJL kunde $1: ingen maaling}" | cut -c1-900
  echo "$UDFEK" | grep -q "SELE FEJNING OK kunde $1" || HERO_OK=0
done
# PROFILFL (Le Chef 23/12 efter billedet af Profil): ingen grå »Lander i …«-linjer, Mere og et tomt Brandkit som rækkefliser med grå ramme, skygge og pil 8–12 px imellem (lås 13/12), grå ramme om hver flise (lås 23/12), og på computeren ingen huller mellem afsnittene. probe-profilfl.js, 390 og 1440. Faldt på kæde v2, består med FEJNING · PROFIL 2.
KPFL=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1]).read()))" "$ROD/tools/designlaas/probe-profilfl.js")
for PFLB in "390 844" "1440 940"; do
  set -- $PFLB
  RAAPFL=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=60000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/sele.html?vis=kunde&fil=index-sele.html%3Fselekode%3DHINGES2026&bred=$1&hoej=$2&kode=$KPFL" 2>&1)
  UDPFL=$(echo "$RAAPFL" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE PROFILFL')
  echo "${UDPFL:-SELE PROFILFL FEJL $1: ingen maaling}" | cut -c1-900
  echo "$UDPFL" | grep -q "SELE PROFILFL OK $1" || HERO_OK=0
done
# INDBAKKEN I BACKSTAGE (Ida 8/12: »To Do skal kun være under get shit done og ikke i indbakken! … jeg skal kunne handle på alle ting … slette dem også og lave ALT den navigation«): fire rammer, ingen to-do, rullemenu med slet og vej videre på hver flise, beskedfeltet fremme. probe-indbakke2.js, 390 og 1440.
KIB2=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1]).read()))" "$ROD/tools/designlaas/probe-indbakke2.js")
for IB2B in "390 844" "1440 940"; do
  set -- $IB2B
  RAAIB2=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=60000 --enable-logging=stderr --v=0 --screenshot="$MAAL/indbakke2-$1.png" "http://127.0.0.1:$PORT/sele.html?vis=dash&side=overblik&fil=index-sele.html&bred=$1&hoej=$2&kode=$KIB2" 2>&1)
  UDIB2=$(echo "$RAAIB2" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE INDBAKKE2')
  echo "${UDIB2:-SELE INDBAKKE2 FEJL $1: ingen maaling}"
  echo "$UDIB2" | grep -q "SELE INDBAKKE2 OK $1" || HERO_OK=0
done
# EKSEMPLET I 2.3 (Ida 8/12: »det skal være MEGET tydeligere at det er et eksempel« · »måske rød flise« · klik »Ja, sådan«): rød ramme og rødt bånd »Eksempel«, hele dagen lavt, ingen felter fjernet, kundens egen kalender uden rødt. probe-eksempel23.js, 390 og 1440.
KE23=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1]).read()))" "$ROD/tools/designlaas/probe-eksempel23.js")
for E23 in "390 844" "1440 940"; do
  set -- $E23
  RAAE23=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=60000 --enable-logging=stderr --v=0 --screenshot="$MAAL/eksempel23-$1.png" "http://127.0.0.1:$PORT/sele.html?vis=kunde&fil=index-sele.html%3Fselekode%3DHINGES2026&bred=$1&hoej=$2&kode=$KE23" 2>&1)
  UDE23=$(echo "$RAAE23" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE EKSEMPEL23')
  echo "${UDE23:-SELE EKSEMPEL23 FEJL $1: ingen maaling}"
  echo "$UDE23" | grep -q "SELE EKSEMPEL23 OK $1" || HERO_OK=0
done
# ALT KAN SLETTES I KONTOUDTOGET 2.3 (Ida 14/12: »jeg prøver nu at slette ting jeg har skrevet ind men det kan jeg ikke??? felterne bliver bare blå???« · »"Marker opgave som færdig"« · tiden ud af fliserne):
# probe-ktslet.js som kunde paa 390 og 1440 — kun teksten i flisen, tryk aabner flisen med husets runde sletteknap, den sletter, tom tekst sletter, en dag fjernes, »Tilfoej dag«, brugsvejledningen og knappen. Faldt paa 3666 (4 fund).
KKTSL=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1]).read()))" "$ROD/tools/designlaas/probe-ktslet.js")
for KTSB in "390 844" "1440 940"; do
  set -- $KTSB
  RAAKTS=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=40000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/sele.html?vis=kunde&fil=index-sele.html%3Fselekode%3DHINGES2026&bred=$1&hoej=$2&kode=$KKTSL" 2>&1)
  UDKTS=$(echo "$RAAKTS" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE KTSLET')
  echo "${UDKTS:-SELE KTSLET FEJL $1: ingen maaling}"
  echo "$UDKTS" | grep -q "SELE KTSLET OK $1" || HERO_OK=0
done
# FELTET I EN TOM DAG I 2.3 (Ida 8/12: »fjern mikrofonen« · »kun 1 sted og kan du give den baggrundsfarve« · klik »1 · Lys blå«): ét lyseblåt felt »Hvad lavede du her?« øverst uden mikrofon, det skrevne gemmes 06.00–07.00. probe-hvad3.js, 390 og 1440.
KH3=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1]).read()))" "$ROD/tools/designlaas/probe-hvad3.js")
for H3 in "390 844" "1440 940"; do
  set -- $H3
  RAAH3=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=60000 --enable-logging=stderr --v=0 --screenshot="$MAAL/hvad3-$1.png" "http://127.0.0.1:$PORT/sele.html?vis=kunde&fil=index-sele.html%3Fselekode%3DHINGES2026&bred=$1&hoej=$2&kode=$KH3" 2>&1)
  UDH3=$(echo "$RAAH3" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE HVAD3')
  echo "${UDH3:-SELE HVAD3 FEJL $1: ingen maaling}"
  echo "$UDH3" | grep -q "SELE HVAD3 OK $1" || HERO_OK=0
done
# OPGAVERNE I MODUL 2 HAR ÉN RANGORDEN (Ida 8/12: »hiraki hvorfor feltet?? alt for forvirrende??« · klik »Ja, sådan«): 2.4–2.8 har én overskrift (Idas første linje), ingen formålslinje »At …«, indledningen frit på siden, hvert spørgsmål ét sted, ingen hjælpesætninger, Rød · Gul · Grøn · Usikker, etiketten »Opgave« og knappen »Færdig« på én linje. probe-m2tekst.js, 390 og 1440.
KM2T=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1]).read()))" "$ROD/tools/designlaas/probe-m2tekst.js")
for M2T in "390 844" "1440 940"; do
  set -- $M2T
  RAAM2T=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=60000 --enable-logging=stderr --v=0 --screenshot="$MAAL/m2tekst-$1.png" "http://127.0.0.1:$PORT/sele.html?vis=kunde&fil=index-sele.html%3Fselekode%3DHINGES2026&bred=$1&hoej=$2&kode=$KM2T" 2>&1)
  UDM2T=$(echo "$RAAM2T" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE M2TEKST')
  echo "${UDM2T:-SELE M2TEKST FEJL $1: ingen maaling}"
  echo "$UDM2T" | grep -q "SELE M2TEKST OK $1" || HERO_OK=0
done
# KUNDETESTEN AF MODUL 2 (Ida 9/12: »sende 3 forskellige kunder igennem modul 2 og være kritiske«): de ni fejl, testkunderne fandt på v3550, holdes lukket — genvejen åbner opgaven i flisen, »Færdig« grå i tom opgave, ingen rullekasse, »Usikker« har luft, åben tanke klipper ikke, felterne vokser, kun røde i 2.5, tællerne på én linje, tom kalender viser »Vælg en dato«.
KM2K=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1]).read()))" "$ROD/tools/designlaas/probe-m2kunde.js")
for M2K in "390 844" "1440 940"; do
  set -- $M2K
  RAAM2K=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=60000 --enable-logging=stderr --v=0 --screenshot="$MAAL/m2kunde-$1.png" "http://127.0.0.1:$PORT/sele.html?vis=kunde&fil=index-sele.html%3Fselekode%3DHINGES2026&bred=$1&hoej=$2&kode=$KM2K" 2>&1)
  UDM2K=$(echo "$RAAM2K" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE M2KUNDE')
  echo "${UDM2K:-SELE M2KUNDE FEJL $1: ingen maaling}"
  echo "$UDM2K" | grep -q "SELE M2KUNDE OK $1" || HERO_OK=0
done
# »MARKÉR SOM FÆRDIG« UNDER VIDEOEN (Ida 9/12: »under videoen i højre side … halv højde … først rød når lektionen er ved ende« · klik »Ja, læg det ud«).
KKV=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1]).read()))" "$ROD/tools/designlaas/probe-knapvideo.js")
for KV in "390 844" "1440 940"; do
  set -- $KV
  RAAKV=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=60000 --enable-logging=stderr --v=0 --screenshot="$MAAL/knapvideo-$1.png" "http://127.0.0.1:$PORT/sele.html?vis=kunde&fil=index-sele.html%3Fselekode%3DHINGES2026&bred=$1&hoej=$2&kode=$KKV" 2>&1)
  UDKV=$(echo "$RAAKV" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE KNAPVIDEO')
  echo "${UDKV:-SELE KNAPVIDEO FEJL $1: ingen maaling}"
  echo "$UDKV" | grep -q "SELE KNAPVIDEO OK $1" || HERO_OK=0
done
# DEN LEKTION, MAN STÅR PÅ: HVID FLISE MED RØD RAMME (Ida 9/12: »flisen skal være hvid«, forslag 3).
KLR=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1]).read()))" "$ROD/tools/designlaas/probe-lekramme.js")
for LR in "390 844" "1440 940"; do
  set -- $LR
  RAALR=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=60000 --enable-logging=stderr --v=0 --screenshot="$MAAL/lekramme-$1.png" "http://127.0.0.1:$PORT/sele.html?vis=kunde&fil=index-sele.html%3Fselekode%3DHINGES2026&bred=$1&hoej=$2&kode=$KLR" 2>&1)
  UDLR=$(echo "$RAALR" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE LEKRAMME')
  echo "${UDLR:-SELE LEKRAMME FEJL $1: ingen maaling}"
  echo "$UDLR" | grep -q "SELE LEKRAMME OK $1" || HERO_OK=0
done
# NOTERNES VÆRKTØJSLINJE STÅR ALTID FREMME (Ida 9/12).
KNL=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1]).read()))" "$ROD/tools/designlaas/probe-notelinje.js")
for NL in "390 844" "1440 940"; do
  set -- $NL
  RAANL=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=60000 --enable-logging=stderr --v=0 --screenshot="$MAAL/notelinje-$1.png" "http://127.0.0.1:$PORT/sele.html?vis=kunde&fil=index-sele.html%3Fselekode%3DHINGES2026&bred=$1&hoej=$2&kode=$KNL" 2>&1)
  UDNL=$(echo "$RAANL" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE NOTELINJE')
  echo "${UDNL:-SELE NOTELINJE FEJL $1: ingen maaling}"
  echo "$UDNL" | grep -q "SELE NOTELINJE OK $1" || HERO_OK=0
done
# OPGAVENS NUMMER I MENUENS OPGAVEFLISE (Ida 9/12).
KON=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1]).read()))" "$ROD/tools/designlaas/probe-opgnr.js")
for ON in "390 844" "1440 940"; do
  set -- $ON
  RAAON=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=60000 --enable-logging=stderr --v=0 --screenshot="$MAAL/opgnr-$1.png" "http://127.0.0.1:$PORT/sele.html?vis=kunde&fil=index-sele.html%3Fselekode%3DHINGES2026&bred=$1&hoej=$2&kode=$KON" 2>&1)
  UDON=$(echo "$RAAON" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE OPGNR')
  echo "${UDON:-SELE OPGNR FEJL $1: ingen maaling}"
  echo "$UDON" | grep -q "SELE OPGNR OK $1" || HERO_OK=0
done
# OPGAVENS NAVN FRA ENERGIDA STUDIO I MENUEN (Ida 10/12: »titlen på opgaven bliver ikke ændret i menuen!«). Modproevet: faldt paa dcdd2134.
KNV=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1]).read()))" "$ROD/tools/designlaas/probe-opgnavn.js")
for NV in "390 844" "1440 940"; do
  set -- $NV
  RAANV=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=60000 --enable-logging=stderr --v=0 --screenshot="$MAAL/opgnavn-$1.png" "http://127.0.0.1:$PORT/sele.html?vis=kunde&fil=index-sele.html%3Fselekode%3DHINGES2026&bred=$1&hoej=$2&kode=$KNV" 2>&1)
  UDNV=$(echo "$RAANV" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE OPGNAVN')
  echo "${UDNV:-SELE OPGNAVN FEJL $1: ingen maaling}"
  echo "$UDNV" | grep -q "SELE OPGNAVN OK $1" || HERO_OK=0
done
# EN VIDEO, DER SPILLER, ER EN AKTIVITET (Ida 9/12, Hanne stod ikke som aktiv).
KPV=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1]).read()))" "$ROD/tools/designlaas/probe-pulsvideo.js")
for PV in "390 844" "1440 940"; do
  set -- $PV
  RAAPV=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=60000 --enable-logging=stderr --v=0 --screenshot="$MAAL/pulsvideo-$1.png" "http://127.0.0.1:$PORT/sele.html?vis=kunde&fil=index-sele.html%3Fselekode%3DHINGES2026&bred=$1&hoej=$2&kode=$KPV" 2>&1)
  UDPV=$(echo "$RAAPV" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE PULSVIDEO')
  echo "${UDPV:-SELE PULSVIDEO FEJL $1: ingen maaling}"
  echo "$UDPV" | grep -q "SELE PULSVIDEO OK $1" || HERO_OK=0
done
# PERIODE-MENUEN SKÆRER INTET AF (Ida 9/12: billede af »Seneste måned« med cirklerne skåret af).
KDK=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1]).read()))" "$ROD/tools/designlaas/probe-dropkant.js")
for DK in "390 844" "1440 940"; do
  set -- $DK
  RAADK=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=60000 --enable-logging=stderr --v=0 --screenshot="$MAAL/dropkant-$1.png" "http://127.0.0.1:$PORT/sele.html?vis=kunde&fil=index-sele.html%3Fselekode%3DHINGES2026&bred=$1&hoej=$2&kode=$KDK" 2>&1)
  UDDK=$(echo "$RAADK" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE DROPKANT')
  echo "${UDDK:-SELE DROPKANT FEJL $1: ingen maaling}"
  echo "$UDDK" | grep -q "SELE DROPKANT OK $1" || HERO_OK=0
done
# KUNDENAVNE MED STORT FORBOGSTAV I BACKSTAGE (Ida 9/12, »susanne Mikkelsen« i Aktive kunder lige nu).
KNS=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1]).read()))" "$ROD/tools/designlaas/probe-navnstor.js")
for NS in "390 844" "1440 940"; do
  set -- $NS
  RAANS=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=60000 --enable-logging=stderr --v=0 --screenshot="$MAAL/navnstor-$1.png" "http://127.0.0.1:$PORT/sele.html?vis=kunde&fil=index-sele.html%3Fselekode%3DHINGES2026&bred=$1&hoej=$2&kode=$KNS" 2>&1)
  UDNS=$(echo "$RAANS" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE NAVNSTOR')
  echo "${UDNS:-SELE NAVNSTOR FEJL $1: ingen maaling}"
  echo "$UDNS" | grep -q "SELE NAVNSTOR OK $1" || HERO_OK=0
done
# HCMAPPE · EN NY MAPPE I HEALTH COACH KAN BRUGES MED DET SAMME (Ida 14/12: »omg! nu har jeg oprettet en ny mappe i Health Coach - men kan INTET derinde!??!?!?!«):
# mappen åbner sit rum (stien Hjem › Health Coach › mappen) med ét plus, der tilbyder rummets valg, og en tekst kan lægges ind. Faldt på 3664 (tom flade, intet plus).
KHCM=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1]).read()))" "$ROD/tools/designlaas/probe-hcmappe.js")
for HM in "390 844" "1440 940"; do
  set -- $HM
  RAAHCM=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=60000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/sele.html?vis=dash&side=overblik&fil=index-sele.html&bred=$1&hoej=$2&kode=$KHCM" 2>&1)
  UDHCM=$(echo "$RAAHCM" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE HCMAPPE')
  echo "${UDHCM:-SELE HCMAPPE FEJL $1: ingen maaling}"
  echo "$UDHCM" | grep -q "SELE HCMAPPE OK $1" || HERO_OK=0
done
# EGETPLUS · HVER SIDE EJER SIT PLUS (Ida 14/12: »jeg kan ikke oprette eller gøre noget i content studio??!?!!«): hvert menupunkt i Backstage åbnes direkte og fra Mails;
# plusset skal være det samme begge veje (aldrig lånt), og Content Studio har sit eget. Faldt på 3664 (Content Studio: intet/lånt »Ny mappe«; Energida Studio lånte fra Mails på 1440).
KEP=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1]).read()))" "$ROD/tools/designlaas/probe-egetplus.js")
for EP in "390 844" "1440 940"; do
  set -- $EP
  RAAEP=$(${TO/90/300} "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=240000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/sele.html?vis=dash&side=overblik&fil=index-sele.html&bred=$1&hoej=$2&kode=$KEP" 2>&1)
  UDEP=$(echo "$RAAEP" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE EGETPLUS ')
  echo "${UDEP:-SELE EGETPLUS FEJL $1: ingen maaling}"
  echo "$UDEP" | grep -q "SELE EGETPLUS OK $1" || HERO_OK=0
done
# HJEMS TO-DO VISER LISTEN, NÅR DEN ER HENTET (Ida 10/12: »alle mine to-dos er sletteT????« — de lå i basen).
KTH=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1]).read()))" "$ROD/tools/designlaas/probe-todohjem.js")
for TH in "390 844" "1440 940"; do
  set -- $TH
  RAATH=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=60000 --enable-logging=stderr --v=0 --screenshot="$MAAL/todohjem-$1.png" "http://127.0.0.1:$PORT/sele.html?vis=dash&side=overblik&fil=index-sele.html&bred=$1&hoej=$2&kode=$KTH" 2>&1)
  UDTH=$(echo "$RAATH" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE TODOHJEM')
  echo "${UDTH:-SELE TODOHJEM FEJL $1: ingen maaling}"
  echo "$UDTH" | grep -q "SELE TODOHJEM OK $1" || HERO_OK=0
done
# ALLE OPGAVER: »GEM ÆNDRINGER« HVOR KUNDEN SKRIVER ELLER VÆLGER, OG SIDSTE SIDE »MARKER OPGAVE SOM FÆRDIG« (Ida 14/12 22.12).
KOA=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1]).read()))" "$ROD/tools/designlaas/probe-opgknapalle.js")
for OA in "390 844" "1440 940"; do
  set -- $OA
  RAAOA=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=300000 --enable-logging=stderr --v=0 --screenshot="$MAAL/opgknapalle-$1.png" "http://127.0.0.1:$PORT/sele.html?vis=kunde&fil=index-sele.html%3Fselekode%3DHINGES2026&bred=$1&hoej=$2&kode=$KOA" 2>&1)
  UDOA=$(echo "$RAAOA" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE OPGKNAPALLE')
  echo "${UDOA:-SELE OPGKNAPALLE FEJL $1: ingen maaling}"
  echo "$UDOA" | grep -q "SELE OPGKNAPALLE OK $1" || HERO_OK=0
done
# DEN RØDE KNAP I 2.4 GØR NOGET (Hans og Mette 14/12 21.58): 2.3 → farve i 2.4 → rød knap → 3-4 udført; uden farver grå knap og husets besked; 2.5–2.8 afsluttes.
KGJ=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1]).read()))" "$ROD/tools/designlaas/probe-gjort.js")
for GJ in "390 844" "1440 940"; do
  set -- $GJ
  RAAGJ=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=60000 --enable-logging=stderr --v=0 --screenshot="$MAAL/gjort-$1.png" "http://127.0.0.1:$PORT/sele.html?vis=kunde&fil=index-sele.html%3Fselekode%3DHINGES2026&bred=$1&hoej=$2&kode=$KGJ" 2>&1)
  UDGJ=$(echo "$RAAGJ" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE GJORT')
  echo "${UDGJ:-SELE GJORT FEJL $1: ingen maaling}"
  echo "$UDGJ" | grep -q "SELE GJORT OK $1" || HERO_OK=0
done
# OPGAVERNES KNAPPER SOM UNDER LEKTIONEN + »VIDERE TIL NÆSTE LEKTION« (Ida 10/12).
KVI=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1]).read()))" "$ROD/tools/designlaas/probe-videre.js")
for VI in "390 844" "1440 940"; do
  set -- $VI
  RAAVI=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=60000 --enable-logging=stderr --v=0 --screenshot="$MAAL/videre-$1.png" "http://127.0.0.1:$PORT/sele.html?vis=kunde&fil=index-sele.html%3Fselekode%3DHINGES2026&bred=$1&hoej=$2&kode=$KVI" 2>&1)
  UDVI=$(echo "$RAAVI" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE VIDERE')
  echo "${UDVI:-SELE VIDERE FEJL $1: ingen maaling}"
  echo "$UDVI" | grep -q "SELE VIDERE OK $1" || HERO_OK=0
done
# CIRKLEN I »DET SKAL GØRES« MARKERER ET OPSLAG SOM LAVET, ÅBNER IKKE BRIEFEN (Ida 7/12 + 10/12).
KCI=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1]).read()))" "$ROD/tools/designlaas/probe-cirkel.js")
for CI in "390 844" "1440 940"; do
  set -- $CI
  RAACI=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=60000 --enable-logging=stderr --v=0 --screenshot="$MAAL/cirkel-$1.png" "http://127.0.0.1:$PORT/sele.html?vis=kunde&fil=index-sele.html%3Fselekode%3DHINGES2026&bred=$1&hoej=$2&kode=$KCI" 2>&1)
  UDCI=$(echo "$RAACI" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE CIRKEL')
  echo "${UDCI:-SELE CIRKEL FEJL $1: ingen maaling}"
  echo "$UDCI" | grep -q "SELE CIRKEL OK $1" || HERO_OK=0
done
# »LAVET« I »DET SKAL GØRES« (Le Chef 12/12, bygget SLUKKET bag HF_LAVET_TIL; proben tænder den selv): markér, »Lavet« med fyldt cirkel efter genindlæsning, fortryd i basen, også fra kvitteringen og for en opgave.
KHFL=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1]).read()))" "$ROD/tools/designlaas/probe-hflavet.js")
for HFL in "390 844" "1440 940"; do
  set -- $HFL
  RAAHFL=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=60000 --enable-logging=stderr --v=0 --screenshot="$MAAL/hflavet-$1.png" "http://127.0.0.1:$PORT/sele.html?vis=kunde&fil=index-sele.html%3Fselekode%3DHINGES2026&bred=$1&hoej=$2&kode=$KHFL" 2>&1)
  UDHFL=$(echo "$RAAHFL" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE HFLAVET')
  echo "${UDHFL:-SELE HFLAVET FEJL $1: ingen maaling}"
  echo "$UDHFL" | grep -q "SELE HFLAVET OK $1" || HERO_OK=0
done
# IBTALBUND (ren fejl 29/12, Ny kunde-tråden på 4045): Indbakkens tal i Backstages bundmenu talte alle ventende rækker uden Indbakkens filter og ingen samtaler (»3«, hvor der stod 1).
# probe-ibtalbund.js (admin): tre ventende rækker, Indbakken viser én; bundmenuens tal = Indbakkens tal (ibTal), også når det skifter. Faldt på 4050.
KIBB=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1], encoding='utf-8').read()))" "$ROD/tools/designlaas/probe-ibtalbund.js")
for IBBB in "390 844" "1440 940"; do
  set -- $IBBB
  RAAIBB=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=60000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/sele.html?fil=index-sele.html&side=overblik&bred=$1&hoej=$2&kode=$KIBB" 2>&1)
  UDIBB=$(echo "$RAAIBB" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE IBTALBUND')
  echo "${UDIBB:-SELE IBTALBUND FEJL $1: ingen maaling (admin)}" | sed "s/^/[admin $1] /"
  echo "$UDIBB" | grep -q "SELE IBTALBUND OK $1" || HERO_OK=0
done
# UGETAELSTORY (ren fejl 29/12, Ny kunde-tråden på 4045): Planlægningens gennemgang talte storyen »Opbygning til deling« som et af ugens opslag (»Ugen er fuld · 3 opslag«, sidste forslag skjult); tilbageblikket også.
# probe-ugetaelstory.js: ugemål = ugens opslag + 1, to opslag og en delings-story → ét forslag, »Ligger allerede« uden storyen; tilbageblikket tæller to opslag og en story som 2. Faldt på 4047.
KUTS=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1], encoding='utf-8').read()))" "$ROD/tools/designlaas/probe-ugetaelstory.js")
for UTSB in "390 844" "1440 940"; do
  set -- $UTSB
  RAAUTS=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=60000 --enable-logging=stderr --v=0 --screenshot="$MAAL/ugetaelstory-$1.png" "http://127.0.0.1:$PORT/sele.html?vis=kunde&fil=index-sele.html%3Fselekode%3DHINGES2026&bred=$1&hoej=$2&kode=$KUTS" 2>&1)
  UDUTS=$(echo "$RAAUTS" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE UGETAELSTORY')
  echo "${UDUTS:-SELE UGETAELSTORY FEJL $1: ingen maaling}"
  echo "$UDUTS" | grep -q "SELE UGETAELSTORY OK $1" || HERO_OK=0
done
# OPGAVESYNLIG (ren fejl 29/12, Idas egen melding via Chef): en opgave på kundens Forside følger opslagets vindue under »I dag« (frist senest i dag + 3), og en opgave uden frist står under »I dag« og den aktuelle uge, nederst.
# probe-opgavesynlig.js: fem opgaver (i dag, i morgen, +3, +4, uden frist) under »I dag«, ugen og »Alle« på Forsiden og telefonens Content kalender, i dag, 31/12 og 1/1; YOU GOT THIS uændret bag vagten. Faldt på 4046.
KOSY=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1], encoding='utf-8').read()))" "$ROD/tools/designlaas/probe-opgavesynlig.js")
for OSYB in "390 844" "1440 940"; do
  set -- $OSYB
  RAAOSY=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=90000 --enable-logging=stderr --v=0 --screenshot="$MAAL/opgavesynlig-$1.png" "http://127.0.0.1:$PORT/sele.html?vis=kunde&fil=index-sele.html%3Fselekode%3DHINGES2026&bred=$1&hoej=$2&kode=$KOSY" 2>&1)
  UDOSY=$(echo "$RAAOSY" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE OPGAVESYNLIG')
  echo "${UDOSY:-SELE OPGAVESYNLIG FEJL $1: ingen maaling}"
  echo "$UDOSY" | grep -q "SELE OPGAVESYNLIG OK $1" || HERO_OK=0
done
# STORYTX (ren fejl 22/12, regel 6; UX-traaden paa live): feltet under »Tekster« i storyserien skar teksten over paa 390 (et felt paa en linje, der foerst voksede ved skrivning).
# probe-storytx.js aabner en story-brief med lang tekst og lang pladsholder og kraever, at hvert felt viser hele teksten. Faldt paa 3925, bestaar efter.
KSTX=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1], encoding='utf-8').read()))" "$ROD/tools/designlaas/probe-storytx.js")
for STXB in "390 844" "1440 940"; do
  set -- $STXB
  RAASTX=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=60000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/sele.html?vis=kunde&fil=index-sele.html%3Fselekode%3DHINGES2026&bred=$1&hoej=$2&kode=$KSTX" 2>&1)
  UDSTX=$(echo "$RAASTX" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE STORYTX')
  echo "${UDSTX:-SELE STORYTX FEJL $1: ingen maaling}" | cut -c1-900
  echo "$UDSTX" | grep -q "SELE STORYTX OK $1" || HERO_OK=0
done
# STORYMIK (ren fejl 22/12, regel 6; byggetraadens 1:1 af STORYFUNK): i storyens redigering manglede mikrofonen i Spoergsmaal, Svar og Tekst (laasen 20/11 »mikrofonen fjernes aldrig fra fritekstfelter«).
# probe-storymik.js aabner Tekst og Maaling i storyen og kraever husets mikrofon (36, taleToggle med feltets id) inde i hvert felt. Faldt paa 3932, bestaar efter.
KSMK=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1], encoding='utf-8').read()))" "$ROD/tools/designlaas/probe-storymik.js")
for SMKB in "390 844" "1440 940"; do
  set -- $SMKB
  RAASMK=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=60000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/sele.html?vis=kunde&fil=index-sele.html%3Fselekode%3DHINGES2026&bred=$1&hoej=$2&kode=$KSMK" 2>&1)
  UDSMK=$(echo "$RAASMK" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE STORYMIK')
  echo "${UDSMK:-SELE STORYMIK FEJL $1: ingen maaling}" | cut -c1-900
  echo "$UDSMK" | grep -q "SELE STORYMIK OK $1" || HERO_OK=0
done
# SF12 (ren fejl 22/12, regel 6; byggetraadens 1:1 af STORYFUNK): storyens vaerktoejslinje og underlinje stod med 8 px mellem fliserne (laasen 17/12: 12 px mellem knapper).
# probe-sf12.js kraever 12 px mellem hver flise, lige brede fliser paa en linje, og at storyen ikke springer ved Tekst. Faldt paa 3932, bestaar efter.
KSF12=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1], encoding='utf-8').read()))" "$ROD/tools/designlaas/probe-sf12.js")
for SF12B in "390 844" "1440 940"; do
  set -- $SF12B
  RAASF12=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=60000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/sele.html?vis=kunde&fil=index-sele.html%3Fselekode%3DHINGES2026&bred=$1&hoej=$2&kode=$KSF12" 2>&1)
  UDSF12=$(echo "$RAASF12" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE SF12')
  echo "${UDSF12:-SELE SF12 FEJL $1: ingen maaling}" | cut -c1-900
  echo "$UDSF12" | grep -q "SELE SF12 OK $1" || HERO_OK=0
done
# STORYMOBIL (REN FEJL, UX-traaden 23/12 i mobil-runden paa live 3943; Le Chefs fordeling; Idas laas 22/12 »man skal hele tiden kunne se billedet«): paa telefonen laa storyens aabne vaerktoej under bundmenuen,
# billedet rullede vaek, naar man skrev, vaerktoejets flade kunne rulles 7 px (graa bjaelke), og linjen blev skaaret af inde i kortet. probe-storymobil.js aabner en rigtig story i appen. Faldt paa 3944, bestaar efter.
KSTMB=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1], encoding='utf-8').read()))" "$ROD/tools/designlaas/probe-storymobil.js")
for STMBB in "390 844" "1440 940"; do
  set -- $STMBB
  RAASTMB=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=60000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/sele.html?vis=kunde&fil=index-sele.html%3Fselekode%3DHINGES2026&bred=$1&hoej=$2&kode=$KSTMB" 2>&1)
  UDSTMB=$(echo "$RAASTMB" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE STORYMOBIL')
  echo "${UDSTMB:-SELE STORYMOBIL FEJL $1: ingen maaling}" | cut -c1-900
  echo "$UDSTMB" | grep -q "SELE STORYMOBIL OK $1" || HERO_OK=0
done
# SLIDEMOBIL (REN FEJL, UX-traaden 23/12 i mobil-runden paa live 3943; Le Chefs fordeling; Idas laas 22/12 »billedet altid synligt oeverst og vaerktoejerne paa en linje lige under, kun det valgte aabent«): paa telefonen stod
# karrusellens Tekster, felt, note, Skrift, Effekt og Farve aabne paa en gang, saa billedet rullede vaek; tekstfeltet og noten havde ingen mikrofon og et traekhaandtag. Faldt paa 3944, bestaar efter.
KSLMB=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1], encoding='utf-8').read()))" "$ROD/tools/designlaas/probe-slidemobil.js")
for SLMBB in "390 844" "1440 940"; do
  set -- $SLMBB
  RAASLMB=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=60000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/sele.html?vis=kunde&fil=index-sele.html%3Fselekode%3DHINGES2026&bred=$1&hoej=$2&kode=$KSLMB" 2>&1)
  UDSLMB=$(echo "$RAASLMB" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE SLIDEMOBIL')
  echo "${UDSLMB:-SELE SLIDEMOBIL FEJL $1: ingen maaling}" | cut -c1-900
  echo "$UDSLMB" | grep -q "SELE SLIDEMOBIL OK $1" || HERO_OK=0
done
# STORYRYD (UX-traaden 23/12, Le Chefs ordre med Idas ord »det her foer og efter opslaget skal helt fjernes!!«, »billede skal ogsaa fjernes det uploader man jo direkte i placeholderen« og »Fjern det der Opslaget deles i instagram??«):
# storyen har intet Foer/Efter opslaget, intet Billede i linjen, ingen maerkat paa billedet og »Story 1« uden versaler; tryk paa billedet giver Byt billede/Slet og Skift baggrund. Faldt paa 3944, bestaar efter.
KSTRY=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1], encoding='utf-8').read()))" "$ROD/tools/designlaas/probe-storyryd.js")
for STRYB in "390 844" "1440 940"; do
  set -- $STRYB
  RAASTRY=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=60000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/sele.html?vis=kunde&fil=index-sele.html%3Fselekode%3DHINGES2026&bred=$1&hoej=$2&kode=$KSTRY" 2>&1)
  UDSTRY=$(echo "$RAASTRY" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE STORYRYD')
  echo "${UDSTRY:-SELE STORYRYD FEJL $1: ingen maaling}" | cut -c1-900
  echo "$UDSTRY" | grep -q "SELE STORYRYD OK $1" || HERO_OK=0
done
# STORYKNIB (REN FEJL 23/12; Ida via byggetraaden: »naar jeg proever at knibe teksten sammen gaar det helt galt«): to fingre (touch) paa storyens tekst knibes mindre/spredes stoerre,
# teksten staar stille, ingen filvaelger, intet vaerktoejsskift, en finger flytter stadig. Faldt paa STORYRYD, bestaar efter.
KSTKN=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1], encoding='utf-8').read()))" "$ROD/tools/designlaas/probe-storyknib.js")
for STKNB in "390 844" "1440 940"; do
  set -- $STKNB
  RAASTKN=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=60000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/sele.html?vis=kunde&fil=index-sele.html%3Fselekode%3DHINGES2026&bred=$1&hoej=$2&kode=$KSTKN" 2>&1)
  UDSTKN=$(echo "$RAASTKN" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE STORYKNIB')
  echo "${UDSTKN:-SELE STORYKNIB FEJL $1: ingen maaling}" | cut -c1-900
  echo "$UDSTKN" | grep -q "SELE STORYKNIB OK $1" || HERO_OK=0
done
# REDRUM (SLUKKET nyt design, UX-traaden 23/12; Le Chef med Idas ord »det er meget mere det her layout jeg vil have naar man arbejder med et billede«): redigeringsrummet som CapCut,
# slukket = som i dag; taendt = x og Download oeverst, billedet i midten, det aabne vaerktoej, EEN linje nederst, Edits' skrifter, hvid boks, x lukker.
KRDRM=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1], encoding='utf-8').read()))" "$ROD/tools/designlaas/probe-redrum.js")
for RDRMB in "390 844" "1440 940"; do
  set -- $RDRMB
  RAASRDRM=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=60000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/sele.html?vis=kunde&fil=index-sele.html%3Fselekode%3DHINGES2026&bred=$1&hoej=$2&kode=$KRDRM" 2>&1)
  UDRDRM=$(echo "$RAASRDRM" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE REDRUM')
  echo "${UDRDRM:-SELE REDRUM FEJL $1: ingen maaling}" | cut -c1-900
  echo "$UDRDRM" | grep -q "SELE REDRUM OK $1" || HERO_OK=0
done
# SS12 (ren fejl 22/12, regel 6; 1:1 af SF12): storyens top, »Tekst 1 / + Tekst« og feltet med skraldespanden stod med 8 px mellem knapperne (laasen 17/12: 12 px).
# probe-ss12.js kraever 12 px mellem synlige naboer i de tre raekker, og at storyen ikke springer ved Tekst. Faldt paa 3934, bestaar efter.
KSS12=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1], encoding='utf-8').read()))" "$ROD/tools/designlaas/probe-ss12.js")
for SS12B in "390 844" "1440 940"; do
  set -- $SS12B
  RAASS12=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=60000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/sele.html?vis=kunde&fil=index-sele.html%3Fselekode%3DHINGES2026&bred=$1&hoej=$2&kode=$KSS12" 2>&1)
  UDSS12=$(echo "$RAASS12" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE SS12')
  echo "${UDSS12:-SELE SS12 FEJL $1: ingen maaling}" | cut -c1-900
  echo "$UDSS12" | grep -q "SELE SS12 OK $1" || HERO_OK=0
done
# OVERSKRIFTUDE (DESIGNLAAS 22/12 kl. ca. 23.10, Ida ordret: »poppins overskrifterne skal også udenfor baggrundsrammen vil du ikke sørge for det står i designlåsen«): Poppins-overskrifter
# (dagsoverskrifter, afsnitsoverskrifter, sektionsnavne) staar UDEN FOR baggrundsfliser og -rammer, lige over dem. probe-overskriftude.js gaar kundeappens og Backstages sider igennem
# paa 390 og 1440 og skriver hvert sted, hvor en overskrift staar INDE i en flise. GROV PROEVE, DER FOERST KUN ADVARER: stederne rettes én ad gangen; saa goeres den blokerende.
# BLOKERENDE (Le Chef 23/12) for kundens forside, naar kontakten HJOVK er taendt (hjovkTil): proeven skriver da »SELE OVERSKRIFTUDE FEJL«, og HERO_OK=0. Alle andre sider (og forsiden slukket) advarer som foer.
for OUB in "kunde 390 844" "dash 390 844" "kunde 1440 940" "dash 1440 940"; do
  set -- $OUB
  KOU=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote('var OU_FLADE=\"'+sys.argv[2]+'\";'+open(sys.argv[1], encoding='utf-8').read()))" "$ROD/tools/designlaas/probe-overskriftude.js" "$1")
  [ "$1" = "dash" ] && VISOU="vis=dash&side=overblik&" || VISOU="vis=kunde&"
  RAAOU=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($2+40)),$(($3+60)) --virtual-time-budget=120000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/sele.html?${VISOU}fil=index-sele.html%3Fselekode%3DHINGES2026&bred=$2&hoej=$3&kode=$KOU" 2>&1)
  UDOU=$(echo "$RAAOU" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE OVERSKRIFTUDE')
  echo "${UDOU:-SELE OVERSKRIFTUDE ADVARSEL $1 $2: ingen maaling fra chromium}" | cut -c1-400
  echo "$UDOU" | grep -q "SELE OVERSKRIFTUDE FEJL" && HERO_OK=0   # BLOKERENDE KUN paa kundens forside, naar kontakten HJOVK er taendt (Le Chef 23/12); de andre sider advarer stadig
done
# HFRKKANT (byggetraaden 22/12 paa live 3922; Le Chef: ren fejl, regel 6): paa kundens forside stod den graa linje over titlen 2 px over raekkens kant, naar titlen fyldte tre linjer
# (raekken havde fast hoejde 80). probe-hfrkkant.js: al tekst i »I dag« mindst 6 px inde i raekken, og en kort raekke er stadig 80. Faldt paa 3923, bestaar efter.
KHRK=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1], encoding='utf-8').read()))" "$ROD/tools/designlaas/probe-hfrkkant.js")
for HRKB in "390 844" "1440 940"; do
  set -- $HRKB
  RAAHRK=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=60000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/sele.html?vis=kunde&fil=index-sele.html%3Fselekode%3DHINGES2026&bred=$1&hoej=$2&kode=$KHRK" 2>&1)
  UDHRK=$(echo "$RAAHRK" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE HFRKKANT')
  echo "${UDHRK:-SELE HFRKKANT FEJL $1: ingen maaling}" | cut -c1-900
  echo "$UDHRK" | grep -q "SELE HFRKKANT OK $1" || HERO_OK=0
done
# UGENSCM (Ida flere gange, 23/12 via Le Chef: »Ugens møde« skal hedde »Ugens contentmøde«): møde-arket og aftale-arket fra plusset har chippen »Ugens contentmøde« og ingen synlig »Ugens møde«. Faldt paa 3946, bestaar efter.
KUCM=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1], encoding='utf-8').read()))" "$ROD/tools/designlaas/probe-ugenscm.js")
for UCMB in "390 844" "1440 940"; do
  set -- $UCMB
  RAAUCM=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=60000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/sele.html?vis=kunde&fil=index-sele.html%3Fselekode%3DHINGES2026&bred=$1&hoej=$2&kode=$KUCM" 2>&1)
  UDUCM=$(echo "$RAAUCM" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE UGENSCM')
  echo "${UDUCM:-SELE UGENSCM FEJL $1: ingen maaling}" | cut -c1-900
  echo "$UDUCM" | grep -q "SELE UGENSCM OK $1" || HERO_OK=0
done
# UGENSCM2 (Idas egen rettelse 23/12, UGENSCM; Le Chef 24/12: »Ugens contentmøde« i HELE appen): probe-ugenscm2.js gennemgår appens tekster (kun den gemte titel i kunde_aftaler må sige »Ugentlig contentplanlægning«)
# og det viste med et møde i kalenderen — kundens forside, Kalenderen, mødesiden, Planlægning, Tøm hovedet, plusset og møde-arket; Backstage Hjem, aftalerne, kundesiden og Tøm hovedet. Faldt på 3987, består med rettelsen.
KUC2=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1], encoding='utf-8').read()))" "$ROD/tools/designlaas/probe-ugenscm2.js")
KUC2D=$(printf 'var UCM2_DASH = true;\n' | cat - "$ROD/tools/designlaas/probe-ugenscm2.js" | python3 -c "import urllib.parse,sys;print(urllib.parse.quote(sys.stdin.read()))")
for UC2B in "390 844 kunde" "1440 940 kunde" "390 844 dash" "1440 940 dash"; do
  set -- $UC2B
  if [ "$3" = "dash" ]; then UC2U="vis=dash&side=overblik&fil=index-sele.html&bred=$1&hoej=$2&kode=$KUC2D"; else UC2U="vis=kunde&fil=index-sele.html%3Fselekode%3DHINGES2026&bred=$1&hoej=$2&kode=$KUC2"; fi
  RAAUC2=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=60000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/sele.html?$UC2U" 2>&1)
  UDUC2=$(echo "$RAAUC2" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE UGENSCM2' | grep -av 'SELE UGENSCM2 INFO')
  echo "${UDUC2:-SELE UGENSCM2 FEJL $1: ingen maaling ($3)}" | sed "s/^/[$3 $1] /" | cut -c1-900
  echo "$UDUC2" | grep -q "SELE UGENSCM2 OK $1" || HERO_OK=0
done
# AFTVIS (ren fejl 24/12, Le Chef: »En aftale, kunden selv har navngivet, må aldrig få et andet navn i visningen (kundens ord er kundens).«): aftVisTitel omdøbte enhver titel, der INDEHOLDT »contentplanl« eller »planlægningsdag«.
# probe-aftvis.js: hjælperen + to kundeaftaler (»Planlægningsdag med Mette«, »Contentplanlægning Q1«) står ordret på forsiden, i Kalenderen, i Backstage Hjem og kundekortets aftaleliste; den gemte »Ugentlig contentplanlægning« vises som »Ugens contentmøde«. Faldt på 3995, består med rettelsen.
KAFV=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1], encoding='utf-8').read()))" "$ROD/tools/designlaas/probe-aftvis.js")
KAFVD=$(printf 'var AFTVIS_DASH = true;\n' | cat - "$ROD/tools/designlaas/probe-aftvis.js" | python3 -c "import urllib.parse,sys;print(urllib.parse.quote(sys.stdin.read()))")
for AFVB in "390 844 kunde" "1440 940 kunde" "390 844 dash" "1440 940 dash"; do
  set -- $AFVB
  if [ "$3" = "dash" ]; then AFVU="vis=dash&side=overblik&fil=index-sele.html&bred=$1&hoej=$2&kode=$KAFVD"; else AFVU="vis=kunde&fil=index-sele.html%3Fselekode%3DHINGES2026&bred=$1&hoej=$2&kode=$KAFV"; fi
  RAAAFV=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=60000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/sele.html?$AFVU" 2>&1)
  UDAFV=$(echo "$RAAAFV" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE AFTVIS' | grep -av 'SELE AFTVIS INFO')
  echo "${UDAFV:-SELE AFTVIS FEJL $1: ingen maaling ($3)}" | sed "s/^/[$3 $1] /" | cut -c1-900
  echo "$UDAFV" | grep -q "SELE AFTVIS OK $1" || HERO_OK=0
done
# TEAMVAEK (Ida 26/12: »jeg tror faktisk jeg har besluttet at slette og droppe den der kollegakode - teamadgang - der er ingen der bruger det!«; Le Chefs afgørelse 26/12): kun lag A bag kontakten TEAM_TIL — SLUKKET i koden efter Idas ja 26/12 via Le Chef (»vi skal have fjernet dette med kollegakoden også«, »Ja, fjern det«); prøven kræver slukket uden egen kontakt og tænder selv den gamle form.
# probe-teamvaek.js som YOU GOT THIS-prøvekunde paa 390 og 1440: slukket intet Team-afsnit i Profil, intet kald til inviter-kollega, »Jeg har en kode« med YGT-koden gaar ikke til teamProfilStart, intet kollega-trin i velkomsten;
# »Så er du klar« siger slukket præcis »Jeg har sendt dig en mail med din adgang. Læs den, og gem den.« (Le Chef 26/12), taendt Idas sætning med »og din kollegakode«;
# taendt som i dag; personlisten, chips i »Det skal gøres«, »Hvem laver indholdet?« og tildelingen er ens slukket og taendt. Faldt paa 4006 med kontakten slukket foer rettelsen, bestaar med rettelsen.
KTVK=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1], encoding='utf-8').read()))" "$ROD/tools/designlaas/probe-teamvaek.js")
for TVKB in "390 844" "1440 940"; do
  set -- $TVKB
  RAATVK=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=60000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/sele.html?vis=kunde&fil=index-sele.html%3Fselekode%3DHINGES2026&bred=$1&hoej=$2&kode=$KTVK" 2>&1)
  UDTVK=$(echo "$RAATVK" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE TEAMVAEK' | grep -av 'SELE TEAMVAEK INFO')
  echo "${UDTVK:-SELE TEAMVAEK FEJL $1: ingen maaling}" | cut -c1-900
  echo "$UDTVK" | grep -q "SELE TEAMVAEK OK $1: [0-9][0-9]* tjek" || { echo "SELE TEAMVAEK FEJL $1: ingen OK-linje"; HERO_OK=0; }
done
# VERSALUGE (ren fejl 22/12, regel 6; byggetraadens designkontrol paa live 3925): »UGE 52« stod i versaler med spatiering over datostriben paa kundens forside — laasen 11/12 INGEN VERSALER.
# VERSALHJEM maalte kun Backstages Hjem. probe-versaluge.js maaler forsiden (denne og naeste uge) og Opgave 1's roede forside (titlen i Didot uden versaler; kun »Opgave N« maa). Faldt paa 3925, bestaar efter.
KVSK=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1], encoding='utf-8').read()))" "$ROD/tools/designlaas/probe-versaluge.js")
for VSKB in "390 844" "1440 940"; do
  set -- $VSKB
  RAAVSK=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=60000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/sele.html?vis=kunde&fil=index-sele.html%3Fselekode%3DHINGES2026&bred=$1&hoej=$2&kode=$KVSK" 2>&1)
  UDVSK=$(echo "$RAAVSK" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE VERSALUGE')
  echo "${UDVSK:-SELE VERSALUGE FEJL $1: ingen maaling}" | cut -c1-900
  echo "$UDVSK" | grep -q "SELE VERSALUGE OK $1" || HERO_OK=0
done
# HJOVK (DESIGNLAAS 22/12 kl. ca. 23.10, Ida ordret: »poppins overskrifterne skal også udenfor baggrundsrammen vil du ikke sørge for det står i designlåsen«; Idas spørgsmål 23/12: »hvornår bliver acorns dashboard
# tilpasset så poppins overskrifterne står udenfor fliserne?«): probe-hjovk.js tænder kontakten (slukket bag hjovkTil) og kræver paa 390 og 1440, at ingen Poppins-overskrift paa kundens forside staar inde i en
# baggrundsflise, at »I dag«, »Det skal gøres« og »Kommende opslag« staar 16/12 px over deres flise, samme tekster som slukket, ingen versaler, ingen nye roede flader, titlen paa én linje, intet over kanten, lige brede fliser.
# Tillaeg 23/12 (Ida: »Opbygning til deling skal IKKE med … datosymbolet«; Le Chef: »Kommende aftaler« med ugens contentmøde): kun opslag i Kommende opslag med datobrik og titel paa én linje,
# »Kommende aftaler« med højst 3 rækker, mødet om 6 dage altid med, samme datobrik, »Tirsdag kl. 10.00–11.00«, og en dag uden data. Kunde ACORNS2026, 390 · 1024 · 1440.
# Faldt paa live 3944 med kontakten tændt (koden uroert), bestaar med rettelsen.
cp "$ROD/tools/designlaas/probe-hjovk.js" "$MAAL/probe-hjovk.js"   # som fil (kodefil), ikke i adressen: med KALFLISER-afløseren (Chef 30/12) blev prøven over ca. 64 KB i adressen, og Chrome lukkede uden et ord (som HJOVS 23/12)
for HOVB in "390 844" "1024 800" "1440 940"; do
  set -- $HOVB
  RAAHOV=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=60000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/sele.html?vis=kunde&fil=index-sele.html%3Fselekode%3DACORNS2026&bred=$1&hoej=$2&kodefil=probe-hjovk.js" 2>&1)
  UDHOV=$(echo "$RAAHOV" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE HJOVK')
  echo "${UDHOV:-SELE HJOVK FEJL $1: ingen maaling}" | cut -c1-900
  echo "$UDHOV" | grep -q "SELE HJOVK OK $1" || HERO_OK=0
done
# KAFT (Ida 22/12, ordret: »kommende aftaler fremgår ikke på kundens forside nu!!! Det er en kæmpe fejl! Det skal stå over det skal gøres«; »kommende aftaler skal stå øverst i højre hjørne«): probe-kaft.js med kontakten HJOVK —
# computer: »Kommende aftaler« øverst i højre spalte over »Det skal gøres«; telefon: I dag · Kommende opslag · Kommende aftaler · Det skal gøres; hver aftale i egen flise med 1 px #DEDEDE og skygge;
# mødet hedder »Ugens contentmøde« (Idas rettelse 23/12, UGENSCM); et tryk åbner »Ret aftalen« med titlen, og mødet åbner mødesiden. Halvfærdig 22/12 (tryk åbnede ikke); faldt på 3919 hos HINGES2026 og ACORNS2026.
KKAF=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1], encoding='utf-8').read()))" "$ROD/tools/designlaas/probe-kaft.js")
for KKAFB in "390 844 ACORNS2026" "1440 940 ACORNS2026" "390 844 HINGES2026" "1440 940 HINGES2026"; do
  set -- $KKAFB
  RAAKKAF=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=60000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/sele.html?vis=kunde&fil=index-sele.html%3Fselekode%3D$3&bred=$1&hoej=$2&kode=$KKAF" 2>&1)
  UDKKAF=$(echo "$RAAKKAF" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE KAFT' | grep -av 'SELE KAFT INFO')
  echo "${UDKKAF:-SELE KAFT FEJL $1: ingen maaling ($3)}" | sed "s/^/[$3 $1] /"
  echo "$UDKKAF" | grep -q "SELE KAFT OK $1" || HERO_OK=0
done
# INGEN OPGAVEFLISE UNDER LEKTIONEN, OPGAVEN ÅBNES FRA MENUEN (Ida 9/12: »så der skal ikke være en opgaveflise her under en lektion . der skal kunden bare klikke på opgaven i menuen og få den frem der!« · 10/12: »opgaver står fortsat under lektionen???«).
KOM=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1]).read()))" "$ROD/tools/designlaas/probe-opgmenu.js")
for OM in "390 844" "1440 940"; do
  set -- $OM
  RAAOM=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=60000 --enable-logging=stderr --v=0 --screenshot="$MAAL/opgmenu-$1.png" "http://127.0.0.1:$PORT/sele.html?vis=kunde&fil=index-sele.html%3Fselekode%3DHINGES2026&bred=$1&hoej=$2&kode=$KOM" 2>&1)
  UDOM=$(echo "$RAAOM" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE OPGMENU')
  echo "${UDOM:-SELE OPGMENU FEJL $1: ingen maaling}"
  echo "$UDOM" | grep -q "SELE OPGMENU OK $1" || HERO_OK=0
done
# NOTERNES VÆRKTØJSLINJE (Ida 9/12: »slut rammen tættere under værktøjslinjen - og er det der de bedste symboler du kan komme med? og hvad med størrelsen på teksten?«).
KNV=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1]).read()))" "$ROD/tools/designlaas/probe-notevl.js")
for NV in "390 844" "1440 940"; do
  set -- $NV
  RAANV=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=60000 --enable-logging=stderr --v=0 --screenshot="$MAAL/notevl-$1.png" "http://127.0.0.1:$PORT/sele.html?vis=kunde&fil=index-sele.html%3Fselekode%3DHINGES2026&bred=$1&hoej=$2&kode=$KNV" 2>&1)
  UDNV=$(echo "$RAANV" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE NOTEVL')
  echo "${UDNV:-SELE NOTEVL FEJL $1: ingen maaling}"
  echo "$UDNV" | grep -q "SELE NOTEVL OK $1" || HERO_OK=0
done
# ALLE KNAPPER OG FLISER HAR KANT (Ida 9/12, »Forrige« under videoen uden ramme).
KKA=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1]).read()))" "$ROD/tools/designlaas/probe-kant.js")
for KA in "390 844" "1440 940"; do
  set -- $KA
  RAAKA=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=60000 --enable-logging=stderr --v=0 --screenshot="$MAAL/kant-$1.png" "http://127.0.0.1:$PORT/sele.html?vis=kunde&fil=index-sele.html%3Fselekode%3DHINGES2026&bred=$1&hoej=$2&kode=$KKA" 2>&1)
  UDKA=$(echo "$RAAKA" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE KANT')
  echo "${UDKA:-SELE KANT FEJL $1: ingen maaling}"
  echo "$UDKA" | grep -q "SELE KANT OK $1" || HERO_OK=0
done
# ALTID »INDHOLDSSØJLE« PÅ KUNDENS SIDER (HÅRD 2/11 + 20/11; spærre for fejlen 9/12, Ida: »b2b siderne opfylder ikke min designlås«).
# probe-soejleord.js læser al synlig tekst på 17 kundesider på 390 og 1440. Én »søjle« uden »Indholds« stopper porten.
KSO=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1]).read()))" "$ROD/tools/designlaas/probe-soejleord.js")
for SO in "390 844" "1440 940"; do
  set -- $SO
  RAASO=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=90000 --enable-logging=stderr --v=0 --screenshot="$MAAL/soejleord-$1.png" "http://127.0.0.1:$PORT/sele.html?vis=kunde&fil=index-sele.html%3Fselekode%3DHINGES2026&bred=$1&hoej=$2&kode=$KSO" 2>&1)
  UDSO=$(echo "$RAASO" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE SOEJLEORD')
  echo "${UDSO:-SELE SOEJLEORD FEJL $1: ingen maaling}"
  echo "$UDSO" | grep -q "SELE SOEJLEORD OK $1" || HERO_OK=0
done
# INDBAKKEN KUN I INDBAKKEN (Ida 10/12: »SLET hele min indbakke fra mit dashboard og placer dem kun i min indbakke«) — vælter Hjem efter formålet (9/12).
KHF=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1]).read()))" "$ROD/tools/designlaas/probe-hjemformaal.js")
for HF in "390 844" "1440 940"; do
  set -- $HF
  RAAHF=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=60000 --enable-logging=stderr --v=0 --screenshot="$MAAL/hjemformaal-$1.png" "http://127.0.0.1:$PORT/sele.html?vis=dash&side=overblik&fil=index-sele.html&bred=$1&hoej=$2&kode=$KHF" 2>&1)
  UDHF=$(echo "$RAAHF" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE HJEMFORMAAL')
  echo "${UDHF:-SELE HJEMFORMAAL FEJL $1: ingen maaling}"
  echo "$UDHF" | grep -q "SELE HJEMFORMAAL OK $1" || HERO_OK=0
done
# HJEM MED OVERSKRIFTERNE OVER FLISERNE (Ida 23/12 via Le Chef, dashboard-ordre 2-4; TAENDT i koden 24/12 efter Idas ja til v13): slukket (proeverne slukker selv) er Hjem uroert; taendt staar hver afdelings overskrift over sin flise,
# »Aktive kunder lige nu« og »Dagens aktivitet« er to fliser, hver raekke en linje uden symboler (ordre 5), rullemenuen paa To-dos linje, gennemgangen 1-11 (23/12), og teksten staar mindst 12 px fra flisens kant. probe-hjovs.js paa 390, 1024, 1440 og 1920 (gennemgangen 23/12).
cp "$ROD/tools/designlaas/probe-hjovs.js" "$MAAL/probe-hjovs.js"   # som fil (kodefil), ikke i adressen: over ca. 64 KB i adressen lukkede Chrome uden et ord (23/12)
for HO in "390 844" "1024 900" "1440 940" "1920 1000"; do
  set -- $HO
  RAAHO=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=60000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/sele.html?vis=dash&side=overblik&fil=index-sele.html&bred=$1&hoej=$2&kodefil=probe-hjovs.js" 2>&1)
  UDHO=$(echo "$RAAHO" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE HJOVS')
  echo "${UDHO:-SELE HJOVS FEJL $1: ingen maaling}"
  echo "$UDHO" | grep -q "SELE HJOVS OK $1" || HERO_OK=0
done
# HJOVSLANGSOM (Fejltråden 26/12, REN FEJL: Idas Backstage › Hjem på 4011 stod uden sine regler — »Køb i dag« som lille grå tekst, datoflisen »Søn27dec.« uden flise): Hjems regler ligger i skabelonen #hjovsCss sidst i filen,
# og over Idas net blev Backstage tegnet, før skabelonen var hentet. langsom-server.py holder resten af filen tilbage i 5 sek. efter appens script, og hjovslangsom.html åbner Backstage direkte (#admin, uden selens forfra-tegning)
# i RIGTIG tid (realtid.mjs): Hjems regler skal være aktive, Hjem 1:1 som samme side hentet hurtigt (overskrifternes plads, størrelse og farve) og datoflisen en flise på 390, 900, 974, 1024, 1099 og 1440. Modprøvet: faldt på 4011 (20030037) med 5 sek. pause, består med 0 sek. og med rettelsen.
if ! node -e "if(typeof WebSocket==='undefined')process.exit(1)" 2>/dev/null; then echo "SELE HJOVSLANGSOM IKKE MAALT: Node $(node -v 2>/dev/null) har ingen WebSocket"; else
cp "$ROD/tools/designlaas/hjovslangsom.html" "$MAAL/hjovslangsom.html"
LSPORT=$(python3 -c "import socket;s=socket.socket();s.bind(('127.0.0.1',0));print(s.getsockname()[1]);s.close()")
python3 "$ROD/tools/designlaas/langsom-server.py" "$MAAL" "$LSPORT" 5 >/dev/null 2>&1 & LSPID=$!; sleep 1
for HL5 in 390 900 974 1024 1099 1440; do
  UDHL5=$(node "$ROD/tools/sikkerhedschefen/lag2/realtid.mjs" "$C" "http://127.0.0.1:$LSPORT/hjovslangsom.html?bred=$HL5" "$HL5" 1000 60 2>&1 | grep -a 'SELE HJOVSLANGSOM' | sed 's/@@//g' | tail -1)
  echo "${UDHL5:-SELE HJOVSLANGSOM FEJL $HL5: ingen maaling}"
  echo "$UDHL5" | grep -q "SELE HJOVSLANGSOM OK $HL5" || HERO_OK=0
done
# HJOVSMIDT (Fejltråden 27/12, REN FEJL): HJOVSLANGSOM faldt hos GitHub på 900 (52047020844), fordi den HURTIGE side under belastning lavede stilen af en halvlæst skabelon. Med ?midt=1 ligger pausen midt inde i skabelonens stil — så sker det hver gang.
# Faldt 6 af 6 på 4015/4017 (900 og 1440: grå overskrifter, én spalte, også efter 10 sek.), består med rettelsen.
for HL5 in 900 1440; do
  UDHL5=$(node "$ROD/tools/sikkerhedschefen/lag2/realtid.mjs" "$C" "http://127.0.0.1:$LSPORT/hjovslangsom.html?bred=$HL5&midt=1" "$HL5" 1000 60 2>&1 | grep -a 'SELE HJOVSLANGSOM' | sed 's/@@//g' | tail -1)
  echo "${UDHL5:-SELE HJOVSLANGSOM FEJL $HL5 midt: ingen maaling}"
  echo "$UDHL5" | grep -q "SELE HJOVSLANGSOM OK $HL5 midt" || HERO_OK=0
done
kill $LSPID 2>/dev/null; fi
# HJOVSKUNDE (Le Chef 25/12: »HJOVS må IKKE ændre noget på kundens sider«): som kunde er forsiden, Kommende opslag, Kalenderen og Planlægning ens med HJOVS slukket og tændt (datobrikkernes HTML, tekst og mål), og ingen .dato-flise. Faldt på træet, hvor datoFliseTil() fulgte HJOVS i hele appen.
cp "$ROD/tools/designlaas/probe-hjovskunde.js" "$MAAL/probe-hjovskunde.js"
for HK in "390 844" "1440 940"; do
  set -- $HK
  RAAHK=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=90000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/sele.html?vis=kunde&fil=index-sele.html%3Fselekode%3DHINGES2026&bred=$1&hoej=$2&kodefil=probe-hjovskunde.js" 2>&1)
  UDHK=$(echo "$RAAHK" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE HJOVSKUNDE')
  echo "${UDHK:-SELE HJOVSKUNDE FEJL $1: ingen maaling}"
  echo "$UDHK" | grep -q "SELE HJOVSKUNDE OK $1" || HERO_OK=0
done
# SYMBOLENS (Chef 29/12, skærpelse uden klik; fejllog SYMBOLER-NYTEGNET; Ida 29/12: »hver eneste gang … så laver den enten et nyt design eller et forfærdeligt design. Altså det er bare aldrig det samme«):
# hvert synligt symbol (svg op til 64 px) i kundens visninger (Hjem, Kalenderen, Idébanken, Inspiration og, når de findes i træet, IDEBANKNY, Inspirationens to faner og mobilbriefen) står på
# produktionens symbolliste (symbolliste.json, lavet af lav-symbolliste.py fra origin/dashboard-og-database), ingen datobrik uden datoFlise(), hver datoflise 56 x 56 med ugedag · dato · maaned,
# og symbolfelter i nyt design er firkantede og hvide. Faldt paa en maalekopi med et nytegnet symbol og en »27 / dec«-brik paa Hjem (390 og 1440); bestaar paa 98562304.
cp "$ROD/tools/designlaas/probe-symbolens.js" "$MAAL/probe-symbolens.js"
cp "$ROD/tools/designlaas/symbolliste.json" "$MAAL/symbolliste.json"
for SY in "390 844" "1440 940"; do
  set -- $SY
  RAASY=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=120000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/sele.html?vis=kunde&fil=index-sele.html%3Fselekode%3DHINGES2026&bred=$1&hoej=$2&kodefil=probe-symbolens.js" 2>&1)
  UDSY=$(echo "$RAASY" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE SYMBOLENS')
  echo "${UDSY:-SELE SYMBOLENS FEJL $1: ingen maaling}" | sed "s/^/[$1] /" | cut -c1-900
  echo "$UDSY" | grep -q "SELE SYMBOLENS OK [0-9][0-9]* $1:" || HERO_OK=0
done
# PLUSSET PÅ BACKSTAGES HJEM (Ida 17/12 via Le Chef: »jeg mangler bare det der plus på forsiden, så jeg kan oprette aftaler … skrive ting ind … og idéer til manus«): kontakten HJEM_PLUS_TIL.
# Slukket: Hjem som før. Tændt: ét plus, »Tilføj« med Aftale · Jeg skal bare have skrevet det ned · Idé til manus, hvert ark med mikrofon og gemt det rigtige sted (gemmevejene stubbet). Faldt på 3797.
KHP=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1]).read()))" "$ROD/tools/designlaas/probe-hjemplus.js")
for HP in "390 844" "1440 940"; do
  set -- $HP
  RAAHP=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=90000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/sele.html?vis=dash&side=overblik&fil=index-sele.html&bred=$1&hoej=$2&kode=$KHP" 2>&1)
  UDHP=$(echo "$RAAHP" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE HJEMPLUS')
  echo "${UDHP:-SELE HJEMPLUS FEJL $1: ingen maaling}" | head -12
  echo "$UDHP" | grep -q "SELE HJEMPLUS OK $1" || HERO_OK=0
done
# STJERNER OG FEEDBACK EFTER LEKTIONSNUMMER (Ida 9/12: »sorter stjerner og feedback efter lektionsnummer«).
KSJ=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1]).read()))" "$ROD/tools/designlaas/probe-stjsort.js")
for SJ in "390 844" "1440 940"; do
  set -- $SJ
  RAASJ=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=60000 --enable-logging=stderr --v=0 --screenshot="$MAAL/stjsort-$1.png" "http://127.0.0.1:$PORT/sele.html?vis=dash&side=overblik&fil=index-sele.html&bred=$1&hoej=$2&kode=$KSJ" 2>&1)
  UDSJ=$(echo "$RAASJ" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE STJSORT')
  echo "${UDSJ:-SELE STJSORT FEJL $1: ingen maaling}"
  echo "$UDSJ" | grep -q "SELE STJSORT OK $1" || HERO_OK=0
done
# OPGAVERNE PÅ KUNDENS SIDE (Ida 9/12: »vis mig hvilke opgaver kunderne har udført«; klik »Ja, sådan«).
KOL=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1]).read()))" "$ROD/tools/designlaas/probe-opgliste.js")
for OL in "390 844" "1440 940"; do
  set -- $OL
  RAAOL=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=60000 --enable-logging=stderr --v=0 --screenshot="$MAAL/opgliste-$1.png" "http://127.0.0.1:$PORT/sele.html?vis=dash&side=overblik&fil=index-sele.html&bred=$1&hoej=$2&kode=$KOL" 2>&1)
  UDOL=$(echo "$RAAOL" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE OPGLISTE')
  echo "${UDOL:-SELE OPGLISTE FEJL $1: ingen maaling}"
  echo "$UDOL" | grep -q "SELE OPGLISTE OK $1" || HERO_OK=0
done
# NOTIFIKATION, NÅR EN KUNDE UDFØRER EN OPGAVE (Ida 9/12; klik »Ja, sådan«).
KON=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1]).read()))" "$ROD/tools/designlaas/probe-opgnoti.js")
for ON in "390 844" "1440 940"; do
  set -- $ON
  RAAON=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=60000 --enable-logging=stderr --v=0 --screenshot="$MAAL/opgnoti-$1.png" "http://127.0.0.1:$PORT/sele.html?vis=dash&side=overblik&fil=index-sele.html&bred=$1&hoej=$2&kode=$KON" 2>&1)
  UDON=$(echo "$RAAON" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE OPGNOTI')
  echo "${UDON:-SELE OPGNOTI FEJL $1: ingen maaling}"
  echo "$UDON" | grep -q "SELE OPGNOTI OK $1" || HERO_OK=0
done
# BACKSTAGES BESKEDER PÅ MACEN (Ida 9/12: »så jeg får notifikationerne selvom jeg ikke er inde i chrome?« · klik »Nr. 1 nu«).
KMN=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1]).read()))" "$ROD/tools/designlaas/probe-macnoti.js")
for MN in "390 844" "1440 940"; do
  set -- $MN
  RAAMN=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=60000 --enable-logging=stderr --v=0 --screenshot="$MAAL/macnoti-$1.png" "http://127.0.0.1:$PORT/sele.html?vis=dash&side=overblik&fil=index-sele.html&bred=$1&hoej=$2&kode=$KMN" 2>&1)
  UDMN=$(echo "$RAAMN" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE MACNOTI')
  echo "${UDMN:-SELE MACNOTI FEJL $1: ingen maaling}"
  echo "$UDMN" | grep -q "SELE MACNOTI OK $1" || HERO_OK=0
done
# STUDIO VISER OGSÅ EKSEMPLET I 2.3 (Ida 10/12: »her kan jeg jo ikke se eksemplet«).
KES=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1]).read()))" "$ROD/tools/designlaas/probe-eks23studio.js")
for ES in "390 844" "1440 940"; do
  set -- $ES
  RAAES=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=60000 --enable-logging=stderr --v=0 --screenshot="$MAAL/eks23studio-$1.png" "http://127.0.0.1:$PORT/sele.html?vis=dash&side=overblik&fil=index-sele.html&bred=$1&hoej=$2&kode=$KES" 2>&1)
  UDES=$(echo "$RAAES" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE EKS23STUDIO')
  echo "${UDES:-SELE EKS23STUDIO FEJL $1: ingen maaling}"
  echo "$UDES" | grep -q "SELE EKS23STUDIO OK $1" || HERO_OK=0
done
# DEN RØDE FORSIDE PÅ ALLE OPGAVER (Ida 14/12) + Le Chefs fund: som kunde paa 390 og 1440 paa HVER lektion med en opgave — rød forside »Opgave N.N« (opgNr) og navnet i hvid Poppins, »Hvem kan se dit svar« i højre hjørne, intet lektionsnummer, Videre aldrig alene; datoer uden versaler, ingen klokkeslaet/»…« i eksemplet.
KOPGF=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1]).read()))" "$ROD/tools/designlaas/probe-opgforside.js")
for OPGFB in "390 844" "1440 940"; do
  set -- $OPGFB
  RAAOPGF=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=90000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/sele.html?vis=kunde&fil=index-sele.html%3Fselekode%3DHINGES2026&bred=$1&hoej=$2&kode=$KOPGF" 2>&1)
  UDOPGF=$(echo "$RAAOPGF" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE OPGFORSIDE')
  echo "${UDOPGF:-SELE OPGFORSIDE FEJL $1: ingen maaling}"
  echo "$UDOPGF" | grep -q "SELE OPGFORSIDE OK $1" || HERO_OK=0
done
# KNAPRÆKKEN FLUGTER MED FLISEN, FAST AFSTAND, MENUENS SKRIFT, INGEN SCROLL (Ida 14/12: »knapperne står stadig udenfor kassen og afstanden er ikke ok. lav teksten i opgavebeskrivelserne samme størrelse som teksten i menuen. Man må aldrig skulle scrolle i en opgavebeskrivelse«):
# probe-opgknap.js hos kunden (hver lektion med en opgave: forside og beskrivelse; 2.3 ogsaa eksempel og kontoudtog) og i Studio (2.3, alle fire sider) paa 390 og 1440: knaprækken flugter med flisen over den (±1), afstandslåsens 16 px (computer) / 12 px (telefon) imellem,
# beskrivelsens brødtekst = lektionsmenuens 14/19,6, ingen scroll i flisen. Modproevet: faldt paa 3671 (kunden 7/18 fund, Studio 5/1 paa 390/1440), bestaar med rettelsen.
KOPGK=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1], encoding='utf-8').read()))" "$ROD/tools/designlaas/probe-opgknap.js")
for OPGKV in kunde dash; do for OPGKB in "360 780" "390 844" "1440 940"; do
  set -- $OPGKB
  if [ "$OPGKV" = dash ]; then OPGKU="vis=dash&side=overblik&fil=index-sele.html"; else OPGKU="vis=kunde&fil=index-sele.html%3Fselekode%3DHINGES2026"; fi
  RAAOPGK=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=200000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/sele.html?$OPGKU&bred=$1&hoej=$2&kode=$KOPGK" 2>&1)
  UDOPGK=$(echo "$RAAOPGK" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE OPGKNAP')
  echo "${UDOPGK:-SELE OPGKNAP FEJL $1: ingen maaling ($OPGKV)}" | sed "s/^/[$OPGKV $1] /"
  echo "$UDOPGK" | grep -q "SELE OPGKNAP OK $1" || HERO_OK=0
done; done
# EN FÆRDIG OPGAVE KAN ÅBNES IGEN FRA MENUEN, OGSÅ PÅ TELEFONEN (Hans og Mette-fund 4, 14/12: Hans kom ikke tilbage til den færdige 2.3 på telefonen; Ida 9/12: »klikke på opgaven i menuen«):
# probe-opgtilbage.js — 2.3 færdig, kunden på lektion 2.3 (390 som forløbskunde med bundmenu B, 1440): opgaverækken findes i menuen og åbner 2.3. Modproevet: faldt paa 3682 (390), bestaar med rettelsen.
KOTB=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1], encoding='utf-8').read()))" "$ROD/tools/designlaas/probe-opgtilbage.js")
for OTB in "390 844" "1440 940"; do
  set -- $OTB
  RAAOTB=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=200000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/sele.html?vis=kunde&fil=index-sele.html%3Fselekode%3DHINGES2026&bred=$1&hoej=$2&kode=$KOTB" 2>&1)
  UDOTB=$(echo "$RAAOTB" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE OPGTILBAGE')
  echo "${UDOTB:-SELE OPGTILBAGE FEJL $1: ingen maaling (kunde)}" | sed "s/^/[kunde $1] /"
  echo "$UDOTB" | grep -q "SELE OPGTILBAGE OK $1" || HERO_OK=0
done
# AFRUND (slukket; Ida 14/12 22.15 via Le Chef): efter hver opgave i Modul 2 en afsluttende rød side af forsidens del — 2.4 kundens fordeling i procent (hver i sin hvide flise, summen 100 %), Idas ord som tydelige pladsholdere; intet skåret af. Faldt uden (20 fund) og med klippet højde (2 fund).
KAFR=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1], encoding='utf-8').read()))" "$ROD/tools/designlaas/probe-afrund.js")
for AFRB in "390 844" "1440 940"; do
  set -- $AFRB
  RAAAFR=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=60000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/sele.html?vis=kunde&fil=index-sele.html%3Fselekode%3DHINGES2026&bred=$1&hoej=$2&kode=$KAFR" 2>&1)
  UDAFR=$(echo "$RAAAFR" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE AFRUND')
  echo "${UDAFR:-SELE AFRUND FEJL $1: ingen maaling}" | cut -c1-400
  echo "$UDAFR" | grep -q "SELE AFRUND OK $1" || HERO_OK=0
done
# OPGTILBAGE MED M2X TÆNDT (Le Chef 14/12): 2.5–2.8 færdige — opgaverækken i menuen findes (390 forløbskunde med bundmenu B, 1440), hedder »Opgave 11–14« og åbner opgaven i M2X-udgaven. Faldt uden 72bacf65 (390: 4 fund), består med den (20 tjek).
KOTBM=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1], encoding='utf-8').read()))" "$ROD/tools/designlaas/probe-opgtilbage-m2x.js")
for OTBM in "390 844" "1440 940"; do
  set -- $OTBM
  RAAOTBM=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=200000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/sele.html?vis=kunde&fil=index-sele.html%3Fselekode%3DHINGES2026&bred=$1&hoej=$2&kode=$KOTBM" 2>&1)
  UDOTBM=$(echo "$RAAOTBM" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE OPGTILBAGEM2X')
  echo "${UDOTBM:-SELE OPGTILBAGEM2X FEJL $1: ingen maaling (kunde)}"
  echo "$UDOTBM" | grep -q "SELE OPGTILBAGEM2X OK $1" || HERO_OK=0
done
# IDAS RIGTIGE TEKSTER INDEN FOR FLISEN (Ida 14/12 ca. 20.12: »selvom det skal gå hurtigt skal vi jo ikke bygge med røven« — »GOD FORNØJELSE!« stod uden for flisen, prøvefladens korte tekster skjulte det):
# probe-rigtigtekst.js lægger et øjebliksbillede af Idas tekster (3-3, 3-4) ind og måler 2.3-beskrivelsen, 2.3-skemaet og 2.4-beskrivelsen hos kunden paa 360, 390, 1024 og 1440: ingen tekst uden for flisen
# eller over knapperne, ingen rul i flisen, ét afsnitsmellemrum, intet vandret rul. Modproevet: faldt paa 3680, bestaar med rettelsen.
KRT=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1], encoding='utf-8').read()))" "$ROD/tools/designlaas/probe-rigtigtekst.js")
for RTB in "360 780" "390 844" "1024 900" "1440 940"; do
  set -- $RTB
  RAART=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=200000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/sele.html?vis=kunde&fil=index-sele.html%3Fselekode%3DHINGES2026&bred=$1&hoej=$2&kode=$KRT" 2>&1)
  UDRT=$(echo "$RAART" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE RIGTIGTEKST')
  echo "${UDRT:-SELE RIGTIGTEKST FEJL $1: ingen maaling (kunde)}" | sed "s/^/[kunde $1] /"
  echo "$UDRT" | grep -q "SELE RIGTIGTEKST OK $1" || HERO_OK=0
done
# »HVAD LAVEDE DU HER?« TAGER ESC OG KLIK-IGENNEM (Hans og Mette 14/12: Esc på 1440 lukkede opgaven bagved; et dobbelttryk på »Tilføj« på telefonen ramte »Værktøjskassen« og smed kunden ud):
# probe-aktesc.js — Esc lukker hverken kortet eller opgaven, det andet tryk lige efter Tilføj når ikke frem, og efter 400 ms virker tryk igen; med dagens kort og de slukkede forslag. Faldt på 3682 (3 fund), består med rettelsen.
KAE=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1], encoding='utf-8').read()))" "$ROD/tools/designlaas/probe-aktesc.js")
for AEB in "390 844" "1440 940"; do
  set -- $AEB
  RAAAE=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=200000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/sele.html?vis=kunde&fil=index-sele.html%3Fselekode%3DHINGES2026&bred=$1&hoej=$2&kode=$KAE" 2>&1)
  UDAE=$(echo "$RAAAE" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE AKTESC')
  echo "${UDAE:-SELE AKTESC FEJL $1: ingen maaling (kunde)}" | sed "s/^/[kunde $1] /"
  echo "$UDAE" | grep -q "SELE AKTESC OK $1" || HERO_OK=0
done
# AKTIVITETSLISTEN I 2.3 (Ida 15/12: »opret ny aktivitet skal markes tydeligere … 3 designforslag … gerne i pinteresstil«; hun valgte forslag C: »denne«).
# probe-aktdd.js — Idas aktiviteter som egne fliser med grå ramme, ingen skillestreger, manualens farver, »Opret ny aktivitet« som bred hvid knap med rød kant fast under listen, tryk vælger og lukker, ingen select og ingen kontakt AKT_DD.
KAD=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1], encoding='utf-8').read()))" "$ROD/tools/designlaas/probe-aktdd.js")
for ADB in "390 844" "1440 940"; do
  set -- $ADB
  RAAAD=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),$(($2+60)) --virtual-time-budget=200000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/sele.html?vis=kunde&fil=index-sele.html%3Fselekode%3DHINGES2026&bred=$1&hoej=$2&kode=$KAD" 2>&1)
  UDAD=$(echo "$RAAAD" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE AKTDD')
  echo "${UDAD:-SELE AKTDD FEJL $1: ingen maaling (kunde)}" | sed "s/^/[kunde $1] /"
  echo "$UDAD" | grep -q "SELE AKTDD OK $1" || HERO_OK=0
done
# MODUL 2 EFTER BRUGERTESTENE · 2.3 (Hans og Mette + Birgit 16/12 via Le Chef): eksempelsiden uden »Gem ændringer«, dagnavn og måned 12,5 px, »Tilføj« uden valg viser feltet, der mangler, og kortet for en aktivitet har Start og Slut.
# probe-m2akt.js — faldt på 394c9dd9 (7 fund på 390 og 1440).
KM2A=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1], encoding='utf-8').read()))" "$ROD/tools/designlaas/probe-m2akt.js")
for M2AB in "390 844" "1440 940"; do
  set -- $M2AB
  RAAM2A=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),$(($2+60)) --virtual-time-budget=90000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/sele.html?vis=kunde&fil=index-sele.html%3Fselekode%3DHINGES2026&bred=$1&hoej=$2&kode=$KM2A" 2>&1)
  UDM2A=$(echo "$RAAM2A" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE M2AKT')
  echo "${UDM2A:-SELE M2AKT FEJL $1: ingen maaling (kunde)}" | sed "s/^/[kunde $1] /"
  echo "$UDM2A" | grep -q "SELE M2AKT OK $1" || HERO_OK=0
done
# DE SYV KATEGORIER I 2.3 (Ida 15/12 via Le Chef: »Praktiske opgaver« i stedet for Driftsudgifter · »Familie og venner« · »ro og hvile og måltider«), TÆNDT (Idas kundeport-klik »Ja, læg det ud«).
# probe-aktkat7.js — kontakten tændt; slukket alt som før; syv kategorier i rækkefølge; Idas fælles liste først under de nye navne; gamle poster og forslag vises under de nye navne. Intet i data skrives om. Faldt uden kategorierne (21 fund) og med kontakten slukket, består tændt.
KAK7=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1], encoding='utf-8').read()))" "$ROD/tools/designlaas/probe-aktkat7.js")
for AK7B in "390 844" "1440 940"; do
  set -- $AK7B
  RAAAK7=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),$(($2+60)) --virtual-time-budget=200000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/sele.html?vis=kunde&fil=index-sele.html%3Fselekode%3DHINGES2026&bred=$1&hoej=$2&kode=$KAK7" 2>&1)
  UDAK7=$(echo "$RAAAK7" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE AKTKAT7')
  echo "${UDAK7:-SELE AKTKAT7 FEJL $1: ingen maaling (kunde)}" | sed "s/^/[kunde $1] /"
  echo "$UDAK7" | grep -q "SELE AKTKAT7 OK $1" || HERO_OK=0
done
# DET VALGTE FELT STÅR MARKERET (Ida 15/12: »… feltet man har klikket på hvor pop uppen spørger "hvad laverde du her?" være markeret så man kan se hvad den snakker om«), TÆNDT 15/12 (Idas »Ja, læg det ud«).
# probe-aktmark.js — tryk i skemaet kl. første time, 9, 13 og sidste time: timen står markeret (lyseblå, 2 px rød, runde hjørner), kortet dækker den ikke, intet ligger over den; × og Tilføj fjerner den. Faldt på 3709 (12 fund), består med rettelsen.
KAM=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1], encoding='utf-8').read()))" "$ROD/tools/designlaas/probe-aktmark.js")
for AMB in "390 844" "1440 940"; do
  set -- $AMB
  RAAAM=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),$(($2+60)) --virtual-time-budget=200000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/sele.html?vis=kunde&fil=index-sele.html%3Fselekode%3DHINGES2026&bred=$1&hoej=$2&kode=$KAM" 2>&1)
  UDAM=$(echo "$RAAAM" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE AKTMARK')
  echo "${UDAM:-SELE AKTMARK FEJL $1: ingen maaling (kunde)}" | sed "s/^/[kunde $1] /"
  echo "$UDAM" | grep -q "SELE AKTMARK OK $1" || HERO_OK=0
done
# MENUSKIFTET HAKKER IKKE (Le Chef 14/12: GitHubs HAK 1440 froes 310–407 ms ved Idébanken og Hjem; MAALT ubremset: showTab 43–59 ms i een opgave, ved GitHubs fart maa et stykke hoejst vaere ca. 25 ms):
# probe-menuhak.js — mens holdet viser den gamle side, tegner klikket ikke baandet eller Hjems tilpasning paa den skjulte side; skHoldSlip koerer luftVagt een gang og placerer Idébankens raekke, foer siden vises.
# Strukturel, saa den ikke svinger med maskinens fart. Faldt paa 3688 (5 og 6 fund), bestaar med rettelsen (showTab 16–23 ms, skHoldSlip 9–20 ms ubremset; HAK 1440 strup 12: alle menuscener groenne to gange).
KMH=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1], encoding='utf-8').read()))" "$ROD/tools/designlaas/probe-menuhak.js")
for MHB in "390 844" "1440 940"; do
  set -- $MHB
  RAAMH=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=200000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/sele.html?vis=kunde&fil=index-sele.html%3Fselekode%3DHINGES2026&bred=$1&hoej=$2&kode=$KMH" 2>&1)
  UDMH=$(echo "$RAAMH" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE MENUHAK')
  echo "${UDMH:-SELE MENUHAK FEJL $1: ingen maaling (kunde)}" | sed "s/^/[kunde $1] /"
  echo "$UDMH" | grep -q "SELE MENUHAK OK $1" || HERO_OK=0
done
# KUNDENS EGEN BESKED ER IKKE »BESKED FRA IDA« (fejltraaden 15/12 for Le Chef, fundet ved Heidis besked): kundens egen besked til Ida (fra: kunde) ligger paa samme raekke som Idas
# og stod i hendes Indbakke under »Besked fra Ida« med »Fra {kundens navn}« og talte i menuen. probe-egenbesked.js: en besked fra Ida + en fra kunden; kun Idas staar og taelles. Modproevet: faldt paa 3708 (4 fund x 2), bestaar.
KEB=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1], encoding='utf-8').read()))" "$ROD/tools/designlaas/probe-egenbesked.js")
for EBB in "390 844" "1440 940"; do
  set -- $EBB
  RAAEB=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=60000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/sele.html?vis=kunde&fil=index-sele.html%3Fselekode%3DHINGES2026&bred=$1&hoej=$2&kode=$KEB" 2>&1)
  UDEB=$(echo "$RAAEB" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE EGENBESKED')
  echo "${UDEB:-SELE EGENBESKED FEJL $1: ingen maaling (kunde)}" | sed "s/^/[kunde $1] /"
  echo "$UDEB" | grep -q "SELE EGENBESKED OK $1" || HERO_OK=0
done
# SVAR PAA IDAS BESKED (Idas klik 15/12 via Le Chef: »Ja, de skal kunne svare« — Heidi kunne ikke svare paa Idas besked): probe-ygtsvar.js hos YOU GOT THIS-proevekunden (RINGKOBING2026).
# Slukket: intet »Svar« og ingen »Besked til Ida« i plusset. Taendt: »Svar« paa Idas besked aabner husets ark med mikrofon; svaret skrives een gang paa kundens egen beskedraekke (fra: kunde, svarPaa) og staar ikke under »Besked fra Ida«.
# Modproevet: faldt uden svarknappen (2 fund x 2), bestaar (13 tjek x 2).
KYS=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1], encoding='utf-8').read()))" "$ROD/tools/designlaas/probe-ygtsvar.js")
for YSB in "390 844" "1440 940"; do
  set -- $YSB
  RAAYS=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=60000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/sele.html?vis=kunde&fil=index-sele.html%3Fselekode%3DRINGKOBING2026&bred=$1&hoej=$2&kode=$KYS" 2>&1)
  UDYS=$(echo "$RAAYS" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE YGTSVAR')
  echo "${UDYS:-SELE YGTSVAR FEJL $1: ingen maaling (kunde)}" | sed "s/^/[kunde $1] /"
  echo "$UDYS" | grep -q "SELE YGTSVAR OK $1" || HERO_OK=0
done
# SVAR PAA IDAS BESKED · BACKSTAGE (15/12): probe-ygtsvarbs.js — kundens svar staar i Backstages Indbakke med kundens navn; taendt (YGT_SVAR_ALLE) taeller en samtale, hvor kunden skrev sidst, paa Indbakkens tal, og ikke efter Idas svar.
# Modproevet: faldt uden (2 fund x 2), bestaar (6 tjek x 2).
KYB=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1], encoding='utf-8').read()))" "$ROD/tools/designlaas/probe-ygtsvarbs.js")
for YBB in "390 1200" "1440 940"; do
  set -- $YBB
  RAAYB=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),$(($2+60)) --virtual-time-budget=60000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/sele.html?vis=dash&side=overblik&fil=index-sele.html&bred=$1&hoej=$2&kode=$KYB" 2>&1)
  UDYB=$(echo "$RAAYB" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE YGTSVARBS')
  echo "${UDYB:-SELE YGTSVARBS FEJL $1: ingen maaling (dash)}" | sed "s/^/[dash $1] /"
  echo "$UDYB" | grep -q "SELE YGTSVARBS OK $1" || HERO_OK=0
done
# IBTAL (Ida 17/12 via Le Chef: »hvorfor er det at jeg nogle gange ser 81 i min indbakke og nogle gange 63?«): Indbakkens tal i Backstage = det, Indbakken viser og venter med (opgaver fra kunder uden to-do/Godkend/sat til side
# + noter + kunder, der venter paa svar), og det skifter ikke, mens en liste hentes. probe-ibtal.js. Faldt paa live 3811, bestaar med rettelsen.
KIBT=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1], encoding='utf-8').read()))" "$ROD/tools/designlaas/probe-ibtal.js")
for IBTB in "390 1200" "1440 940"; do
  set -- $IBTB
  RAAIBT=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),$(($2+60)) --virtual-time-budget=90000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/sele.html?vis=dash&side=overblik&fil=index-sele.html&bred=$1&hoej=$2&kode=$KIBT" 2>&1)
  UDIBT=$(echo "$RAAIBT" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE IBTAL')
  echo "${UDIBT:-SELE IBTAL FEJL $1: ingen maaling (dash)}" | sed "s/^/[dash $1] /"
  echo "$UDIBT" | grep -q "SELE IBTAL OK $1" || HERO_OK=0
done
# IBNYESTE (Ida 17/12: »jeg vil gerne at når jeg klikker i min indbakke - at det nyeste altid er øverst! og markeret så jeg kan se hvad der er nyt.«) — probe-ibnyeste.js (dash, 390/1440): hver liste i Indbakken nyeste øverst; det, der er kommet efter forrige besøg, har husets ulæst-prik; slukket som i dag.
KIBN=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1], encoding='utf-8').read()))" "$ROD/tools/designlaas/probe-ibnyeste.js")
for IBNB in "390 1200" "1440 940"; do
  set -- $IBNB
  RAAIBN=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),$(($2+60)) --virtual-time-budget=60000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/sele.html?vis=dash&side=overblik&fil=index-sele.html&bred=$1&hoej=$2&kode=$KIBN" 2>&1)
  UDIBN=$(echo "$RAAIBN" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE IBNYESTE')
  echo "${UDIBN:-SELE IBNYESTE FEJL $1: ingen maaling (dash)}" | sed "s/^/[dash $1] /"
  echo "$UDIBN" | grep -q "SELE IBNYESTE OK $1" || HERO_OK=0
done
# BESKEDERNE SOM OUTLOOK (Ida 15/12: »men hvad kan man i vælg under beskeden? Det virker ikke logisk? ville jo gerne have det blev lidt outlook besked agtig?« + »så kommer det frem inde i noget, der hedder sendt … der står set, hvis de har set den«; slukket med IB2_OUTLOOK):
# probe-ibol.js i Backstage: listen (navn, nyeste linje, dato, rød prik ved ulæst, nyeste øverst) og samtalen med svarfelt og mikrofon, ingen »Vælg«, ét plus; faner »Indbakke« · »Sendt«; »Set {dag} kl.« / »Ikke set endnu« under Idas besked;
# 390: listen først, tryk åbner samtalen, husets Tilbage fører til listen. Modproevet: faldt paa ygt-svar-grenen d44ecba5 (8 og 3 fund), bestaar (25 og 13 tjek).
KIBOL=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1], encoding='utf-8').read()))" "$ROD/tools/designlaas/probe-ibol.js")
for IOB in "390 844" "1440 940"; do
  set -- $IOB
  RAAIO=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),$(($2+60)) --virtual-time-budget=60000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/sele.html?vis=dash&side=overblik&fil=index-sele.html&bred=$1&hoej=$2&kode=$KIBOL" 2>&1)
  UDIO=$(echo "$RAAIO" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE IBOL')
  echo "${UDIO:-SELE IBOL FEJL $1: ingen maaling (dash)}" | sed "s/^/[dash $1] /"
  echo "$UDIO" | grep -q "SELE IBOL OK $1" || HERO_OK=0
done
# SET PAA IDAS BESKED · KUNDEN (15/12, slukket med IB2_OUTLOOK): probe-ibset.js hos YOU GOT THIS-proevekunden — naar Indbakken med Idas besked er paa skaermen, skrives set_af_kunde_at een gang, kun paa Idas besked og kun paa kundens egen raekke;
# slukket og »Ida kigger som kunden« skriver intet. Modproevet: faldt paa d44ecba5 (7 fund x 2), bestaar (9 tjek x 2).
KIBS=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1], encoding='utf-8').read()))" "$ROD/tools/designlaas/probe-ibset.js")
for ISB in "390 844" "1440 940"; do
  set -- $ISB
  RAAIS=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=60000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/sele.html?vis=kunde&fil=index-sele.html%3Fselekode%3DRINGKOBING2026&bred=$1&hoej=$2&kode=$KIBS" 2>&1)
  UDIS=$(echo "$RAAIS" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE IBSET')
  echo "${UDIS:-SELE IBSET FEJL $1: ingen maaling (kunde)}" | sed "s/^/[kunde $1] /"
  echo "$UDIS" | grep -q "SELE IBSET OK $1" || HERO_OK=0
done
# KLOKKEN PAA COVERET RINGER + NY BESKED TIL IDA (Ida 15/12 via Le Chef: »Jeg mangler klokken i højre hjørne på coverbilledet som skal stå og ringe … og hun skal kunne svare mig og skrive ny besked til mig!«), slukket bag IB_KLOKKE_TIL.
# probe-ibklokke.js hos YOU GOT THIS-proevekunden: slukket intet; taendt klokke i coverets hoejre hjoerne (computer) / Hjems klokke (telefon) med husets roede tal, ringer een gang pr. login, laest taeller ikke,
# »Ny besked til Ida« oeverst under »Besked fra Ida« skriver een gang paa kundens egen beskedraekke. Modproevet: faldt uden klokken (3729 cab1658f), bestaar (28 tjek x 2). Udgaven: klokken TAENDT (Idas »Ja, læg det ud« 15/12), »Ny besked til Ida« SLUKKET for sig selv (IB_NYBESKED_TIL).
KIK=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1], encoding='utf-8').read()))" "$ROD/tools/designlaas/probe-ibklokke.js")
for IKB in "390 844" "1440 940"; do
  set -- $IKB
  RAAIK=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=60000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/sele.html?vis=kunde&fil=index-sele.html%3Fselekode%3DRINGKOBING2026&bred=$1&hoej=$2&kode=$KIK" 2>&1)
  UDIK=$(echo "$RAAIK" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE IBKLOKKE')
  echo "${UDIK:-SELE IBKLOKKE FEJL $1: ingen maaling (kunde)}" | sed "s/^/[kunde $1] /"
  echo "$UDIK" | grep -q "SELE IBKLOKKE OK $1" || HERO_OK=0
done
# KLOKKEPRIK (Ny kunde-tråden 29/12 via Chef, nr. 7: »efter læsning er tallet væk, men den røde prik på klokken bliver stående, også ved næste login«): prikken talte hele orienteringen, læst eller ej.
# probe-klokkeprik.js hos YOU GOT THIS-proevekunden: ulæst = tallet 1 uden prik; læst = intet tal og ingen prik, med det samme og efter Hjem forfra; et ønske-svar tæller til Set. Faldt på 4050 (d16fbfdb).
KKP=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1], encoding='utf-8').read()))" "$ROD/tools/designlaas/probe-klokkeprik.js")
for KPB in "390 844" "1440 940"; do
  set -- $KPB
  RAAKP=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=60000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/sele.html?vis=kunde&fil=index-sele.html%3Fselekode%3DRINGKOBING2026&bred=$1&hoej=$2&kode=$KKP" 2>&1)
  UDKP=$(echo "$RAAKP" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE KLOKKEPRIK')
  echo "${UDKP:-SELE KLOKKEPRIK FEJL $1: ingen maaling (kunde)}" | sed "s/^/[kunde $1] /"
  echo "$UDKP" | grep -q "SELE KLOKKEPRIK OK $1" || HERO_OK=0
done
# FORSIDETOM (REN FEJL 31/12, Ny kunde via Chef: på et langsomt net sagde kundens forside »Intet planlagt i dag« og »Hvad skal der ske de næste dage?«, før dagens aftale og opslag var hentet).
# probe-forsidetom.js hos Hinges Studio: 3 sek. svartid med en aftale, et opslag og en opgave i dag — »Henter …« og ingen tom tekst, mens svaret er på vej, aftalen og opslaget bagefter; et kald, der fejler, siger heller ikke, at der intet er. Faldt på 4070 (10 fund).
KFTM=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1], encoding='utf-8').read()))" "$ROD/tools/designlaas/probe-forsidetom.js")
for FTMB in "390 844" "1200 900"; do
  set -- $FTMB
  RAAFTM=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=60000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/sele.html?vis=kunde&fil=index-sele.html%3Fselekode%3DHINGES2026&bred=$1&hoej=$2&kode=$KFTM" 2>&1)
  UDFTM=$(echo "$RAAFTM" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE FORSIDETOM')
  echo "${UDFTM:-SELE FORSIDETOM FEJL $1: ingen maaling (kunde)}" | sed "s/^/[kunde $1] /" | cut -c1-900
  echo "$UDFTM" | grep -q "SELE FORSIDETOM OK [0-9]* $1:" || HERO_OK=0
done
# EN BESKED FRA IDA FORSVINDER IKKE VED KLIK (Ida 15/12: »jeg klikkede på den - og så forsvandt den bare!«): et klik paa flisen skjulte beskeden for altid (ibSetMark + filter).
# probe-ibbeskedlaest.js: klik = Laest, beskeden bliver staaende under »Besked fra Ida«, menuens tal falder til 0
# (16/12) Proeven slukker kundens indbakke A under maalingen; samme krav med A taendt (listen → tryk → aaben, laest, tallet falder, Slet) maales i probe-ibk.js »laest-kravet«, Slet fjerner den stadig. Modproevet: faldt paa 3727 (3 fund x 2), bestaar.
KBL=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1], encoding='utf-8').read()))" "$ROD/tools/designlaas/probe-ibbeskedlaest.js")
for BLB in "390 844" "1440 940"; do
  set -- $BLB
  RAABL=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=60000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/sele.html?vis=kunde&fil=index-sele.html%3Fselekode%3DHINGES2026&bred=$1&hoej=$2&kode=$KBL" 2>&1)
  UDBL=$(echo "$RAABL" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE IBBESKEDLAEST')
  echo "${UDBL:-SELE IBBESKEDLAEST FEJL $1: ingen maaling (kunde)}" | sed "s/^/[kunde $1] /"
  echo "$UDBL" | grep -q "SELE IBBESKEDLAEST OK $1" || HERO_OK=0
done
# STUDIOPRODUKT (Ida 15/12, ordret: »når jeg flytter her i indbakken skal jeg kun kunne flytte til de 3 produkter der er oprettet i enerigda studio! IDeer til manus skal altid følge energida studio«):
# probe-studioprodukt.js i Backstage paa 390 og 1440 — »Flyt til« og »Vælg produkt« viser kun Studios produkter (én kilde: studioProdukter), foelger Studio ved omdoeb, opret og slet, og en idé paa et produkt,
# der ikke staar i Studio, bliver i »Mangler et produkt«. Modproevet: faldt paa 3712 (b59ba27a, 6 fund: »Flyt til« viste 10 produkter), bestaar efter (10 tjek).
KSTP=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1]).read()))" "$ROD/tools/designlaas/probe-studioprodukt.js")
for STB in "390 844" "1440 940"; do
  set -- $STB
  RAASTP=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=40000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/sele.html?vis=dash&side=overblik&fil=index-sele.html&bred=$1&hoej=$2&kode=$KSTP" 2>&1)
  UDSTP=$(echo "$RAASTP" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE STUDIOPRODUKT')
  echo "${UDSTP:-SELE STUDIOPRODUKT FEJL $1: ingen maaling}"
  echo "$UDSTP" | grep -q "SELE STUDIOPRODUKT OK $1" || HERO_OK=0
done
# LEADTAST (Ida 15/12, ordret: »designet af nyt lead på telefonen duer ikke! når jeg fx klikker på butikkens navn - så kan jeg ikke se der jeg skriver!«):
# probe-leadtast.js aabner Backstage › CRM › »Nyt lead« paa 390 med et tastatur paa 336 px (feltet trykkes foerst, SAA kommer tastaturet, som paa iPhone); hvert felt skal staa over
# tastaturets kant, og »Gem« og titlen skal kunne rulles frem. 1440: arket og »Gem« helt paa skaermen. Modproevet: faldt paa 3728 (4 fund: Butikkens navn top -11, Gem under tastaturet), bestaar efter.
KLT=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1]).read()))" "$ROD/tools/designlaas/probe-leadtast.js")
for LTB in "390 844" "1440 940"; do
  set -- $LTB
  RAALT=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=40000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/sele.html?vis=dash&side=overblik&fil=index-sele.html&bred=$1&hoej=$2&kode=$KLT" 2>&1)
  UDLT=$(echo "$RAALT" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE LEADTAST')
  echo "${UDLT:-SELE LEADTAST FEJL $1: ingen maaling}"
  echo "$UDLT" | grep -q "SELE LEADTAST OK $1" || HERO_OK=0
done
# MODULVALG (Ida 15/12 via Le Chef, ordret: »når jeg skal placere en ide til manus! Så skal jeg også kunne vælge modul« · ja: »kan du lige hurtigt gøre sådan at jeg kan placere ideer til manus på moduler?«) — TAENDT (MI_MODULVALG_TIL):
# probe-modulvalg.js i Backstage paa 390 og 1440 — »Flyt til«: slukket gemmes produktet som i dag; taendt skifter samme ark til produktets moduler fra Energida Studio + »Intet modul«, valget gemmes som lekModul
# (idéen staar i modulet i Studio; navnene er Studios egne — moduler-tabellen via studioModulNavn, aldrig kodens liste — og spaerren er roed ved andre navne), produkt uden moduler og B-roll gemmes straks, ingen anden idé aendres, og arket staar helt paa skaermen uden tekst over kanten (OVERKANT, lange modulnavne).
# Modproevet: faldt paa 3729 + flyttil-patchen (10 fund x 2) og paa den slukkede udgave med kodens modulnavne (11 fund x 2), bestaar (33 tjek x 2).
KMV=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1]).read()))" "$ROD/tools/designlaas/probe-modulvalg.js")
for MVB in "390 844" "1440 940"; do
  set -- $MVB
  RAAMV=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=40000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/sele.html?vis=dash&side=overblik&fil=index-sele.html&bred=$1&hoej=$2&kode=$KMV" 2>&1)
  UDMV=$(echo "$RAAMV" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE MODULVALG')
  echo "${UDMV:-SELE MODULVALG FEJL $1: ingen maaling}"
  echo "$UDMV" | grep -q "SELE MODULVALG OK $1" || HERO_OK=0
done
# KUNDENS INDBAKKE · A · TO SPALTER (Idas valg 15/12 »A · To spalter«, slukket IBK_FORSLAG): probe-ibk.js — tom, laest og ulaest, svar, »Ny besked til Ida«, Sendt med »Set …«, ingen roede rammer;
# skrivevejene med stubbet base: kun kundeBeskedSend, »set« kun paa den aabnede besked, Backstage skriver set_af_ida_at kun med A taendt. Modproevet: faldt paa 90db9e5f (idaSetGem mangler, egen skrivevej), bestaar.
KIBK=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1], encoding='utf-8').read()))" "$ROD/tools/designlaas/probe-ibk.js")
for IBKB in "390 844" "1440 940"; do
  set -- $IBKB
  RAAIBK=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=120000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/sele.html?vis=kunde&fil=index-sele.html%3Fselekode%3DHINGES2026&bred=$1&hoej=$2&kode=$KIBK" 2>&1)
  UDIBK=$(echo "$RAAIBK" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE IBK')
  echo "${UDIBK:-SELE IBK FEJL $1: ingen maaling (kunde)}" | sed "s/^/[kunde $1] /"
  echo "$UDIBK" | grep -q "SELE IBK OK $1" || HERO_OK=0
done
# IBKOMARKIV (REN FEJL, regel 6 · Fejltrådens bifund 22/12, sendt af Le Chef): »et arkiveret opslag med en kommentar står stadig i Indbakken under ›Kommentar fra …‹«. probe-ibkomarkiv.js lægger et aktivt og et arkiveret opslag
# med en kollegas kommentar i hukommelsen og læser indbakkeRegn().orientering: det aktive står der, det arkiverede aldrig. Modprøvet: falder på live 3938 (77ed89de), består med rettelsen.
KIBKA=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1], encoding='utf-8').read()))" "$ROD/tools/designlaas/probe-ibkomarkiv.js")
for IBKAB in "390 844" "1440 940"; do
  set -- $IBKAB
  RAAIBKA=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=60000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/sele.html?vis=kunde&fil=index-sele.html%3Fselekode%3DHINGES2026&bred=$1&hoej=$2&kode=$KIBKA" 2>&1)
  UDIBKA=$(echo "$RAAIBKA" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE IBKOMARKIV')
  echo "${UDIBKA:-SELE IBKOMARKIV FEJL $1: ingen maaling (kunde)}" | sed "s/^/[kunde $1] /"
  echo "$UDIBKA" | grep -q "SELE IBKOMARKIV OK $1" || HERO_OK=0
done
# KALPLUS (Ida 21/12 med skærmbillede af computerens kalender, ordret: »Hvorfor helvede mangler mine plusser? Hvornår er dette design for min kalender nogensinde blevet godkendt?«): probe-kalplus.js paa kundens side —
# 1440: hver dag har praecis eet plus (.uge-opret), ikke daekket, og trykket aabner netop den dag (kalOpret stubbet); 390: telefonens dage har intet plus (KALDAGTOP). Modproevet: falder paa live 3914, bestaar med rettelsen.
KKPL=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1], encoding='utf-8').read()))" "$ROD/tools/designlaas/probe-kalplus.js")
for KKPLB in "390 844" "1440 940"; do
  set -- $KKPLB
  RAAKKPL=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=60000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/sele.html?vis=kunde&fil=index-sele.html%3Fselekode%3DHINGES2026&bred=$1&hoej=$2&kode=$KKPL" 2>&1)
  UDKKPL=$(echo "$RAAKKPL" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE KALPLUS')
  echo "${UDKKPL:-SELE KALPLUS FEJL $1: ingen maaling (kunde)}" | sed "s/^/[kunde $1] /"
  echo "$UDKKPL" | grep -q "SELE KALPLUS OK $1" || HERO_OK=0
done
# TITELRET (Ida 22/12 med skærmbilleder af briefen i Acorns.dks Content Studio, ordret: »3 forskellige fejl - men vigtigst - så kan jeg ikke rette titlen!«): probe-titelret.js —
# en brief med lang titel: titlen og blyanten staar inde i topkortet, blyanten er ikke daekket, et tryk goer titlen skrivbar, den nye titel gemmes og staar i kortet bagefter, og titlen er ikke rullet.
# Som kunden og som Ida inde hos kunden (#somkunde). Modproevet: falder paa live 3919 paa 1280/1440/1920 (blyanten paa x 1656, uden for kortet), bestaar med rettelsen.
KTTR=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1], encoding='utf-8').read()))" "$ROD/tools/designlaas/probe-titelret.js")
for KTTRB in "390 844 kunde" "1440 940 kunde" "1440 940 somkunde"; do
  set -- $KTTRB
  KTTRH=""; [ "$3" = "somkunde" ] && KTTRH="&hash=%23somkunde%3DHINGES2026%26fane%3D8"
  RAAKTTR=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=60000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/sele.html?vis=kunde&fil=index-sele.html%3Fselekode%3DHINGES2026$KTTRH&bred=$1&hoej=$2&kode=$KTTR" 2>&1)
  UDKTTR=$(echo "$RAAKTTR" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE TITELRET' | grep -av 'SELE TITELRET INFO')
  echo "${UDKTTR:-SELE TITELRET FEJL $1: ingen maaling ($3)}" | sed "s/^/[$3 $1] /"
  echo "$UDKTTR" | grep -q "SELE TITELRET OK $1" || HERO_OK=0
done
# TITEL4 (REN FEJL, UX-traadens mobil-runde 23/12, fund 15 + 1:1): storyens titel klippes ved 3 linjer (2 paa computeren); toppen af naeste linje (og ringen paa Å) stak frem under »…«. Nu kortes teksten i koden (mbTitelKlip) ved et helt ord, saa der ingen naeste linje findes. probe-titel4.js: lang, lang med Å/Ø/É og kort titel — praecis sine linjer, »…«, halerne uden tolerance, data og retteteksten hele titlen. 390 og 1440.
KTT4=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1], encoding='utf-8').read()))" "$ROD/tools/designlaas/probe-titel4.js")
for TT4B in "390 844" "1440 940"; do
  set -- $TT4B
  RAATT4=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=90000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/sele.html?vis=kunde&fil=index-sele.html%3Fselekode%3DHINGES2026&bred=$1&hoej=$2&kode=$KTT4" 2>&1)
  UDTT4=$(echo "$RAATT4" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE TITEL4')
  echo "${UDTT4:-SELE TITEL4 FEJL $1: ingen maaling}" | cut -c1-600
  echo "$UDTT4" | grep -q "SELE TITEL4 OK [0-9]* $1" || HERO_OK=0
done
# MIKBACKSTAGE (REN FEJL, UX-natten 27/12 · låsen 20/11: mikrofonen fjernes aldrig fra fritekstfelter): probe-mikbackstage.js — Backstage-Indbakkens »Besked …« har den grå
# mikrofon inde i feltet (til venstre for send-pilen på telefonen, for ↵ på computeren), også efter »Svar«; trykfelt 44, tryk starter tale i feltet. Intet sendes.
KMIB=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1], encoding='utf-8').read()))" "$ROD/tools/designlaas/probe-mikbackstage.js")
for KMIBB in "390 844" "1200 900" "1440 940"; do
  set -- $KMIBB
  RAAKMIB=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=90000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/sele.html?vis=dash&side=overblik&fil=index-sele.html&bred=$1&hoej=$2&kode=$KMIB" 2>&1)
  UDKMIB=$(echo "$RAAKMIB" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE MIKBACKSTAGE')
  echo "${UDKMIB:-SELE MIKBACKSTAGE FEJL $1: ingen maaling}" | cut -c1-600
  echo "$UDKMIB" | grep -q "SELE MIKBACKSTAGE OK [0-9]* $1:" || HERO_OK=0
done
# LIGENUPRIK (REN FEJL, Ida 28/12: »Når der ikke er nogen besøgende live eller aktive brugere, så skal den der grønne prik altså væk.«): probe-ligenuprik.js — Backstages Hjem,
# »Besøgende på hjemmesiden«: prikken foran »Lige nu« kun ved 1+, rækken holder sin form; ingen prik ved en kunde, der ikke er inde. Prøvedata i hukommelsen.
KLNP=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1], encoding='utf-8').read()))" "$ROD/tools/designlaas/probe-ligenuprik.js")
for KLNPB in "390 844" "1200 900" "1440 940"; do
  set -- $KLNPB
  RAAKLNP=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=90000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/sele.html?vis=dash&side=overblik&fil=index-sele.html&bred=$1&hoej=$2&kode=$KLNP" 2>&1)
  UDKLNP=$(echo "$RAAKLNP" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE LIGENUPRIK')
  echo "${UDKLNP:-SELE LIGENUPRIK FEJL $1: ingen maaling}" | cut -c1-600
  echo "$UDKLNP" | grep -q "SELE LIGENUPRIK OK [0-9]* $1:" || HERO_OK=0
done
# FORSIDEGAMMEL (REN FEJL, Chef 28/12 · Ny kunde-traaden dag 49 + slutskemaet: computerens Forside stod med enhedens gamle fremdrift / uden slutskemaets kort, efter at alt var hentet, 18 af 20 aabninger paa live 4037): 20 aabninger ved login med basens svar forsinket 0-4 sek. skal alle vise det hentede paa computeren og telefonen. probe-forsidegammel.js paa 1440 og 390.
KFGL=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1], encoding='utf-8').read()))" "$ROD/tools/designlaas/probe-forsidegammel.js")
for MFGL in "1440 940" "390 844"; do
  set -- $MFGL
  RAAFGL=$(${TO/90/240} "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=900000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/sele.html?vis=kunde&fil=index-sele.html%3Fselekode%3DHINGES2026&bred=$1&hoej=$2&kode=$KFGL" 2>&1)
  UDFGL=$(echo "$RAAFGL" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE FORSIDEGAMMEL')
  echo "${UDFGL:-SELE FORSIDEGAMMEL FEJL $1: ingen maaling}" | cut -c1-600
  echo "$UDFGL" | grep -q "SELE FORSIDEGAMMEL OK [0-9]* $1:" || HERO_OK=0
done
# SKEMABLINDGYDE (REN FEJL, Chef 28/12 set paa live 4035 med en ny kunde dag 0: Modul 1's ark »Find dit udgangspunkt« forte til »… aabner, naar du har gennemfoert lektionerne« med kun »OK«): dag 0 forer knappen til lektion 0.1, med skemaet aabent aabner den skemaet. probe-skemablindgyde.js paa 390 og 1440.
KSKBG=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1], encoding='utf-8').read()))" "$ROD/tools/designlaas/probe-skemablindgyde.js")
for MSKBG in "390 844" "1440 940"; do
  set -- $MSKBG
  RAASKBG=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=60000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/sele.html?vis=kunde&fil=index-sele.html%3Fselekode%3DHINGES2026&bred=$1&hoej=$2&kode=$KSKBG" 2>&1)
  UDSKBG=$(echo "$RAASKBG" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE SKEMABLINDGYDE')
  echo "${UDSKBG:-SELE SKEMABLINDGYDE FEJL $1: ingen maaling}" | cut -c1-600
  echo "$UDSKBG" | grep -q "SELE SKEMABLINDGYDE OK [0-9]* $1:" || HERO_OK=0
done
# UGEHERO (REN FEJL, Ida 28/12: »Og lige pludselig så mangler ugenummeret også op i mit coverbillede.« + klikket »Ja, sæt det tilbage«): probe-ugehero.js — heroens datolinje paa
# Backstages Hjem slutter med » · Uge N« (dagens ISO-uge, regnet i proeven), og »Uge N« staar ingen andre steder paa Hjem. Telefon og computer.
KUGH=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1], encoding='utf-8').read()))" "$ROD/tools/designlaas/probe-ugehero.js")
for KUGHB in "390 844" "1200 900" "1440 940"; do
  set -- $KUGHB
  RAAKUGH=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=60000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/sele.html?vis=dash&side=overblik&fil=index-sele.html&bred=$1&hoej=$2&kode=$KUGH" 2>&1)
  UDKUGH=$(echo "$RAAKUGH" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE UGEHERO')
  echo "${UDKUGH:-SELE UGEHERO FEJL $1: ingen maaling}" | cut -c1-600
  echo "$UDKUGH" | grep -q "SELE UGEHERO OK [0-9]* $1:" || HERO_OK=0
done
# IBTALSKIFT (REN FEJL, Ida 28/12: »og indbakken har et nyt nummer hver gang jeg logger ind - jeg kan ikke stole på mit eget system«): probe-ibtalskift.js — samme data, 20 logins
# med forskellige svartider for de sene kilder (0,3-12 sek.): ikonets tal er det samme hver gang og = Indbakkens antal. Prøvedata i hukommelsen, intet når serveren.
KIBSK=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1], encoding='utf-8').read()))" "$ROD/tools/designlaas/probe-ibtalskift.js")
# Tidsgrænsen (GitHub 28/12, 4040 rød »ingen maaling«): ${TO/90/240} virker kun på Macen; på GitHub er TO allerede »timeout 180«, så prøven fik 180 s. Den tager 90 s på Macen og ca. det dobbelte på GitHub; nu 240 s på Macen og 420 s på GitHub. Prøven er uændret.
KIBSKTO="${TO/90/240}"; [ "${GITHUB_ACTIONS:-}" = "true" ] && [ -n "$TO" ] && KIBSKTO="${TO% *} 420"
for KIBSKB in "1440 940"; do
  set -- $KIBSKB
  RAAKIBSK=$($KIBSKTO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=900000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/sele.html?vis=dash&side=overblik&fil=index-sele.html&bred=$1&hoej=$2&kode=$KIBSK" 2>&1)
  UDKIBSK=$(echo "$RAAKIBSK" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE IBTALSKIFT')
  echo "${UDKIBSK:-SELE IBTALSKIFT FEJL $1: ingen maaling}" | cut -c1-600
  echo "$UDKIBSK" | grep -q "SELE IBTALSKIFT OK [0-9]* $1:" || HERO_OK=0
done
# HJEMNAVN (REN FEJL, Chef 28/12 · kundens side hedder Forsiden; »Forloebet er i maal« sagde »Senere. Det venter paa Hjem«): efter forloebets sidste lektion staar »Senere. Det venter paa Forsiden« under »Fortael, hvor du staar nu«, og kortet naevner aldrig »Hjem«. probe-hjemnavn.js paa 390 og 1440.
KHJN=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1], encoding='utf-8').read()))" "$ROD/tools/designlaas/probe-hjemnavn.js")
for MHJN in "390 844" "1440 940"; do
  set -- $MHJN
  RAAHJN=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=40000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/sele.html?vis=kunde&fil=index-sele.html%3Fselekode%3DHINGES2026&bred=$1&hoej=$2&kode=$KHJN" 2>&1)
  UDHJN=$(echo "$RAAHJN" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE HJEMNAVN')
  echo "${UDHJN:-SELE HJEMNAVN FEJL $1: ingen maaling}" | cut -c1-400
  echo "$UDHJN" | grep -q "SELE HJEMNAVN OK [0-9]* $1:" || HERO_OK=0
done
# AFTALETITEL (REN FEJL, Chef 28/12 · kunderejsen ny-kunde-2812: kundens plus -> »Tilfoej aftale« -> Gem uden titel gav ingen besked; uden dag kom »Vaelg en dag.«): arket siger »Giv aftalen et navn.«, bliver staaende, intet gemmes; uden dag stadig »Vaelg en dag.«. probe-aftaletitel.js paa 390 og 1440.
KAFT=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1], encoding='utf-8').read()))" "$ROD/tools/designlaas/probe-aftaletitel.js")
for MAFT in "390 844" "1440 940"; do
  set -- $MAFT
  RAAAFT=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=60000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/sele.html?vis=kunde&fil=index-sele.html%3Fselekode%3DHINGES2026&bred=$1&hoej=$2&kode=$KAFT" 2>&1)
  UDAFT=$(echo "$RAAAFT" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE AFTALETITEL')
  echo "${UDAFT:-SELE AFTALETITEL FEJL $1: ingen maaling}" | cut -c1-400
  echo "$UDAFT" | grep -q "SELE AFTALETITEL OK [0-9]* $1:" || HERO_OK=0
done
# BEGIVTITEL (REN FEJL, Chef 28/12 · samme stille Gem som AFTALETITEL): »Tilfoej begivenhed« -> Gem uden titel siger »Giv begivenheden et navn.«, arket bliver, intet gemmes; uden dag stadig »Vaelg en dag.«. probe-begivtitel.js paa 390 og 1440.
KBGT=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1], encoding='utf-8').read()))" "$ROD/tools/designlaas/probe-begivtitel.js")
for MBGT in "390 844" "1440 940"; do
  set -- $MBGT
  RAABGT=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=60000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/sele.html?vis=kunde&fil=index-sele.html%3Fselekode%3DHINGES2026&bred=$1&hoej=$2&kode=$KBGT" 2>&1)
  UDBGT=$(echo "$RAABGT" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE BEGIVTITEL')
  echo "${UDBGT:-SELE BEGIVTITEL FEJL $1: ingen maaling}" | cut -c1-400
  echo "$UDBGT" | grep -q "SELE BEGIVTITEL OK [0-9]* $1:" || HERO_OK=0
done
# AFTALER-ELLIPSE (REN FEJL, Chef 28/12 · laasen v13 24/12 »INGEN tekst klippes med ... paa Hjem«): en lang titel i Kommende aftaler paa Backstages Hjem gaar paa flere linjer i sin flise, aldrig »...«. probe-aftalerklip.js paa 390, 1200 og 1440.
KAKL=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1], encoding='utf-8').read()))" "$ROD/tools/designlaas/probe-aftalerklip.js")
for MAKL in "390 844" "1200 900" "1440 940"; do
  set -- $MAKL
  RAAAKL=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=60000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/sele.html?vis=dash&side=overblik&fil=index-sele.html&bred=$1&hoej=$2&kode=$KAKL" 2>&1)
  UDAKL=$(echo "$RAAAKL" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE AFTALERKLIP')
  echo "${UDAKL:-SELE AFTALERKLIP FEJL $1: ingen maaling}" | cut -c1-400
  echo "$UDAKL" | grep -q "SELE AFTALERKLIP OK [0-9]* $1:" || HERO_OK=0
done
# PLUSSTORY (REN FEJL, Ida 22/12: »når jeg direkte på en konkret kalenderdag vælger opret story - kommer jeg ind på en brief som et opslag!!!!«): probe-plusstory.js — plusset paa en dag → Story →
# Daglig check-in / Opbygning til deling → Opret gemmer EN story (type og soejle Story, navn, dag, Planlagt); »Opslag« gemmer stadig et opslag. Som kunden og som Ida inde hos kunden (#somkunde).
KPST=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1], encoding='utf-8').read()))" "$ROD/tools/designlaas/probe-plusstory.js")
for KPSTB in "390 844 kunde" "1440 940 kunde" "390 844 somkunde" "1440 940 somkunde"; do
  set -- $KPSTB
  KPSTH=""; [ "$3" = "somkunde" ] && KPSTH="&hash=%23somkunde%3DHINGES2026%26fane%3D8"
  RAAKPST=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=90000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/sele.html?vis=kunde&fil=index-sele.html%3Fselekode%3DHINGES2026$KPSTH&bred=$1&hoej=$2&kode=$KPST" 2>&1)
  UDKPST=$(echo "$RAAKPST" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE PLUSSTORY')
  echo "${UDKPST:-SELE PLUSSTORY FEJL $1: ingen maaling ($3)}" | sed "s/^/[$3 $1] /" | cut -c1-600
  echo "$UDKPST" | grep -q "SELE PLUSSTORY OK $1" || HERO_OK=0
done
# NYTOPSLAG (REN FEJL, UX-trådens mobil-runde 23/12 fund 1 · Le Chefs afgørelse »Opret først ved Opret«): probe-nytopslag.js — plussets »Nyt opslag« og dagens plus i kalenderen: intet nyt opslag og ingen INSERT,
# mens guiden står, og efter den er lukket på trin 2; »Opret« giver præcis ét med navn og dag. Som kunden og som Ida inde hos kunden (#somkunde). Faldt paa live 3944 (390 og 1440).
KNYO=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1], encoding='utf-8').read()))" "$ROD/tools/designlaas/probe-nytopslag.js")
for NYOB in "390 844 kunde" "1440 940 kunde" "390 844 somkunde" "1440 940 somkunde"; do
  set -- $NYOB
  NYOH=""; [ "$3" = "somkunde" ] && NYOH="&hash=%23somkunde%3DHINGES2026%26fane%3D8"
  RAANYO=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=90000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/sele.html?vis=kunde&fil=index-sele.html%3Fselekode%3DHINGES2026$NYOH&bred=$1&hoej=$2&kode=$KNYO" 2>&1)
  UDNYO=$(echo "$RAANYO" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE NYTOPSLAG')
  echo "${UDNYO:-SELE NYTOPSLAG FEJL $1: ingen maaling ($3)}" | sed "s/^/[$3 $1] /" | cut -c1-600
  echo "$UDNYO" | grep -q "SELE NYTOPSLAG OK [0-9]* $1" || HERO_OK=0
done
# FTFREDNING svar i guiden overlever, at siden forlades (REN FEJL 23/12, Le Chef efter NYTOPSLAG): probe-ftfredning.js — siden skjult/forladt med navn og svar → ved næste åbning præcis ét opslag med svarene; uden svar intet; synlig igen = redningen væk; en ny story kun ved »Opret«.
KFRD=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1], encoding='utf-8').read()))" "$ROD/tools/designlaas/probe-ftfredning.js")
for FRDB in "390 844 kunde" "1440 940 kunde" "390 844 somkunde" "1440 940 somkunde"; do
  set -- $FRDB
  FRDH=""; [ "$3" = "somkunde" ] && FRDH="&hash=%23somkunde%3DHINGES2026%26fane%3D8"
  RAAFRD=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=150000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/sele.html?vis=kunde&fil=index-sele.html%3Fselekode%3DHINGES2026$FRDH&bred=$1&hoej=$2&kode=$KFRD" 2>&1)
  UDFRD=$(echo "$RAAFRD" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE FTFREDNING')
  echo "${UDFRD:-SELE FTFREDNING FEJL $1: ingen maaling ($3)}" | sed "s/^/[$3 $1] /" | cut -c1-600
  echo "$UDFRD" | grep -q "SELE FTFREDNING OK [0-9]* $1" || HERO_OK=0
done
# NAVN90 (REN FEJL, UX-trådens mobil-runde 23/12 fund 2): probe-navn90.js — navnet, kunden selv skriver, klippes aldrig (guidens »Giv opslaget et navn« og briefens titelfelter uden grænse; 140 tegn gemmes helt). Faldt paa live 3944 (390 og 1440).
KN90=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1], encoding='utf-8').read()))" "$ROD/tools/designlaas/probe-navn90.js")
for N90B in "390 844" "1440 940"; do
  set -- $N90B
  RAAN90=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=90000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/sele.html?vis=kunde&fil=index-sele.html%3Fselekode%3DHINGES2026&bred=$1&hoej=$2&kode=$KN90" 2>&1)
  UDN90=$(echo "$RAAN90" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE NAVN90')
  echo "${UDN90:-SELE NAVN90 FEJL $1: ingen maaling}" | cut -c1-600
  echo "$UDN90" | grep -q "SELE NAVN90 OK [0-9]* $1" || HERO_OK=0
done
# OPRETVENT (REN FEJL, UX-trådens mobil-runde 23/12 fund 3): probe-opretvent.js — med en langsom base er »Opret«/»Gem« på guidens sidste trin straks slukket og siger »Opretter …«/»Gemmer …«; et ekstra tryk giver ikke et ekstra opslag; går det galt, får knappen sit ord igen. Faldt paa live 3944 (390 og 1440).
KOPV=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1], encoding='utf-8').read()))" "$ROD/tools/designlaas/probe-opretvent.js")
for OPVB in "390 844" "1440 940"; do
  set -- $OPVB
  RAAOPV=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=90000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/sele.html?vis=kunde&fil=index-sele.html%3Fselekode%3DHINGES2026&bred=$1&hoej=$2&kode=$KOPV" 2>&1)
  UDOPV=$(echo "$RAAOPV" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE OPRETVENT')
  echo "${UDOPV:-SELE OPRETVENT FEJL $1: ingen maaling}" | cut -c1-600
  echo "$UDOPV" | grep -q "SELE OPRETVENT OK [0-9]* $1" || HERO_OK=0
done
# DELINGALLE storyen »Opbygning til deling« kommer ved alle veje til Planlagt (REN FEJL 22/12, Idas skaermbillede: fire opslag Planlagt 28/12-1/1 uden story · »vi havde da også aftalt at når et opslag blev planlagt skulle der automatisk komme en opbygning til deling?« · Idas ja 26/11): probe-delingalle.js med sin egen base i hukommelsen.
# Ide, Brief i gang og oprettet som Planlagt giver EN story (titel, type, fire timer foer, mærket); opslag, der allerede staar Planlagt frem, faar den ved indlaesning; frem og tilbage = stadig en; slettet (ogsaa kundens egen) kommer ikke igen; ikke for en gaaet dag, en story eller et opslag midt i plussets trin. Faldt paa live (5 fund), bestaar.
KDLA=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1], encoding='utf-8').read()))" "$ROD/tools/designlaas/probe-delingalle.js")
for DLAB in "390 844 kunde" "1440 940 kunde" "390 844 somkunde" "1440 940 somkunde"; do
  set -- $DLAB
  DLAH=""; [ "$3" = "somkunde" ] && DLAH="&hash=%23somkunde%3DHINGES2026%26fane%3D8"
  RAADLA=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=120000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/sele.html?vis=kunde&fil=index-sele.html%3Fselekode%3DHINGES2026&bred=$1&hoej=$2&kode=$KDLA$DLAH" 2>&1)
  UDDLA=$(echo "$RAADLA" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE DELINGALLE')
  echo "${UDDLA:-SELE DELINGALLE FEJL $1: ingen maaling ($3)}" | sed "s/^/[$3 $1] /" | cut -c1-900
  echo "$UDDLA" | grep -q "SELE DELINGALLE OK" || HERO_OK=0
done
# GAMLEOPSLAG kun det opslag, kunden planlægger, får storyen (REN FEJL 23/12, 1:1 af LØFTE32 · Le Chef: »Der skrives kun på det opslag, kunden trykker planlæg på, ikke på andre«): probe-gamleopslag.js paa 390 og 1440 — ideaStatusSet, ideUpdate og ideAdd som Planlagt; andre Planlagt-opslag uden story er byte for byte uroerte.
KGOP=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1], encoding='utf-8').read()))" "$ROD/tools/designlaas/probe-gamleopslag.js")
for GOPB in "390 844 kunde" "1440 940 kunde" "390 844 somkunde" "1440 940 somkunde"; do
  set -- $GOPB
  GOPH=""; [ "$3" = "somkunde" ] && GOPH="&hash=%23somkunde%3DHINGES2026%26fane%3D8"
  RAAGOP=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=120000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/sele.html?vis=kunde&fil=index-sele.html%3Fselekode%3DHINGES2026&bred=$1&hoej=$2&kode=$KGOP$GOPH" 2>&1)
  UDGOP=$(echo "$RAAGOP" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE GAMLEOPSLAG')
  echo "${UDGOP:-SELE GAMLEOPSLAG FEJL $1: ingen maaling ($3)}" | sed "s/^/[$3 $1] /" | cut -c1-900
  echo "$UDGOP" | grep -q "SELE GAMLEOPSLAG OK" || HERO_OK=0
done
# OFFLINESTORY storyen følger opslaget, når det får sit rigtige id (REN FEJL 23/12, 1:1 af GAMLEOPSLAG · Le Chef: »tag den efter FTFREDNING«): probe-offlinestory.js — uden net planlægges et opslag (storyen kommer af sig selv); når nettet kommer, peger storyen på opslagets nye id i IDEER og i basen, med opslaget eller storyen først i køen.
KOFS=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1], encoding='utf-8').read()))" "$ROD/tools/designlaas/probe-offlinestory.js")
for OFSB in "390 844 kunde" "1440 940 kunde" "390 844 somkunde" "1440 940 somkunde"; do
  set -- $OFSB
  OFSH=""; [ "$3" = "somkunde" ] && OFSH="&hash=%23somkunde%3DHINGES2026%26fane%3D8"
  RAAOFS=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=120000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/sele.html?vis=kunde&fil=index-sele.html%3Fselekode%3DHINGES2026&bred=$1&hoej=$2&kode=$KOFS$OFSH" 2>&1)
  UDOFS=$(echo "$RAAOFS" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE OFFLINESTORY')
  echo "${UDOFS:-SELE OFFLINESTORY FEJL $1: ingen maaling ($3)}" | sed "s/^/[$3 $1] /" | cut -c1-900
  echo "$UDOFS" | grep -q "SELE OFFLINESTORY OK" || HERO_OK=0
done
# SLIDETABT karrusellens slides uden tekst forsvinder ikke ved gem (REN FEJL 30/12, Ida via Chef: »fejl når jeg prøver at oprette karrussel i acorns?« — seks billeder, nr. 5 og 6 kom ikke ind): probe-slidetabt.js
# Opdigtet base i siden: 6 og 20 billeder uden tekst ét ad gangen og på én gang, genindlæsning, slet og flyt uden tekst, to enheder, løfte 33, et billede uden for slides. Faldt på 4064.
KSLT=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1], encoding='utf-8').read()))" "$ROD/tools/designlaas/probe-slidetabt.js")
for SLTB in "390 844" "1440 940"; do
  set -- $SLTB
  RAASLT=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=90000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/sele.html?vis=kunde&fil=index-sele.html%3Fselekode%3DHINGES2026&bred=$1&hoej=$2&kode=$KSLT" 2>&1)
  UDSLT=$(echo "$RAASLT" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE SLIDETABT' | grep -av 'INFO')
  echo "${UDSLT:-SELE SLIDETABT FEJL $1: ingen maaling}" | sed "s/^/[kunde $1] /" | cut -c1-900
  echo "$UDSLT" | grep -q "SELE SLIDETABT OK" || HERO_OK=0
done
# FOTOBRIEF et billede ender i sin egen brief, også når kunden går midt i det (REN FEJL 31/12, fundet af Fejltråden, MÅLT på live 4073 med tidsspor i rigtig og virtuel tid: JPG tabes, HEIC lander i den anden brief, fejl i stilhed): probe-fotobrief.js
# Opdigtet base (300 ms pr. kald) og lager (1,5 sek. pr. billede): karrusel, cover og story, JPG og HEIC, til Forsiden og til en anden brief, tre billeder på én gang (kapløbet), gemmet der venter, tekst lige før skiftet, flet, slettet brief og slide, fejl. Faldt på 4073.
KFOB=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1], encoding='utf-8').read()))" "$ROD/tools/designlaas/probe-fotobrief.js")
for FOBB in "390 844" "1440 940"; do
  set -- $FOBB
  RAAFOB=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=450000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/sele.html?vis=kunde&fil=index-sele.html%3Fselekode%3DHINGES2026&bred=$1&hoej=$2&kode=$KFOB" 2>&1)
  UDFOB=$(echo "$RAAFOB" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE FOTOBRIEF' | grep -av 'INFO')
  echo "${UDFOB:-SELE FOTOBRIEF FEJL $1: ingen maaling}" | sed "s/^/[kunde $1] /" | cut -c1-900
  echo "$UDFOB" | grep -q "SELE FOTOBRIEF OK" || HERO_OK=0
done
# FOTOGENAABN billederne står i briefen, også når hun åbner den igen, før de er gemt (REN FEJL 31/12, Fejltråden, MÅLT i FOTOBRIEF-vejen GENAAB: lageret 3, briefen 0): probe-fotogenaab.js
# Samme opdigtede base og lager som FOTOBRIEF: til Forsiden og SAMME brief igen, mens billederne bliver klar, før gemmet, og mens gemmet er på vej — karrusel JPG og HEIC, cover, story. Faldt på 4077.
# Tid: 900000 i virtuelt budget og 240 s på Macen / 420 s på GitHub; uden resultat siger FEJL-linjen Chromes kode.
FGATO="${TO/90/240}"; [ "${GITHUB_ACTIONS:-}" = "true" ] && [ -n "$TO" ] && FGATO="${TO% *} 420"
KFGA=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1], encoding='utf-8').read()))" "$ROD/tools/designlaas/probe-fotogenaab.js")
for FGAB in "390 844" "1440 940"; do
  set -- $FGAB
  RAAFGA=$($FGATO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=900000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/sele.html?vis=kunde&fil=index-sele.html%3Fselekode%3DHINGES2026&bred=$1&hoej=$2&kode=$KFGA" 2>&1); FGARC=$?
  UDFGA=$(echo "$RAAFGA" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE FOTOGENAABN' | grep -av 'INFO')
  [ -z "$UDFGA" ] && UDFGA="SELE FOTOGENAABN FEJL $1: ingen maaling (Chrome sluttede med kode $FGARC)"
  echo "$UDFGA" | sed "s/^/[kunde $1] /" | cut -c1-900
  echo "$UDFGA" | grep -q "SELE FOTOGENAABN OK [0-9]* $1:" || HERO_OK=0
done

# GEMLEVENDE det, kunden retter, mens et gem er på vej, står efter næste gem (REN FEJL 31/12, Ny kunde: et slettet cover kom igen): probe-gemlevende.js
# Opdigtet base (læs 300 ms, skriv 1500 ms): tekst, cover, format og slide rettet under gemmet; en andens rettelse bevares; to gem oven i hinanden. Faldt på 4077 med 5 fund ved 390 og 1440.
# Tid (Chef 31/12, efter 4078 »ingen maaling« hos GitHub): 900000 i virtuelt budget og 240 s på Macen / 420 s på GitHub; uden resultat siger FEJL-linjen Chromes kode, sidst nåede vej og om siden blev forladt.
GLVTO="${TO/90/240}"; [ "${GITHUB_ACTIONS:-}" = "true" ] && [ -n "$TO" ] && GLVTO="${TO% *} 420"
KGLV=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1], encoding='utf-8').read()))" "$ROD/tools/designlaas/probe-gemlevende.js")
for GLVB in "390 844" "1440 940"; do
  set -- $GLVB
  RAAGLV=$($GLVTO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=900000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/sele.html?vis=kunde&fil=index-sele.html%3Fselekode%3DHINGES2026&bred=$1&hoej=$2&kode=$KGLV" 2>&1); GLVRC=$?
  ALLEGLV=$(echo "$RAAGLV" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE GEMLEVENDE')
  UDGLV=$(echo "$ALLEGLV" | grep -av 'INFO')
  [ -z "$UDGLV" ] && UDGLV="SELE GEMLEVENDE FEJL $1: ingen maaling (Chrome sluttede med kode $GLVRC · $(echo "$ALLEGLV" | grep -a 'nået' | tail -1 | sed 's/^.*: nået/sidst nået/') · $(echo "$ALLEGLV" | grep -a 'forlades' | tail -1 | sed 's/^.*: siden/siden/') · Chrome: $(echo "$RAAGLV" | grep -aiE 'crash|oom|out of memory|uncaught|renderer' | tail -2 | tr '\n' ' ' | cut -c1-300))"
  echo "$UDGLV" | sed "s/^/[kunde $1] /" | cut -c1-900
  echo "$UDGLV" | grep -q "SELE GEMLEVENDE OK [0-9]* $1:" || HERO_OK=0
done
# MEDIEBRIEF en fil ender i sin egen brief, også når kunden går midt i oplægget (REN FEJL 31/12, Ny kunde + Chef efter FOTOBRIEF): coverets tomme felt, opslagets medier og video, storyens tomme billede og video, fritlægning: probe-mediebrief.js
# Samme opdigtede base og lager som FOTOBRIEF: hver vej til Forsiden og til en anden brief, storyens gem-vindue, skift på et slettet cover, fejl. Faldt på 4073 (7 fund ved 390, 4 ved 1440).
# Tid (Chef 31/12, 4078 rød hos GitHub »ingen maaling« ved 390 og 1440): vejene køres i to halvdele pr. bredde (window.__DEL: 1 uden video, 2 kun videovejene), hver med 900000 i virtuelt budget og samme
# rigtige tidsgrænse som IBTALSKIFT (240 s på Macen, 420 s på GitHub). Begge halvdele skal være OK, og tjekkene skal tilsammen være 40; ellers falder porten. Hver vej skriver »nået …«,
# og mangler resultatet, vises den sidste »nået«-linje, så man kan se, hvor langt prøven kom.
MEBTO="${TO/90/240}"; [ "${GITHUB_ACTIONS:-}" = "true" ] && [ -n "$TO" ] && MEBTO="${TO% *} 420"
for MEBB in "390 844" "1440 940"; do
  set -- $MEBB; MEBSUM=0; MEBOK=1
  for MEBD in 1 2; do
    KMEB=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote('window.__DEL=' + sys.argv[2] + ';' + open(sys.argv[1], encoding='utf-8').read()))" "$ROD/tools/designlaas/probe-mediebrief.js" "$MEBD")
    RAAMEB=$($MEBTO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=900000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/sele.html?vis=kunde&fil=index-sele.html%3Fselekode%3DHINGES2026&bred=$1&hoej=$2&kode=$KMEB" 2>&1); MEBRC=$?
    UDALLE=$(echo "$RAAMEB" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE MEDIEBRIEF')
    UDMEB=$(echo "$UDALLE" | grep -av 'INFO')
    [ -z "$UDMEB" ] && UDMEB="SELE MEDIEBRIEF FEJL $1: ingen maaling i del $MEBD (Chrome sluttede med kode $MEBRC · $(echo "$UDALLE" | grep -a 'nået' | tail -1 | sed 's/^.*: nået/sidst nået/') · $(echo "$UDALLE" | grep -a 'forlades' | tail -1 | sed 's/^.*: siden/siden/') · Chrome: $(echo "$RAAMEB" | grep -aiE 'crash|oom|out of memory|uncaught|renderer' | tail -2 | tr '\n' ' ' | cut -c1-300))"
    echo "$UDMEB" | sed "s/^/[kunde $1] /" | cut -c1-900
    MEBN=$(echo "$UDMEB" | grep -ao "SELE MEDIEBRIEF OK [0-9]* $1:" | grep -o "OK [0-9]*" | grep -o "[0-9]*")
    if [ -n "$MEBN" ]; then MEBSUM=$((MEBSUM + MEBN)); else MEBOK=0; fi
  done
  if [ "$MEBOK" = 1 ] && [ "$MEBSUM" = 40 ]; then echo "SELE MEDIEBRIEF OK $MEBSUM $1: begge halvdele, 40 tjek"; else echo "SELE MEDIEBRIEF FEJL $1: $MEBSUM af 40 tjek"; HERO_OK=0; fi
done
# CRMLEAD et omdøbt »Lead« er stadig et lead (REN FEJL 30/12, Ida via Chef: »visningerne synkroniserer heller ikke«): Ida omdøbte »Lead« til »Ikke kontaktet«; fanen Leads blev tom, og Mails' »Alle kunder« rummede leads.
# probe-crmlead.js: opdigtet liste som hendes (235 leads fra én kilde, 5 koblet til et køb, kunder, gamle kunder, tom status, gammelt »Lead«); Mails åbnet før CRM; to omdøbninger og genindlæsning — samme kontakter i Leads og Mails' grupper. Faldt på 4063.
KCLD=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1], encoding='utf-8').read()))" "$ROD/tools/designlaas/probe-crmlead.js")
for CLDB in "1200 900" "1440 940" "390 844"; do
  set -- $CLDB
  RAACLD=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=60000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/sele.html?vis=dash&side=overblik&fil=index-sele.html&bred=$1&hoej=$2&kode=$KCLD" 2>&1)
  UDCLD=$(echo "$RAACLD" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE CRMLEAD' | grep -av 'INFO')
  echo "${UDCLD:-SELE CRMLEAD FEJL $1: ingen maaling}" | sed "s/^/[dash $1] /" | cut -c1-900
  echo "$UDCLD" | grep -q "SELE CRMLEAD OK" || HERO_OK=0
done
# MOEDEBOOKET »Møde booket« er et lead (Ida 30/12 via Chef): statussen ligger i »I gang« lige efter »Kontaktet«.
# probe-moedebooket.js: valgene som i Idas række (»Ikke kontaktet«, »YGT sendt«, ingen nøgler) + »Møde booket«; standardlistens rækkefølge, nøglerne og Mails' grupper. Faldt på 4066.
KMBK=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1], encoding='utf-8').read()))" "$ROD/tools/designlaas/probe-moedebooket.js")
for MBKB in "1200 900" "390 844"; do
  set -- $MBKB
  RAAMBK=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=60000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/sele.html?vis=dash&side=overblik&fil=index-sele.html&bred=$1&hoej=$2&kode=$KMBK" 2>&1)
  UDMBK=$(echo "$RAAMBK" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE MOEDEBOOKET' | grep -av 'INFO')
  echo "${UDMBK:-SELE MOEDEBOOKET FEJL $1: ingen maaling}" | sed "s/^/[dash $1] /" | cut -c1-900
  echo "$UDMBK" | grep -q "SELE MOEDEBOOKET OK" || HERO_OK=0
done
# OPSLAGDAG ét tryk på datofeltet flytter ikke opslaget (REN FEJL 30/12, Ny kunde-tråden via Chef — set i Måle-Chrome, ikke på en rigtig iPhone: »Postes« 30.12 → 10.12): probe-opslagdag.js
# Hele trykket (down, touch, hold 0/90/250/1200 ms, up, klik) på datofelter tre steder på skærmen: datoen står, arket står åbent, og et tryk på en dag gemmer den dag. Briefens felt, Backstage og klipperens deadline. Faldt på 4063.
KOPD=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1], encoding='utf-8').read()))" "$ROD/tools/designlaas/probe-opslagdag.js")
for OPDB in "390 844 kunde" "390 844 dash" "1200 900 dash"; do
  set -- $OPDB
  if [ "$3" = "dash" ]; then OPDU="sele.html?vis=dash&side=overblik&fil=index-sele.html"; else OPDU="sele.html?vis=kunde&fil=index-sele.html%3Fselekode%3DHINGES2026"; fi
  RAAOPD=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=60000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/$OPDU&bred=$1&hoej=$2&kode=$KOPD" 2>&1)
  UDOPD=$(echo "$RAAOPD" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE OPSLAGDAG' | grep -av 'INFO')
  echo "${UDOPD:-SELE OPSLAGDAG FEJL $1: ingen maaling ($3)}" | sed "s/^/[$3 $1] /" | cut -c1-900
  echo "$UDOPD" | grep -q "SELE OPSLAGDAG OK" || HERO_OK=0
done
# SLETBLIV man bliver, hvor man slettede (REN FEJL 22/12, Ida: »når jeg sletter et opslag så ryger det i indbakken?«): »Slet opslaget« i kalenderens og Idébankens menu arkiverede opslaget og kastede kunden over i Indbakken (indbakkenAaben → showTab(23)).
# probe-sletbliv.js: slet fra Kalenderen, Idébanken og Indbakken — samme side bagefter, opslaget Arkiveret og ude af kalenderen, Indbakken tegnes stadig om; briefens »Slet opslaget« fra alle veje lander paa Hjem (Idas laas 7/10), aldrig paa Indbakken. Som kunden og som Ida inde hos kunden. Faldt paa live 3933, bestaar.
KSLB=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1], encoding='utf-8').read()))" "$ROD/tools/designlaas/probe-sletbliv.js")
for SLBB in "390 844 kunde" "1440 940 kunde" "390 844 somkunde" "1440 940 somkunde"; do
  set -- $SLBB
  SLBH=""; [ "$3" = "somkunde" ] && SLBH="&hash=%23somkunde%3DHINGES2026%26fane%3D8"
  RAASLB=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=90000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/sele.html?vis=kunde&fil=index-sele.html%3Fselekode%3DHINGES2026&bred=$1&hoej=$2&kode=$KSLB$SLBH" 2>&1)
  UDSLB=$(echo "$RAASLB" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE SLETBLIV')
  echo "${UDSLB:-SELE SLETBLIV FEJL $1: ingen maaling ($3)}" | sed "s/^/[$3 $1] /" | cut -c1-900
  echo "$UDSLB" | grep -q "SELE SLETBLIV OK" || HERO_OK=0
done
# BSMOEDER (Ida 22/12 via Le Chef: »Det skal gerne fremgå under kommende aftaler, som jeg skal have inde på mit dashboard i mit backstage.« + »jeg vil gerne have, at jeg kan skrive det ind via aftalen på mit dashboard i administrator i stedet for.«):
# probe-bsmoeder.js paa Backstage-Hjem — slukket: ingen moeder; taendt i proeven: UX-, Vaekst- og Contentmoedet staar i »Kommende aftaler« (soendag 27/12, saa fredage fra 8/1), et tryk aabner husets popup (navn, felt, mikrofon, »Gem«),
# noten gemmes i moedets egen liste (ux_ / vaekst_ / content_fredagsnoter), staar som egen flise med swipe-slet, og listerne blandes ikke.
KBSM=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1], encoding='utf-8').read()))" "$ROD/tools/designlaas/probe-bsmoeder.js")
for KBSMB in "390 844" "1440 940"; do
  set -- $KBSMB
  RAAKBSM=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=60000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/sele.html?fil=index-sele.html&side=overblik&bred=$1&hoej=$2&kode=$KBSM" 2>&1)
  UDKBSM=$(echo "$RAAKBSM" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE BSMOEDER')
  echo "${UDKBSM:-SELE BSMOEDER FEJL $1: ingen maaling (admin)}" | sed "s/^/[admin $1] /"
  echo "$UDKBSM" | grep -q "SELE BSMOEDER OK $1" || HERO_OK=0
done
# IBGODK (Ida 21/12 via Le Chef, ordret: »kundernes indbakkedesign spiller heler ikke... alt det der med afventer godkendelse har vi aftalt skulle fjernes«; aftalen: DESIGNLAAS 9/12 »GODKEND« SENDES IKKE TIL INDBAKKEN, Idas »Ja, fjern det« 16/11):
# probe-ibgodk.js paa kundens side 390 og 1440 — tre opslag »Klar til godkendelse« i hukommelsen: intet »Afventer din godkendelse«, ingen raekker, indbakkeRegn uden godkendelser, opslagene uroerte. Modproevet: falder paa live 3912, bestaar med rettelsen.
KIBG=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1], encoding='utf-8').read()))" "$ROD/tools/designlaas/probe-ibgodk.js")
for IBGB in "390 844" "1440 940"; do
  set -- $IBGB
  RAAIBG=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=60000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/sele.html?vis=kunde&fil=index-sele.html%3Fselekode%3DHINGES2026&bred=$1&hoej=$2&kode=$KIBG" 2>&1)
  UDIBG=$(echo "$RAAIBG" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE IBGODK')
  echo "${UDIBG:-SELE IBGODK FEJL $1: ingen maaling (kunde)}" | sed "s/^/[kunde $1] /"
  echo "$UDIBG" | grep -q "SELE IBGODK OK $1" || HERO_OK=0
done
# KALUDGAVE1 (KALFLISER, DESIGNLAAS 29/12; Idas ord 22/12 samlet af Chef 29/12): probe-kaludgave1.js taender kontakten KALFLISER og kraever i Contentkalenderen paa 390, 1200 og 1440 med store data
# (lang titel, fire personer, forslag, stories med 1/3/8 slides, anden skabelon, tom story, uge 53 -> uge 1, forslag -> opslag): »OPSLAG · person« over titlen (ikke formatet), titel og etiket paa én linje med »…«,
# storyens titel = skabelonens navn, ingen status paa story, kun antallet, appens eget story-symbol, story #F4F7FA med graa kant og kontrast >= 4,5, forslag stiplet 1,5 px #686868 uden fyld og skygge.
# Tillaeg 29/12 (Chef efter billederne): titelklip uden mellemrum foer »…« paa opslag, forslag og story, fjorten dage og dagsvisningen, og 1024.
# Modproevet: falder paa live 98562304 (4046), bestaar paa grenen kalfliser.
KKFU=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1], encoding='utf-8').read()))" "$ROD/tools/designlaas/probe-kaludgave1.js")
for KKFUB in "390 844" "1024 768" "1200 900" "1440 940"; do
  set -- $KKFUB
  RAAKKFU=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=60000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/sele.html?vis=kunde&fil=index-sele.html%3Fselekode%3DHINGES2026&bred=$1&hoej=$2&kode=$KKFU" 2>&1)
  UDKKFU=$(echo "$RAAKKFU" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE KALUDGAVE1')
  echo "${UDKKFU:-SELE KALUDGAVE1 FEJL $1: ingen maaling (kunde)}" | sed "s/^/[kunde $1] /" | cut -c1-900
  echo "$UDKKFU" | grep -q "SELE KALUDGAVE1 OK $1" || HERO_OK=0
done
# KALCHIPS (KALFLISER, DESIGNLAAS 29/12; Idas laas »aldrig forkortelser, 1A aldrig uden navnet«): probe-kalchips.js med kontakten KALFLISER taendt — én hel soejlechip pr. opslag inde i flisen, ingen chip paa story,
# ingen chip gentager etiket, titel, person eller format, forslagets chip inde i den stiplede kant, og den lange titel med fire personer goer ikke flisen hoejere. 390, 1200 og 1440.
# Tillaeg 29/12 (Chef: »CHIPPEN må aldrig brydes«) er afloest 30/12 (Chef efter billederne): hele soejlenavnet uden »…«, intet skaaret af, ved 390, 1024, 1200 og 1440, aldrig koden alene.
# Modproevet: falder paa live 98562304 (4046), bestaar paa grenen kalfliser.
KKFC=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1], encoding='utf-8').read()))" "$ROD/tools/designlaas/probe-kalchips.js")
for KKFCB in "390 844" "1024 768" "1200 900" "1440 940"; do
  set -- $KKFCB
  RAAKKFC=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=60000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/sele.html?vis=kunde&fil=index-sele.html%3Fselekode%3DHINGES2026&bred=$1&hoej=$2&kode=$KKFC" 2>&1)
  UDKKFC=$(echo "$RAAKKFC" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE KALCHIPS')
  echo "${UDKKFC:-SELE KALCHIPS FEJL $1: ingen maaling (kunde)}" | sed "s/^/[kunde $1] /" | cut -c1-900
  echo "$UDKKFC" | grep -q "SELE KALCHIPS OK $1" || HERO_OK=0
done
# KALSOEJLE (KALFLISER runde 4, Chef 30/12 efter billederne: »2A · Menneskene b…« ved 1440, »2A · Mennes…« ved 1200; Idas laas »aldrig forkortelser, 1A aldrig uden navnet«): probe-kalsoejle.js
# med kontakten KALFLISER taendt — computerens uge med alle fire soejler: hele navnet i chippen, intet »…«, intet skaaret af, inde i flisen, intet ord delt, HOEJST TO LINJER ved 1200, 1280, 1366, 1440 og 1920, og ugen ens (Chef 30/12: kan et navn ikke staa paa én linje i chippen, staar alle som graa tekst som »Planlagt«); 1A og 2A paa én linje ved 1440.
# Modproevet: falder paa c373be27 (klippet) og a48935e4 (tre linjer ved 1200), bestaar paa grenen kalfliser-4063 efter rettelsen.
KKSJ=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1], encoding='utf-8').read()))" "$ROD/tools/designlaas/probe-kalsoejle.js")
for KKSJB in "1200 900" "1280 900" "1366 900" "1440 940" "1920 1000"; do
  set -- $KKSJB
  RAAKKSJ=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=60000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/sele.html?vis=kunde&fil=index-sele.html%3Fselekode%3DHINGES2026&bred=$1&hoej=$2&kode=$KKSJ" 2>&1)
  UDKKSJ=$(echo "$RAAKKSJ" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE KALSOEJLE')
  echo "${UDKKSJ:-SELE KALSOEJLE FEJL $1: ingen maaling (kunde)}" | sed "s/^/[kunde $1] /" | cut -c1-900
  echo "$UDKKSJ" | grep -q "SELE KALSOEJLE OK $1" || HERO_OK=0
done
# KALFLDATO (KALFLISER runde 4, Chef 30/12): probe-kalfldato.js — kundens Forside, »Kommende opslag«: slukket den gamle datobrik som i dag; taendt datoFlise() 56 x 56 midt i kolonnen paa 64,
# teksten paa linje med »I dag«, datostriben og Backstages datoFliseTil uroert. 390 og 1440. Modproevet: falder paa a48935e4, bestaar paa grenen kalfliser-4063 efter rettelsen.
KKFD=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1], encoding='utf-8').read()))" "$ROD/tools/designlaas/probe-kalfldato.js")
for KKFDB in "390 844" "1440 940"; do
  set -- $KKFDB
  RAAKKFD=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=60000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/sele.html?vis=kunde&fil=index-sele.html%3Fselekode%3DHINGES2026&bred=$1&hoej=$2&kode=$KKFD" 2>&1)
  UDKKFD=$(echo "$RAAKKFD" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE KALFLDATO')
  echo "${UDKKFD:-SELE KALFLDATO FEJL $1: ingen maaling (kunde)}" | sed "s/^/[kunde $1] /" | cut -c1-900
  echo "$UDKKFD" | grep -q "SELE KALFLDATO OK $1" || HERO_OK=0
done
# KALSTORYOP (KALFLISER runde 3, Chef 29/12 punkt A): probe-kalstoryop.js med kontakten taendt — en story bundet til et opslag viser »3 stories · <opslagets titel>« paa én linje,
# klippet med »…« uden mellemrum, i dagens graa og uden ny linje, i Kalenderen og paa Forsiden; uden opslag praecis »3 stories«. 390, 1024, 1200 og 1440.
# Modproevet: falder paa grenens forrige commit c219881c, bestaar paa grenen kalfliser.
KKSO=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1], encoding='utf-8').read()))" "$ROD/tools/designlaas/probe-kalstoryop.js")
for KKSOB in "390 844" "1024 768" "1200 900" "1440 940"; do
  set -- $KKSOB
  RAAKKSO=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=60000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/sele.html?vis=kunde&fil=index-sele.html%3Fselekode%3DHINGES2026&bred=$1&hoej=$2&kode=$KKSO" 2>&1)
  UDKKSO=$(echo "$RAAKKSO" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE KALSTORYOP')
  echo "${UDKKSO:-SELE KALSTORYOP FEJL $1: ingen maaling (kunde)}" | sed "s/^/[kunde $1] /" | cut -c1-900
  echo "$UDKKSO" | grep -q "SELE KALSTORYOP OK $1" || HERO_OK=0
done
# KALFORSLAGSORT (KALFLISER runde 3, Chef 29/12 punkt D): probe-kalforslagsort.js med kontakten taendt — forslagets titel er sort #1A1A1A som opslagets i Kalenderen (uge og fjorten dage) og paa Forsiden;
# stiplet #686868 og ordet »Forslag« baerer forskellen. 390, 1024, 1200 og 1440.
# Modproevet: falder paa grenens forrige commit c219881c (computeren graa), bestaar paa grenen kalfliser.
KKFS=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1], encoding='utf-8').read()))" "$ROD/tools/designlaas/probe-kalforslagsort.js")
for KKFSB in "390 844" "1024 768" "1200 900" "1440 940"; do
  set -- $KKFSB
  RAAKKFS=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=60000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/sele.html?vis=kunde&fil=index-sele.html%3Fselekode%3DHINGES2026&bred=$1&hoej=$2&kode=$KKFS" 2>&1)
  UDKKFS=$(echo "$RAAKKFS" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE KALFORSLAGSORT')
  echo "${UDKKFS:-SELE KALFORSLAGSORT FEJL $1: ingen maaling (kunde)}" | sed "s/^/[kunde $1] /" | cut -c1-900
  echo "$UDKKFS" | grep -q "SELE KALFORSLAGSORT OK $1" || HERO_OK=0
done
# HJEMSTORY (KALFLISER, Chef 29/12: »Med kontakten slukket skal kunden se præcis det samme som i dag« og »HJEM FØLGER MED«): probe-hjemstory.js — kontakten KALFLISER findes og er slukket, Kalenderen og Forsiden slukket er som i dag
# (storyen med egen titel og »Ikke startet · 3 stories«, ingen .kalfl), og taendt er Forsidens raekke og Kalenderens flise ens for opslag, forslag og story. 390 og 1440. Modproevet: falder paa live 98562304 (kontakten findes ikke), bestaar paa grenen.
KKFH=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1], encoding='utf-8').read()))" "$ROD/tools/designlaas/probe-hjemstory.js")
for KKFHB in "390 844" "1440 940"; do
  set -- $KKFHB
  RAAKKFH=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=60000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/sele.html?vis=kunde&fil=index-sele.html%3Fselekode%3DHINGES2026&bred=$1&hoej=$2&kode=$KKFH" 2>&1)
  UDKKFH=$(echo "$RAAKKFH" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE HJEMSTORY')
  echo "${UDKKFH:-SELE HJEMSTORY FEJL $1: ingen maaling (kunde)}" | sed "s/^/[kunde $1] /" | cut -c1-900
  echo "$UDKKFH" | grep -q "SELE HJEMSTORY OK $1" || HERO_OK=0
done
# OVERKANT · »TILFOEJ DAG« I KONTOUDTOGET STAAR ALTID PAA SKAERMEN (fejltraaden 16/12, ekstern test af Modul 2, QA16: paa 390 laa knappen inde i den rullende dagraekke og saas foerst ved at rulle sidelaens).
# probe-m2tildag.js: telefonen (360, 390): fire dage, hver valgt — knappen staar paa skaermen, i kalenderen og uden for den rullende dagraekke, og et tryk rammer den. Computeren (1440, 1920): syv dage, ogsaa rullet halvvejs og til sidste dag (Le Chef 16/12: med 7 dage paa 1440 stod knappen uden for kalenderen) — knappens kolonne staar fast i hoejre side. Modproevet: faldt paa 3752 paa alle fire bredder, bestaar efter.
KM2TD=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1], encoding='utf-8').read()))" "$ROD/tools/designlaas/probe-m2tildag.js")
for M2TDB in "360 780" "390 844" "1440 940" "1920 1000"; do
  set -- $M2TDB
  RAAM2TD=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=300000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/sele.html?vis=kunde&fil=index-sele.html%3Fselekode%3DHINGES2026&bred=$1&hoej=$2&kode=$KM2TD" 2>&1)
  UDM2TD=$(echo "$RAAM2TD" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE M2TILDAG')
  echo "${UDM2TD:-SELE M2TILDAG FEJL $1: ingen maaling}"
  echo "$UDM2TD" | grep -q "SELE M2TILDAG OK $1" || HERO_OK=0
done
# KUNDENS INDBAKKE A · OVERKANT (Ida 15/12: intet uden for skaermen 390–1920): probe-ibkovk.js = OVERKANTs store, grimme datasaet (150 beskeder, links paa over 200 tegn, tomme felter)
# paa fem tilstande af A (listen, aaben besked, aaben med svar, ny besked, Sendt). Modproevet: faldt med husets link i listens linje (122 px ude paa 390), bestaar.
KIOV=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1], encoding='utf-8').read()))" "$ROD/tools/designlaas/probe-ibkovk.js")
for IOVB in "390 844" "768 940" "1000 940" "1280 940" "1440 940" "1920 1000"; do
  set -- $IOVB
  RAAIOV=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),$(($2+60)) --virtual-time-budget=150000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/sele.html?vis=kunde&fil=index-sele.html%3Fselekode%3DHINGES2026&bred=$1&hoej=$2&kode=$KIOV" 2>&1)
  UDIOV=$(echo "$RAAIOV" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE IBKOVK')
  echo "${UDIOV:-SELE IBKOVK FEJL $1: ingen maaling (kunde)}" | sed "s/^/[kunde $1] /"
  echo "$UDIOV" | grep -q "SELE IBKOVK OK $1" || HERO_OK=0
done
# BRIEFENS HAK (Le Chef 15/12: GitHubs HAK 1440 froes 451 ms ved »Kalenderen → briefen med cover igen« og 360 ms ved »Brief → browserens Tilbage igen«; MAALT med CPU'en 8 gange ned: visningen tog 160–330 ms i een opgave):
# probe-briefhak.js — den nye side forberedes, mens den stadig er skjult, i en opgave for sig (skHoldForbered), og vises i en senere; er den uaendret, koerer visningen ikke ensretteren, heroen, baandet, luftvagten eller pladsholderne igen,
# og efter visningen er siden faerdig (en ny ensretning aendrer ingen klasser, heroen og baandets navn staar). Strukturel, saa den ikke svinger med maskinens fart.
KBH=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1], encoding='utf-8').read()))" "$ROD/tools/designlaas/probe-briefhak.js")
for BHB in "390 844" "1440 940"; do
  set -- $BHB
  RAABH=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=200000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/sele.html?vis=kunde&fil=index-sele.html%3Fselekode%3DHINGES2026&bred=$1&hoej=$2&kode=$KBH" 2>&1)
  UDBH=$(echo "$RAABH" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE BRIEFHAK')
  echo "${UDBH:-SELE BRIEFHAK FEJL $1: ingen maaling (kunde)}" | sed "s/^/[kunde $1] /"
  echo "$UDBH" | grep -q "SELE BRIEFHAK OK $1" || HERO_OK=0
done
# MØDESIDEN HOLDER KALENDEREN STILLE (fejltråden 16/12 for Le Chef — MELLEMTILSTANDE 390 »Mødesiden: åbn«, gammel fejl på 3712–3733: Kalenderens body-klasser blev taget af,
# mens holdet stadig viste Kalenderen; html:has(body.kal-ny-tlf) skiftede sidens baggrund i første billede). probe-moedehold.js på telefonen (klasserne findes kun dér):
# Kalenderen beholder klasser og baggrund under holdet, mødesiden måles uden dem, og de er væk, når den vises. Strukturel. Faldt på 3733, består med skBodyKl.
KMH=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1], encoding='utf-8').read()))" "$ROD/tools/designlaas/probe-moedehold.js")
RAAMH=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=430,1000 --virtual-time-budget=60000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/sele.html?vis=kunde&fil=index-sele.html%3Fselekode%3DHINGES2026&bred=390&hoej=844&kode=$KMH" 2>&1)
UDMH=$(echo "$RAAMH" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE MOEDEHOLD')
echo "${UDMH:-SELE MOEDEHOLD FEJL 390: ingen maaling (kunde)}" | sed "s/^/[kunde 390] /"
echo "$UDMH" | grep -q "SELE MOEDEHOLD OK 390" || HERO_OK=0
# MODULMENU (Ida 15/12 via Le Chef: »jeg mente også under forløbet - så modulerne kommer derunder« · »ikke med cirkler bare tekst« · »det er kun til navigation«; kundeport: »Ja, læg det ud«) — TAENDT (FORLOEB_MODULMENU):
# probe-modulmenu.js som YOU GOT THIS-kunde paa 390 og 1440 — de aabne moduler staar foldet ud under »Forløbet« i sidemenuen og i Mere-menuen med Forløbets modulnavne, som husets underpunkter (lige hoeje, samme luft, intet skaaret over),
# KUN TEKST: ingen cirkel, intet flueben, intet ikon ved modulerne (fluebenet hoerer til Forløbets modulfliser, forloebModulGjort); klik aabner modulet; et modul, der aabner senere, staar ikke i menuen.
# Modproevet: faldt paa cirkel-udgaven bf643daf (»har 2 cirkel/ikon i menuen«), bestaar paa rettelsen (93 tjek paa 390, 121 paa 1440).
KMM=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1], encoding='utf-8').read()))" "$ROD/tools/designlaas/probe-modulmenu.js")
for MMB in "390 844" "1440 940"; do
  set -- $MMB
  RAAMM=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=60000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/sele.html?vis=kunde&fil=index-sele.html%3Fselekode%3DHINGES2026&bred=$1&hoej=$2&kode=$KMM" 2>&1)
  UDMM=$(echo "$RAAMM" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE MODULMENU')
  echo "${UDMM:-SELE MODULMENU FEJL $1: ingen maaling}"
  echo "$UDMM" | grep -q "SELE MODULMENU OK $1" || HERO_OK=0
done
# MENUFOLD (Ida 16/12 via Le Chef: »Menuen med forløbet skal ALTID kunne foldes sammen og man skal kunne lukke dem samme igen! og hvis en kunde klikker på et modul skal det være markeret at kunden står der.«) — DESIGNLÅS 16/12: »Menuer med underpunkter kan ALTID foldes sammen og ud igen; det aktive punkt er altid markeret.«
# probe-menufold.js som YOU GOT THIS-kunde paa 390 og 1440 — Forløbet har Værktøjskassens pil i sidemenuen og i Mere-menuen; et tryk folder modulerne sammen og et nyt ud, uden at skifte side; hver anden gruppe med underpunkter lukker og aabner igen;
# modulet, kunden staar i, har menuens graa markering og er det eneste markerede punkt, Forløbet staar foldet ud og kan stadig foldes sammen. Faldt paa 394c9dd9 (6 fund paa 390, 9 paa 1440), bestaar med rettelsen.
KMF=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1], encoding='utf-8').read()))" "$ROD/tools/designlaas/probe-menufold.js")
for MFB in "390 844" "1440 940"; do
  set -- $MFB
  RAAMF=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=60000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/sele.html?vis=kunde&fil=index-sele.html%3Fselekode%3DHINGES2026&bred=$1&hoej=$2&kode=$KMF" 2>&1)
  UDMF=$(echo "$RAAMF" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE MENUFOLD')
  echo "${UDMF:-SELE MENUFOLD FEJL $1: ingen maaling}"
  echo "$UDMF" | grep -q "SELE MENUFOLD OK $1" || HERO_OK=0
done
# SBMSYNK (Ida 17/12 via Le Chef: »sørg for, at det synkroniserer med opgaverne. Så hvis en kunde går ind i mine redskaber og retter til derinde, så er det vigtigt, at det bliver synkroniseret med opgaven på lektionen også«).
# probe-sbmsynk.js som kunde paa 390 og 1440 med en kladde paa enheden: ret i Mit Shinebarometer → opgaven 1.3 og 3.2 viser rettelsen; ret i opgaven 1.3 + »Gem ændringer« → Mit Shinebarometer viser den; de andre svar og 3.3 er uroerte.
# Faldt paa 245a9c58 (3800: 3 fund paa 390 og 1440), bestaar med rettelsen.
KSYN=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1], encoding='utf-8').read()))" "$ROD/tools/designlaas/probe-sbmsynk.js")
for SYNB in "390 844" "1440 940"; do
  set -- $SYNB
  RAASYN=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=60000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/sele.html?vis=kunde&fil=index-sele.html%3Fselekode%3DHINGES2026&bred=$1&hoej=$2&kode=$KSYN" 2>&1)
  UDSYN=$(echo "$RAASYN" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE SBMSYNK')
  echo "${UDSYN:-SELE SBMSYNK FEJL $1: ingen maaling}" | cut -c1-600
  echo "$UDSYN" | grep -q "SELE SBMSYNK OK $1" || HERO_OK=0
done
# MENUPIL (Ida 17/12, billede af kundens sidemenu: »Pilene skal fjernes i menuen, og man skal kunne klikke på hele bjælken, hvor de folder sig ud, og ikke kun derhen, hvor pilen er.«) — låsen 16/12 gælder: altid foldbar, det aktive punkt markeret.
# probe-menupil.js som YOU GOT THIS-kunde paa 390 og 1440 — ingen pil ved Forløbet og Mine redskaber (sidemenu og Mere); 1440: et tryk paa teksten og helt ude til hoejre aabner siden fra en anden side og folder ud, inde i afsnittet (siden eller et underpunkt) folder sammen og ud uden sideskift, underpunktet forbliver markeret;
# 390: et tryk paa bjaelken i Mere folder underpunkterne vaek og frem, Mere bliver staaende. Faldt paa 9f0934e9 (3797) og 799e0196 (3799: 10 fund paa 390, 16 paa 1440), bestaar med rettelsen (23 og 57 tjek).
KMP=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1], encoding='utf-8').read()))" "$ROD/tools/designlaas/probe-menupil.js")
for MPB in "390 844" "1440 940"; do
  set -- $MPB
  RAAMP=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=60000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/sele.html?vis=kunde&fil=index-sele.html%3Fselekode%3DHINGES2026&bred=$1&hoej=$2&kode=$KMP" 2>&1)
  UDMP=$(echo "$RAAMP" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE MENUPIL')
  echo "${UDMP:-SELE MENUPIL FEJL $1: ingen maaling}" | cut -c1-600
  echo "$UDMP" | grep -q "SELE MENUPIL OK $1" || HERO_OK=0
done
# HOVEDFOLD (Ida 17/12 via Le Chef: »når jeg klikker på mine redskaber - så lukker menuen ikke sammen igen«) — probe-hovedfold.js som YOU GOT THIS-kunde paa 390 og 1440: et tryk paa et udfoldet hovedpunkt (Forløbet, Mine redskaber) folder det sammen uden sideskift, ogsaa fra en anden side; naeste tryk folder ud og aabner siden;
# det aktive punkt er altid markeret (hovedpunktet, naar det er foldet sammen). Faldt paa 9e46c438 (3811), bestaar med rettelsen.
KHF=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1], encoding='utf-8').read()))" "$ROD/tools/designlaas/probe-hovedfold.js")
for HFB in "390 844" "1440 940"; do
  set -- $HFB
  RAAHF=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=60000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/sele.html?vis=kunde&fil=index-sele.html%3Fselekode%3DHINGES2026&bred=$1&hoej=$2&kode=$KHF" 2>&1)
  UDHF=$(echo "$RAAHF" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE HOVEDFOLD')
  echo "${UDHF:-SELE HOVEDFOLD FEJL $1: ingen maaling}" | cut -c1-600
  echo "$UDHF" | grep -q "SELE HOVEDFOLD OK $1" || HERO_OK=0
done
# FLALLE (Ida 17/12, billede: under Forløbet stod kun »Introduktion til forløbet« og »Del 1 – Energi«: »Hvorfor kan jeg ikke se del 2 strategi og del 3 resultater herunder forløbet?«) — hendes ordre 17/12: alle fire dele under Forløbet.
# probe-flalle.js som YOU GOT THIS-kunde paa 390 og 1440 med basens faser som live og kun modul 1–5 hos kunden: alle fire dele i menuen; Del 2 og Del 3 viser delens overskrift og delens foerste modul som Forløbets laaste raekke »Låses op i modul N«;
# Forløbet viser alle fire dele; med kundens moduler staar de selv under delen. Faldt paa 245a9c58 (3800: 4 fund paa 390 og 1440), bestaar med rettelsen.
KFA=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1], encoding='utf-8').read()))" "$ROD/tools/designlaas/probe-flalle.js")
for FAB in "390 844" "1440 940"; do
  set -- $FAB
  RAAFA=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=60000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/sele.html?vis=kunde&fil=index-sele.html%3Fselekode%3DHINGES2026&bred=$1&hoej=$2&kode=$KFA" 2>&1)
  UDFA=$(echo "$RAAFA" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE FLALLE')
  echo "${UDFA:-SELE FLALLE FEJL $1: ingen maaling}" | cut -c1-600
  echo "$UDFA" | grep -q "SELE FLALLE OK $1" || HERO_OK=0
done
# MREDHAK (Ida 17/12, video fra »Se som kunde« på computer: »dette hak sker når jeg klikker på mine redskaber. husk at teksten i coverbilledet skal følge med. slet popppunsoverskriften Energi - det skal i stedet stå i coveret: Mine redskaber - energi«).
# probe-mredhak.js som YOU GOT THIS-kunde paa 390 og 1440 — hvert billede i klikket paa Mine redskaber og afdelingerne: ingen pil, ingen menupunkter flytter sig, coveret siger »Mine redskaber – Energi/Strategi/Resultat« og aldrig et forkert navn undervejs;
# siden viser kun den valgte afdeling uden Poppins-overskrift; Energi er det markerede punkt. Faldt paa 245a9c58 (3800: 9 fund paa 390, 17 paa 1440), bestaar med rettelsen.
KMH2=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1], encoding='utf-8').read()))" "$ROD/tools/designlaas/probe-mredhak.js")
for MHB in "390 844" "1440 940"; do
  set -- $MHB
  RAAMH2=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=60000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/sele.html?vis=kunde&fil=index-sele.html%3Fselekode%3DHINGES2026&bred=$1&hoej=$2&kode=$KMH2" 2>&1)
  UDMH2=$(echo "$RAAMH2" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE MREDHAK')
  echo "${UDMH2:-SELE MREDHAK FEJL $1: ingen maaling}" | cut -c1-600
  echo "$UDMH2" | grep -q "SELE MREDHAK OK $1" || HERO_OK=0
done
# VKLAAS10 (Ida 17/12 via Le Chef: »værktøjskassen skal deaktiveres indtil modul 10! det er ok fordi kunden ser guiden til noter i rundvisningen«) — probe-vklaas10.js som YOU GOT THIS-kunde paa 390 og 1440: laas i sidemenu, bundmenu og Mere, laasearket »Værktøjskassen åbner med modul 10 …«, ingen genvej ind; aaben med Modul 10 og med alt aabent.
KVKL=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1], encoding='utf-8').read()))" "$ROD/tools/designlaas/probe-vklaas10.js")
for VKLB in "390 844" "1440 940"; do
  set -- $VKLB
  RAAVKL=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=60000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/sele.html?vis=kunde&fil=index-sele.html%3Fselekode%3DHINGES2026&bred=$1&hoej=$2&kode=$KVKL" 2>&1)
  UDVKL=$(echo "$RAAVKL" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE VKLAAS10')
  echo "${UDVKL:-SELE VKLAAS10 FEJL $1: ingen maaling}" | cut -c1-600
  echo "$UDVKL" | grep -q "SELE VKLAAS10 OK $1" || HERO_OK=0
done
# MENULUK (Ida 17/12 via Le Chef: »hver gang en kunde lander i sit studio - så skal alle menuer være lukket og ikke foldet ud«) — probe-menuluk.js paa 390 og 1440: Forløbet og Mine redskaber foldet sammen ved landing og login; et modul og en afdeling folder netop den menu ud (laasen 16/12).
KMLK=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1], encoding='utf-8').read()))" "$ROD/tools/designlaas/probe-menuluk.js")
for MLKB in "390 844" "1440 940"; do
  set -- $MLKB
  RAAMLK=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=60000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/sele.html?vis=kunde&fil=index-sele.html%3Fselekode%3DHINGES2026&bred=$1&hoej=$2&kode=$KMLK" 2>&1)
  UDMLK=$(echo "$RAAMLK" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE MENULUK')
  echo "${UDMLK:-SELE MENULUK FEJL $1: ingen maaling}" | cut -c1-600
  echo "$UDMLK" | grep -q "SELE MENULUK OK $1" || HERO_OK=0
done
# SBMDESIGN (Ida 17/12 via Le Chef: Shinebarometerets dele ens med Overskud/Underskud, hvide fliser med skygge, ingen versaler, »Kroppens signaler«; bygget slukket bag SBM_DESIGN2)
# probe-sbmdesign.js som kunde paa 390 og 1440 med en kladde paa enheden: ret i Mit Shinebarometer → opgaven 1.3 og 3.2 viser rettelsen; ret i opgaven 1.3 + »Gem ændringer« → Mit Shinebarometer viser den; de andre svar og 3.3 er uroerte.
# Faldt paa 245a9c58 (3800: 3 fund paa 390 og 1440), bestaar med rettelsen.
KSDS=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1], encoding='utf-8').read()))" "$ROD/tools/designlaas/probe-sbmdesign.js")
for SYNB in "390 844" "1440 940"; do
  set -- $SYNB
  RAASYN=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=60000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/sele.html?vis=kunde&fil=index-sele.html%3Fselekode%3DHINGES2026&bred=$1&hoej=$2&kode=$KSDS" 2>&1)
  UDSYN=$(echo "$RAASYN" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE SBMDESIGN')
  echo "${UDSYN:-SELE SBMDESIGN FEJL $1: ingen maaling}" | cut -c1-600
  echo "$UDSYN" | grep -q "SELE SBMDESIGN OK $1" || HERO_OK=0
done
# ALTVEJ (Ida 17/12 på sin testkonto »Ida Studio«: »skulle jeg som testkonto ikke have adgang til det hele?« — Modul 3–6 stod med »Åbner om 14 dage«, selv med »alt åbent« (Idas klik 17/11)): probe-altvej.js paa 390 og 1440.
# Med alt aabent har et modul uden video »På vej« (laasen 14/11), aldrig en nedtaelling; uden alt aabent staar kundens nedtaelling som foer. Faldt paa 3781, bestaar efter.
KAV=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1], encoding='utf-8').read()))" "$ROD/tools/designlaas/probe-altvej.js")
for AVB in "390 844" "1440 940"; do
  set -- $AVB
  RAAAV=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=60000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/sele.html?vis=kunde&fil=index-sele.html%3Fselekode%3DHINGES2026&bred=$1&hoej=$2&kode=$KAV" 2>&1)
  UDAV=$(echo "$RAAAV" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a -E 'SELE ALTVEJ (OK|FEJL)')
  echo "${UDAV:-SELE ALTVEJ FEJL $1: ingen maaling}" | cut -c1-600
  echo "$UDAV" | grep -q "SELE ALTVEJ OK $1" || HERO_OK=0
done
# SKEMATAL (Birgit på live 3775, 16/12, fund 10: Forsiden sagde »12 spørgsmål«, skemaet talte »x af 10«, fordi to spørgsmål er skjult i Studio): probe-skematal.js som kunde paa 390 og 1440 — hvert »n spørgsmål« om startskemaet er det antal, kunden faar. Faldt paa 3780, bestaar efter.
KSKT=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1]).read()))" "$ROD/tools/designlaas/probe-skematal.js")
for SKTB in "390 844" "1440 940"; do
  set -- $SKTB
  RAASKT=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=60000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/sele.html?vis=kunde&fil=index-sele.html%3Fselekode%3DHINGES2026&bred=$1&hoej=$2&kode=$KSKT" 2>&1)
  UDSKT=$(echo "$RAASKT" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a -E 'SELE SKEMATAL (OK|FEJL)')
  echo "${UDSKT:-SELE SKEMATAL FEJL $1: ingen maaling}" | cut -c1-600
  echo "$UDSKT" | grep -q "SELE SKEMATAL OK $1" || HERO_OK=0
done
# SKEMADOER (låst 15/11: 0.6 er låst, til 0.1–0.5 er set · Birgit på live 3775, 16/12, fund 11: Forsidens »Start her« og »Udfyld« åbnede skemaet, mens 0.6 var låst): probe-skemadoer.js som kunde paa 390 og 1440 — hver dør giver låsebeskeden, til Modul 0 er set. Faldt paa 3780, bestaar efter.
KSKD=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1]).read()))" "$ROD/tools/designlaas/probe-skemadoer.js")
for SKDB in "390 844" "1440 940"; do
  set -- $SKDB
  RAASKD=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=60000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/sele.html?vis=kunde&fil=index-sele.html%3Fselekode%3DHINGES2026&bred=$1&hoej=$2&kode=$KSKD" 2>&1)
  UDSKD=$(echo "$RAASKD" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a -E 'SELE SKEMADOER (OK|FEJL)')
  echo "${UDSKD:-SELE SKEMADOER FEJL $1: ingen maaling}" | cut -c1-600
  echo "$UDSKD" | grep -q "SELE SKEMADOER OK $1" || HERO_OK=0
done
# STJERNEPLIGT (Ida 15/12 via Le Chef: »øv - kan man ikke gøre sådan at de SKAL give stjerner? det troede jeg de skulle«) — kontakten STJERNEPLIGT står slukket; prøven tænder den i browseren.
# probe-stjernepligt.js paa 390 og 1440: kortet efter lektionen lukkes ikke uden stjerner (intet kryds, Escape og klik udenfor lukker ikke; »Se lektionen igen« gemmer og markerer intet),
# KUN FREMADRETTET (Ida 15/12): en tidligere set lektion uden stjerner giver intet kort, når en anden åbnes; mikrofonen står i kommentarfeltet. Skrivninger fanges i prøven.
# Faldt paa 3712, bestaar med rettelsen; punkt 2 faldt paa 5a098cb2 (der spurgte tidligere lektioner).
KSTJ=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1], encoding='utf-8').read()))" "$ROD/tools/designlaas/probe-stjernepligt.js")
for STJB in "390 844" "1440 940"; do
  set -- $STJB
  RAASTJ=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=60000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/sele.html?vis=kunde&fil=index-sele.html%3Fselekode%3DHINGES2026&bred=$1&hoej=$2&kode=$KSTJ" 2>&1)
  UDSTJ=$(echo "$RAASTJ" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE STJERNEPLIGT')
  echo "${UDSTJ:-SELE STJERNEPLIGT FEJL $1: ingen maaling}"
  echo "$UDSTJ" | grep -q "SELE STJERNEPLIGT OK $1" || HERO_OK=0
done
# »VIDERE« UDEN STJERNER (Birgit 16/12 fund 5 via Le Chef: knappen er blegrød og gør ingenting, intet fortæller hvorfor) — stjernekravet står; et tryk får stjernerne til at blinke med husets blink, og den første stjerne får fokus. Ingen hjælpelinje.
# probe-stjvidere.js — faldt på 394c9dd9 (3 fund på 390 og 1440).
KSTV=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1], encoding='utf-8').read()))" "$ROD/tools/designlaas/probe-stjvidere.js")
for STVB in "390 844" "1440 940"; do
  set -- $STVB
  RAASTV=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=60000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/sele.html?vis=kunde&fil=index-sele.html%3Fselekode%3DHINGES2026&bred=$1&hoej=$2&kode=$KSTV" 2>&1)
  UDSTV=$(echo "$RAASTV" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE STJVIDERE')
  echo "${UDSTV:-SELE STJVIDERE FEJL $1: ingen maaling}"
  echo "$UDSTV" | grep -q "SELE STJVIDERE OK $1" || HERO_OK=0
done
# FRYS OVER VINDUET (fejltråden 15/12 for Le Chef: MELLEMTILSTANDE 390 »Kalenderen (rullet ned) → briefen« — hele ugen rykkede 158 px ned i holdet, målt på live 3709).
# skFrys sprang elementer helt over vinduet over; båndet over kanten skiftede højde, da briefen ændrede body-klasserne. probe-frysover.js i rigtig tid med kunde2-dataene:
# kalenderen rulles ned, der trykkes på et opslag, båndet over vinduet får en anden højde — dagkortene må ikke flytte sig 1 px, mens kalenderen holdes. Uafhængig af klokken.
# Modproevet: faldt paa 3709 (162 px), bestaar med rettelsen.
UDFO=$(CHROME="$C" python3 "$ROD/tools/designlaas/frysover.py" "$ROD" 2>&1 | grep -a "SELE FRYSOVER"); echo "${UDFO:-SELE FRYSOVER FEJL: ingen maaling}"
echo "$UDFO" | grep -q "SELE FRYSOVER OK" || HERO_OK=0
# DATOSTRIBEN FOELGER FINGEREN (REN FEJL, Ida 23/12 via Le Chef: »jeg kan ikke scrolle naturligt i datoerne øverst«): telefonens Content kalender; et roligt vandret traek paa
# datostriben flytter striben med fingeren og skifter uge ved slip; kort og lodret traek skifter ikke, og et tryk vaelger stadig dagen. probe-knswipe.js som kunde paa 390 (1440: kun telefonen).
KKN=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1], encoding='utf-8').read()))" "$ROD/tools/designlaas/probe-knswipe.js")
for KN in "390 844" "1440 940"; do
  set -- $KN
  RAAKN=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=60000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/sele.html?vis=kunde&fil=index-sele.html%3Fselekode%3DHINGES2026&bred=$1&hoej=$2&kode=$KKN" 2>&1)
  UDKN=$(echo "$RAAKN" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE KNSWIPE')
  echo "${UDKN:-SELE KNSWIPE FEJL $1: ingen maaling (kunde)}" | sed "s/^/[kunde $1] /"
  echo "$UDKN" | grep -q "SELE KNSWIPE OK $1" || HERO_OK=0
done
# KALDAGTOP kalenderens dagfliser på telefonen (DESIGNLÅS 20/12, Ida via Le Chef: overskriften står ikke i flisen, ingen plus/tilføj i dagene, man tilføjer via »Tilføj« nederst).
# probe-kaldagtop.js med kunde2-dataene: slukket er det gamle urørt; tændt står hver dags overskrift over flisen, og ingen dag har plus- eller tilføj-knap. Alle ugedage (mandag vælges).
UDKDT=$(CHROME="$C" python3 "$ROD/tools/designlaas/kaldagtop.py" "$ROD" 2>&1 | grep -a "SELE KALDAGTOP"); echo "${UDKDT:-SELE KALDAGTOP FEJL: ingen maaling}"
{ echo "$UDKDT" | grep -q "SELE KALDAGTOP OK 390" && echo "$UDKDT" | grep -q "SELE KALDAGTOP OK 1440"; } || HERO_OK=0
# BRIEFENS HAK 2 (fejltråden 15/12 for Le Chef — HAK 1440 på GitHub 3707–3711: »Kalenderen → brief« frøs 450–640 ms; MÅLT i CPU-profilen med CPU'en 8 gange ned: anden forberedelse målte hele siden forfra, ca. 300 ms):
# probe-briefhak2.js — ændres briefen efter første forberedelse, måler anden forberedelse kun det ændrede (ensretteren på de ændrede elementer; båndet og heroen kun, hvis ændringen ligger i dem), og siden vises færdig. Strukturel.
KBH2=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1], encoding='utf-8').read()))" "$ROD/tools/designlaas/probe-briefhak2.js")
for BHB in "390 844" "1440 940"; do
  set -- $BHB
  RAABH2=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=200000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/sele.html?vis=kunde&fil=index-sele.html%3Fselekode%3DHINGES2026&bred=$1&hoej=$2&kode=$KBH2" 2>&1)
  UDBH2=$(echo "$RAABH2" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE BRIEFHAK2')
  echo "${UDBH2:-SELE BRIEFHAK2 FEJL $1: ingen maaling (kunde)}" | sed "s/^/[kunde $1] /"
  echo "$UDBH2" | grep -q "SELE BRIEFHAK2 OK $1" || HERO_OK=0
done
# KALENDEREN I 2.3: GEM ÆNDRINGER, ÉN SKRIFT, HELE LINJER, INGEN LYSEBLÅ POST (Ida 14/12: »jeg mangler gem ændringer som knap! og hvad sker der for en million forskellige tekststørrelser ikl de blå??«):
# probe-ktflise.js hos kunden (7 dage med lange og korte poster + en tom dag) og i Studio (side 4) paa 390 og 1440: »Gem ændringer« (hvid, grå ramme) mellem »Jeg gør det senere« og den røde, ét tryk viser »Gemt«;
# al tekst i fliserne 12/16 px som eksemplet; hele linjer med »…«, aldrig skåret over; ingen lyseblå flise; den tomme post hvid med #DEDEDE og #686868. Modproevet: faldt paa 3673, bestaar med rettelsen.
KKTF=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1], encoding='utf-8').read()))" "$ROD/tools/designlaas/probe-ktflise.js")
for KTFV in kunde; do for KTFB in "360 800" "390 844" "600 900"; do
  set -- $KTFB
  if [ "$KTFV" = dash ]; then KTFU="vis=dash&side=overblik&fil=index-sele.html"; else KTFU="vis=kunde&fil=index-sele.html%3Fselekode%3DHINGES2026"; fi
  KTFTO="$TO"; [ "${GITHUB_ACTIONS:-}" = "true" ] && [ -n "$TO" ] && KTFTO="${TO% *} 420"   # 7 bredder × 600 tjek: lokalt 7–16 s pr. bredde, hos GitHub over 180 s på 900–1440 (3677 rød 14/12 »ingen maaling«); samme tjek, kun længere ventetid
  RAAKTF=$($KTFTO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=200000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/sele.html?$KTFU&bred=$1&hoej=$2&kode=$KKTF" 2>&1)
  UDKTF=$(echo "$RAAKTF" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE KTFLISE')
  echo "${UDKTF:-SELE KTFLISE FEJL $1: ingen maaling ($KTFV)}" | sed "s/^/[$KTFV $1] /"
  echo "$UDKTF" | grep -q "SELE KTFLISE OK $1" || HERO_OK=0
done; done

# KALENDEREN I 2.3, BREDE SKÆRME (15/12: samme prøve og samme krav som »KALENDEREN I 2.3« ovenfor — delt i tre afsnit, så GitHub kan køre dem i hver sin gruppe; design-1 ramte loftet på 45 min med alle 9 målinger i ét afsnit):
KKTF=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1], encoding='utf-8').read()))" "$ROD/tools/designlaas/probe-ktflise.js")
for KTFV in kunde; do for KTFB in "700 900" "900 900" "1024 900" "1440 940"; do
  set -- $KTFB
  if [ "$KTFV" = dash ]; then KTFU="vis=dash&side=overblik&fil=index-sele.html"; else KTFU="vis=kunde&fil=index-sele.html%3Fselekode%3DHINGES2026"; fi
  KTFTO="$TO"; [ "${GITHUB_ACTIONS:-}" = "true" ] && [ -n "$TO" ] && KTFTO="${TO% *} 420"   # 7 bredder × 600 tjek: lokalt 7–16 s pr. bredde, hos GitHub over 180 s på 900–1440 (3677 rød 14/12 »ingen maaling«); samme tjek, kun længere ventetid
  RAAKTF=$($KTFTO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=200000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/sele.html?$KTFU&bred=$1&hoej=$2&kode=$KKTF" 2>&1)
  UDKTF=$(echo "$RAAKTF" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE KTFLISE')
  echo "${UDKTF:-SELE KTFLISE FEJL $1: ingen maaling ($KTFV)}" | sed "s/^/[$KTFV $1] /"
  echo "$UDKTF" | grep -q "SELE KTFLISE OK $1" || HERO_OK=0
done; done

# KALENDEREN I 2.3 I STUDIO (15/12: samme prøve og samme krav som »KALENDEREN I 2.3« ovenfor, i Studio på 390 og 1440 — delt ud af afsnittet af samme grund):
KKTF=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1], encoding='utf-8').read()))" "$ROD/tools/designlaas/probe-ktflise.js")
for KTFV in dash; do for KTFB in "390 844" "1440 940"; do
  set -- $KTFB
  if [ "$KTFV" = dash ]; then KTFU="vis=dash&side=overblik&fil=index-sele.html"; else KTFU="vis=kunde&fil=index-sele.html%3Fselekode%3DHINGES2026"; fi
  KTFTO="$TO"; [ "${GITHUB_ACTIONS:-}" = "true" ] && [ -n "$TO" ] && KTFTO="${TO% *} 420"   # 7 bredder × 600 tjek: lokalt 7–16 s pr. bredde, hos GitHub over 180 s på 900–1440 (3677 rød 14/12 »ingen maaling«); samme tjek, kun længere ventetid
  RAAKTF=$($KTFTO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=200000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/sele.html?$KTFU&bred=$1&hoej=$2&kode=$KKTF" 2>&1)
  UDKTF=$(echo "$RAAKTF" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE KTFLISE')
  echo "${UDKTF:-SELE KTFLISE FEJL $1: ingen maaling ($KTFV)}" | sed "s/^/[$KTFV $1] /"
  echo "$UDKTF" | grep -q "SELE KTFLISE OK $1" || HERO_OK=0
done; done

# AKTIVITETSVALGET I 2.3 (Ida 14/12: »ja godkendt aktiviteter!«): tidspunkt → pop-up (Didot, ×, ingen klokkeslætslinje/streg) → kategori → ALLE aktiviteter som grå fliser med skygge (ingen »Vis flere«) → rød ramme + flueben + »Din tekst« → ÉN rød »Tilføj«; dobbelttryk = én post, ét forslag, én besked (kun navn og kategori); »Opret ny« hvid med grå ramme; mål 1:1 som Le Chefs HTML. 390 og 1440.
KAKTV=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1]).read()))" "$ROD/tools/designlaas/probe-aktvalg.js")
for AKTVB in "390 844" "1440 940"; do
  set -- $AKTVB
  RAAAKTV=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=60000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/sele.html?vis=kunde&fil=index-sele.html%3Fselekode%3DHINGES2026&bred=$1&hoej=$2&kode=$KAKTV" 2>&1)
  UDAKTV=$(echo "$RAAAKTV" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE AKTVALG')
  echo "${UDAKTV:-SELE AKTVALG FEJL $1: ingen maaling}"
  echo "$UDAKTV" | grep -q "SELE AKTVALG OK $1" || HERO_OK=0
done
# MODUL 2 · 2.5–2.8 I 2.3'S SPROG (Le Chef for Ida 14/12, kontakten M2X): fast hoved, spørgsmål frit, valg som grå-rammede fliser, det valgte øverst som 2.3's flise. Faldt med kontakten slukket.
KM2X=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1]).read()))" "$ROD/tools/designlaas/probe-m2x.js")
for M2XB in "390 844" "1440 940"; do
  set -- $M2XB
  RAAM2X=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=60000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/sele.html?vis=kunde&fil=index-sele.html%3Fselekode%3DHINGES2026&bred=$1&hoej=$2&kode=$KM2X" 2>&1)
  UDM2X=$(echo "$RAAM2X" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE M2X')
  echo "${UDM2X:-SELE M2X FEJL $1: ingen maaling}"
  echo "$UDM2X" | grep -q "SELE M2X OK $1" || HERO_OK=0
done
# RET BAGEFTER I MODUL 2 (Hans og Mette 14/12 22.20, Le Chef): henvisninger mellem 2.3–2.8 går på id og slås op levende — omdøbt i 2.3/2.6 viser det nye navn med farven i 2.5/2.7/2.8, slettet forsvinder, gamle tekst-svar finder deres post. Faldt på c9bdf7e6 (9 fund).
KM2XR=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1]).read()))" "$ROD/tools/designlaas/probe-m2xret.js")
for M2XRB in "390 844" "1440 940"; do
  set -- $M2XRB
  RAAM2XR=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=60000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/sele.html?vis=kunde&fil=index-sele.html%3Fselekode%3DHINGES2026&bred=$1&hoej=$2&kode=$KM2XR" 2>&1)
  UDM2XR=$(echo "$RAAM2XR" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE M2XRET')
  echo "${UDM2XR:-SELE M2XRET FEJL $1: ingen maaling}"
  echo "$UDM2XR" | grep -q "SELE M2XRET OK $1" || HERO_OK=0
done
# OPGDOBBELT (Le Chef 15/12 for Ida): samme tekst står aldrig to gange på en side i 2.5–2.8 — to sætninger i hver sin blok med mere end 70 % ord til fælles får porten til at falde
KDOB=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1]).read()))" "$ROD/tools/designlaas/probe-opgdobbelt.js")
for M2XRB in "390 844" "1440 940"; do
  set -- $M2XRB
  RAADOB=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=60000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/sele.html?vis=kunde&fil=index-sele.html%3Fselekode%3DHINGES2026&bred=$1&hoej=$2&kode=$KDOB" 2>&1)
  UDDOB=$(echo "$RAADOB" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE OPGDOBBELT')
  echo "${UDDOB:-SELE OPGDOBBELT FEJL $1: ingen maaling}"
  echo "$UDDOB" | grep -q "SELE OPGDOBBELT OK $1" || HERO_OK=0
done
# OPG27TEKST (Ida 15/12 08.1x: »fjerne de konkrete tanker den forsslår så det også kun er tekst«): 2.7 foreslår aldrig tanker — hos kunden og i Studio; Studio viser de nye 2.5–2.8
KO27=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1]).read()))" "$ROD/tools/designlaas/probe-opg27tekst.js")
for M2XRB in "390 844" "1440 940"; do
  set -- $M2XRB
  RAAO27=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=60000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/sele.html?vis=kunde&fil=index-sele.html%3Fselekode%3DHINGES2026&bred=$1&hoej=$2&kode=$KO27" 2>&1)
  UDO27=$(echo "$RAAO27" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE OPG27TEKST')
  echo "${UDO27:-SELE OPG27TEKST FEJL $1: ingen maaling}"
  echo "$UDO27" | grep -q "SELE OPG27TEKST OK $1" || HERO_OK=0
done
# KBUKNAP (Le Chef 15/12 for Ida — regel 14/12: »Sådan ser kunden det« kun, hvis 1:1): Studios forhåndsvisning har præcis kundens knaprække på hver side af hver opgave (»Gem ændringer« og »Marker opgave som færdig« med)
KKBK=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1]).read()))" "$ROD/tools/designlaas/probe-kbuknap.js")
for M2XRB in "390 844" "1440 940"; do
  set -- $M2XRB
  RAAKBK=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=180000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/sele.html?vis=kunde&fil=index-sele.html%3Fselekode%3DHINGES2026&bred=$1&hoej=$2&kode=$KKBK" 2>&1)
  UDKBK=$(echo "$RAAKBK" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE KBUKNAP')
  echo "${UDKBK:-SELE KBUKNAP FEJL $1: ingen maaling}"
  echo "$UDKBK" | grep -q "SELE KBUKNAP OK $1" || HERO_OK=0
done
# MOEDEFEJ (Le Chef 24/12, REN FEJL — låsene 11/12, 22/12 og 20/11): kundens mødeside har afsnitsoverskrifterne i Poppins uden versaler og spatiering, og notefeltet har den grå mikrofon. Faldt på d74952ac (13 fund), består efter
KMFJ=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1]).read()))" "$ROD/tools/designlaas/probe-moedefej.js")
for M2XRB in "390 844" "1440 940"; do
  set -- $M2XRB
  RAAMFJ=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=90000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/sele.html?vis=kunde&fil=index-sele.html%3Fselekode%3DHINGES2026&bred=$1&hoej=$2&kode=$KMFJ" 2>&1)
  UDMFJ=$(echo "$RAAMFJ" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE MOEDEFEJ')
  echo "${UDMFJ:-SELE MOEDEFEJ FEJL $1: ingen maaling}"
  echo "$UDMFJ" | grep -q "SELE MOEDEFEJ OK $1" || HERO_OK=0
done
# STUDIOPH (Le Chef 24/12, REN FEJL — HÅRD: aldrig »skriv« i en pladsholder): Studios »gennemført«-side i hver opgave må ikke have »skriv« i en pladsholder (»Skriv en besked til kunden …« i 9 opgaver). Faldt på 6a73e62d, består efter. STUDIOPH2 (Le Chef 24/12): blokerende på alle Studios opgavesider; »Skriv dit svar her …« står som VENTER til SBMPH
KSPH=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1]).read()))" "$ROD/tools/designlaas/probe-studioph.js")
for M2XRB in "390 844" "1440 940"; do
  set -- $M2XRB
  RAASPH=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=180000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/sele.html?vis=kunde&fil=index-sele.html%3Fselekode%3DHINGES2026&bred=$1&hoej=$2&kode=$KSPH" 2>&1)
  UDSPH=$(echo "$RAASPH" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE STUDIOPH' | grep -av 'VENTER')
  echo "${UDSPH:-SELE STUDIOPH FEJL $1: ingen maaling}"
  echo "$UDSPH" | grep -q "SELE STUDIOPH OK $1" || HERO_OK=0
done
# OPGTITEL (Ida 15/12 via Le Chef: »det må simpelthen ikke være muligt at en opgavetitel ikke er sync i både menu og på selve opgaven« · »sørg for at jeg i energida studio kun kan rette det et sted så det aldrig kan gå galt OG sørg for det altid synkroniserer!!«): hver opgave i alle moduler — menuens titel = opgavens forside, ét felt i Studio, Udgiv står med det samme begge steder
KOTI=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1]).read()))" "$ROD/tools/designlaas/probe-opgtitel.js")
for M2XRB in "390 844" "1440 940"; do
  set -- $M2XRB
  RAAOTI=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=300000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/sele.html?vis=kunde&fil=index-sele.html%3Fselekode%3DHINGES2026&bred=$1&hoej=$2&kode=$KOTI" 2>&1)
  UDOTI=$(echo "$RAAOTI" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE OPGTITEL')
  echo "${UDOTI:-SELE OPGTITEL FEJL $1: ingen maaling}"
  echo "$UDOTI" | grep -q "SELE OPGTITEL OK $1" || HERO_OK=0
done
# M2BLYANT (Ida 15/12 via Le Chef, 2.3 side 4: »hallo - jeg kan netop IKKE rette i teksten. sørg for at jeg kan rette i alt tekst for pokker!!«): Studio side for side i hver Modul 2-opgave — hver synlig tekst i kundens del har en blyant (knapper, »Hvem kan se dit svar«, »Kun dig«, »Opgave«, farvernes navne); Idas udgivne ord står hos testkunden; kun »…« i 2.3
KM2B=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1]).read()))" "$ROD/tools/designlaas/probe-m2blyant.js")
for M2XRB in "390 844" "1440 940"; do
  set -- $M2XRB
  RAAM2B=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=300000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/sele.html?vis=kunde&fil=index-sele.html%3Fselekode%3DHINGES2026&bred=$1&hoej=$2&kode=$KM2B" 2>&1)
  UDM2B=$(echo "$RAAM2B" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE M2BLYANT')
  echo "${UDM2B:-SELE M2BLYANT FEJL $1: ingen maaling}"
  echo "$UDM2B" | grep -q "SELE M2BLYANT OK $1" || HERO_OK=0
done
# M2BRUG (Le Chef for Ida 16/12, nr. 15 fra brugertestene): når Ida har gemt sine tekster i Studio (ret_ind og ret_brug på 2.3, som live), har brugsvejledningen ved skemaet stadig en blyant, der gemmer som ret_brug, og kunden ser hendes ord
KM2BR=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1]).read()))" "$ROD/tools/designlaas/probe-m2brug.js")
for M2XRB in "390 844" "1440 940"; do
  set -- $M2XRB
  RAAM2BR=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=90000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/sele.html?vis=kunde&fil=index-sele.html%3Fselekode%3DHINGES2026&bred=$1&hoej=$2&kode=$KM2BR" 2>&1)
  UDM2BR=$(echo "$RAAM2BR" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE M2BRUG')
  echo "${UDM2BR:-SELE M2BRUG FEJL $1: ingen maaling}"
  echo "$UDM2BR" | grep -q "SELE M2BRUG OK $1" || HERO_OK=0
done
# HVEMSVAR (Ida 15/12 via Le Chef, 2.5: »når det er en reflektionsøvelse skal hvem kan se dit svar ikke være der - for der er ikke noget svar«): hver side i hver opgave i alle moduler, hos kunden og i Studio — »Hvem kan se dit svar« ses, hvis og kun hvis kunden kan skrive eller lave noget, der gemmes, på siden
KHVS=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1]).read()))" "$ROD/tools/designlaas/probe-hvemsvar.js")
for M2XRB in "390 844" "1440 940"; do
  set -- $M2XRB
  KHVTO="$TO"; [ "${GITHUB_ACTIONS:-}" = "true" ] && [ -n "$TO" ] && KHVTO="${TO% *} 420"   # alle opgaver i alle moduler: længere ventetid hos GitHub, samme tjek
  RAAHVS=$($KHVTO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=300000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/sele.html?vis=kunde&fil=index-sele.html%3Fselekode%3DHINGES2026&bred=$1&hoej=$2&kode=$KHVS" 2>&1)
  UDHVS=$(echo "$RAAHVS" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE HVEMSVAR')
  echo "${UDHVS:-SELE HVEMSVAR FEJL $1: ingen maaling}"
  echo "$UDHVS" | grep -q "SELE HVEMSVAR OK $1" || HERO_OK=0
done
# 26VIDERE (Ida 15/12 via Le Chef: »her ved 2.6 skal knappen hedde videre til næste lektion«): sidste røde knap i 2.6 hedder »Videre til næste lektion«, markerer opgaven som færdig og åbner næste lektion; Idas udgivne ord står på knappen; blyant i Studio; 2.7 og 2.8 beholder »Marker opgave som færdig«
K26V=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1]).read()))" "$ROD/tools/designlaas/probe-26videre.js")
for V26RB in "390 844" "1440 940"; do
  set -- $V26RB
  RAA26V=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=300000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/sele.html?vis=kunde&fil=index-sele.html%3Fselekode%3DHINGES2026&bred=$1&hoej=$2&kode=$K26V" 2>&1)
  UD26V=$(echo "$RAA26V" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE 26VIDERE')
  echo "${UD26V:-SELE 26VIDERE FEJL $1: ingen maaling}"
  echo "$UD26V" | grep -q "SELE 26VIDERE OK $1" || HERO_OK=0
done
# SETFAST (Ida 18/12 via Le Chef: »Så hvis kunden har set den en gang er det vigtigt de ser den forsat som set«): en lektion, kunden har set, står som set (flueben, fremdrift, næste lektion åben), også når Ida udgiver den igen med ny video og ny tekst. 390 og 1440.
KSETF=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1]).read()))" "$ROD/tools/designlaas/probe-setfast.js")
for SETFB in "390 844" "1440 940"; do
  set -- $SETFB
  RAASETF=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=300000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/sele.html?vis=kunde&fil=index-sele.html%3Fselekode%3DHINGES2026&bred=$1&hoej=$2&kode=$KSETF" 2>&1)
  UDSETF=$(echo "$RAASETF" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE SETFAST')
  echo "${UDSETF:-SELE SETFAST FEJL $1: ingen maaling}"
  echo "$UDSETF" | grep -q "SELE SETFAST OK $1" || HERO_OK=0
done
# SETAFTAL (Le Chef 18/12 efter Idas »så nulstilles antal personer der har set den???«): Studio viser »Set af N · færdige M« — »Set af« = kunder, der har åbnet lektionen (visdage), »færdige« = lektion_set_. Lektionsrækken og Data-fanen, 390 og 1440.
KSETA=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1]).read()))" "$ROD/tools/designlaas/probe-setaftal.js")
for SETAB in "390 844" "1440 940"; do
  set -- $SETAB
  RAASETA=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=300000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/sele.html?vis=dash&side=overblik&fil=index-sele.html&bred=$1&hoej=$2&kode=$KSETA" 2>&1)
  UDSETA=$(echo "$RAASETA" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE SETAFTAL')
  echo "${UDSETA:-SELE SETAFTAL FEJL $1: ingen maaling}"
  echo "$UDSETA" | grep -q "SELE SETAFTAL OK $1" || HERO_OK=0
done
# SETAFTAL2 (Le Chef 18/12, låsen »SET ÉN GANG = ALTID SET«): Studio gemmer aldrig et ændret tal i titlen på en lektion, kunder har set — Omdøb beholder tallet, sletning omnummererer ikke sete lektioner, Flyt til andet modul stoppes; uset modul lukker stadig hullet. 390 og 1440.
KSETA2=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1]).read()))" "$ROD/tools/designlaas/probe-setaftal2.js")
for SETA2B in "390 844" "1440 940"; do
  set -- $SETA2B
  RAASETA2=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=300000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/sele.html?vis=dash&side=overblik&fil=index-sele.html&bred=$1&hoej=$2&kode=$KSETA2" 2>&1)
  UDSETA2=$(echo "$RAASETA2" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE SETAFTAL2')
  echo "${UDSETA2:-SELE SETAFTAL2 FEJL $1: ingen maaling}"
  echo "$UDSETA2" | grep -q "SELE SETAFTAL2 OK $1" || HERO_OK=0
done
# SBM32TEKST (Ida 18/12 via Le Chef: »kan du skrive på opgaven på samme måde at det lander der?«): gennemført-siden efter opgaven til 3.2 har 1.3's linje om Mit Shinebarometer og knappen »Åbn Mit Shinebarometer«; Idas Studio-tekst vinder; slukket som i dag. 390 og 1440.
KSB32=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1]).read()))" "$ROD/tools/designlaas/probe-sbm32tekst.js")
for SB32B in "390 844" "1440 940"; do
  set -- $SB32B
  RAASB32=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=300000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/sele.html?vis=kunde&fil=index-sele.html%3Fselekode%3DHINGES2026&bred=$1&hoej=$2&kode=$KSB32" 2>&1)
  UDSB32=$(echo "$RAASB32" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE SBM32TEKST')
  echo "${UDSB32:-SELE SBM32TEKST FEJL $1: ingen maaling}"
  echo "$UDSB32" | grep -q "SELE SBM32TEKST OK $1" || HERO_OK=0
done
# MILEKVALG (Ida 18/12 via Le Chef, ordret: »hvorfor kan jeg ikke vælge modul her?«): Backstage › Flyt / Tøm hovedet › »Hvad skal tilføjes til manus?« har »Modul« og »Lektion« under »Kursus« i samme rullemenu-række;
# valgene er Studios egne (navn, nummer, rækkefølge), følger kurset og modulet, og idéen gemmes med lekModul + lek. probe-milekvalg.js paa 390 og 1440.
KMLV=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1]).read()))" "$ROD/tools/designlaas/probe-milekvalg.js")
for MLVB in "390 844" "1440 940"; do
  set -- $MLVB
  RAAMLV=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=60000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/sele.html?vis=dash&side=overblik&fil=index-sele.html&bred=$1&hoej=$2&kode=$KMLV" 2>&1)
  UDMLV=$(echo "$RAAMLV" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE MILEKVALG')
  echo "${UDMLV:-SELE MILEKVALG FEJL $1: ingen maaling}"
  echo "$UDMLV" | grep -q "SELE MILEKVALG OK $1" || HERO_OK=0
done
# MISTUDIOPLUS (Ida 18/12 via Le Chef, ordret: »kan det passe jeg ikke kan oprette ideer til manus på selve produktet i energida studio«): sidens ene plus i Studio (produkt, modul, lektion) giver »Ny lektion« og »Idé til manus«;
# »Idé til manus« åbner MILEKVALG-arket »Hvad skal tilføjes til manus?« med kursus, modul og lektion udfyldt og gemmer samme sted. probe-mistudioplus.js paa 390 og 1440.
KMSP=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1]).read()))" "$ROD/tools/designlaas/probe-mistudioplus.js")
for MSPB in "390 844" "1440 940"; do
  set -- $MSPB
  RAAMSP=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=60000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/sele.html?vis=dash&side=overblik&fil=index-sele.html&bred=$1&hoej=$2&kode=$KMSP" 2>&1)
  UDMSP=$(echo "$RAAMSP" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE MISTUDIOPLUS')
  echo "${UDMSP:-SELE MISTUDIOPLUS FEJL $1: ingen maaling}"
  echo "$UDMSP" | grep -q "SELE MISTUDIOPLUS OK $1" || HERO_OK=0
done
# PLUSTOMT (Ida 20/12, ordret: »hver gang jeg har valgt + på mit dashboard - så har den forvalgt modul 7?? det er pisse træls?«): efter Studio åbner plusset på Hjem, Tøm hovedet og Flyt
# »Hvad skal tilføjes til manus?« med Modul og Lektion TOMME; kun i Studio er de udfyldt (MISTUDIOPLUS). probe-plustomt.js paa 390 og 1440.
KPLT=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1]).read()))" "$ROD/tools/designlaas/probe-plustomt.js")
for PLTB in "390 844" "1440 940"; do
  set -- $PLTB
  RAAPLT=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=60000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/sele.html?vis=dash&side=overblik&fil=index-sele.html&bred=$1&hoej=$2&kode=$KPLT" 2>&1)
  UDPLT=$(echo "$RAAPLT" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE PLUSTOMT')
  echo "${UDPLT:-SELE PLUSTOMT FEJL $1: ingen maaling}"
  echo "$UDPLT" | grep -q "SELE PLUSTOMT OK $1" || HERO_OK=0
done
# HJEMPLUS2 (Ida 20/12, ordret: »hvor er nu - jeg skal bare have skrevet det ned?«): efter Studio gav plusset på Hjem Studios valg; Hjems plus skal give »Aftale«, »Jeg skal bare have skrevet det ned«
# og »Idé til manus« (Idas rækkefølge 17/12), også når Studio tegnes igen bag Hjem; Studios plus er uændret. probe-hjemplus2.js paa 390 og 1440.
KHP2=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1]).read()))" "$ROD/tools/designlaas/probe-hjemplus2.js")
for HP2B in "390 844" "1440 940"; do
  set -- $HP2B
  RAAHP2=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=60000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/sele.html?vis=dash&side=overblik&fil=index-sele.html&bred=$1&hoej=$2&kode=$KHP2" 2>&1)
  UDHP2=$(echo "$RAAHP2" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE HJEMPLUS2')
  echo "${UDHP2:-SELE HJEMPLUS2 FEJL $1: ingen maaling}"
  echo "$UDHP2" | grep -q "SELE HJEMPLUS2 OK $1" || HERO_OK=0
done
# IBTALSTART (REN FEJL, Le Chef 27/12 — Ida: »indbakkenotifikationer pludselig er væk hver anden gang når jeg er på dashboardet«): første dsbDoereTegn kørte, mens filen endnu blev læst; bf3BeskederHent fandtes ikke endnu, fejlen blev slugt, og beskederne blev aldrig hentet, så indbakkens røde tal aldrig kunne regnes ud.
# probe-ibtalstart.js: tallet kan regnes ud inden 10 sek., står med tre ulæste og står stadig efter Hjem → CRM → Hjem. 390, 1100 og 1440 (1440 med ?frisk=).
KIBS=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1], encoding='utf-8').read()))" "$ROD/tools/designlaas/probe-ibtalstart.js")
for IBSB in "390 844 index-sele.html" "1100 940 index-sele.html" "1440 940 index-sele.html%3Ffrisk%3D1"; do
  set -- $IBSB
  RAAIBS=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=60000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/sele.html?vis=dash&side=overblik&fil=$3&bred=$1&hoej=$2&kode=$KIBS" 2>&1)
  UDIBS=$(echo "$RAAIBS" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE IBTALSTART')
  echo "${UDIBS:-SELE IBTALSTART FEJL $1: ingen maaling}"
  echo "$UDIBS" | grep -q "SELE IBTALSTART OK $1$" || HERO_OK=0
done
# MODDATO (Ida 18/12 via Le Chef: »disse datofelter forvirrer mig helt vild!«): Studios »Åbner«-felt i modullisten og sidekolonnen viser reglen i husets ord eller datoen, aldrig en tom dd.mm.åååå; tryk åbner modulkortets datovælger; slukket som i dag. 390 og 1440.
KMDAT=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1]).read()))" "$ROD/tools/designlaas/probe-moddato.js")
for MDATB in "390 844" "1440 940"; do
  set -- $MDATB
  RAAMDAT=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=300000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/sele.html?vis=dash&side=overblik&fil=index-sele.html&bred=$1&hoej=$2&kode=$KMDAT" 2>&1)
  UDMDAT=$(echo "$RAAMDAT" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE MODDATO')
  echo "${UDMDAT:-SELE MODDATO FEJL $1: ingen maaling}"
  echo "$UDMDAT" | grep -q "SELE MODDATO OK $1" || HERO_OK=0
done
# MAILOUTLOOK (Ida 19/12 via Le Chef, ordret: »den største drøm for mig er faktisk at mails bliver funktionelt for mig, så jeg kan sende en mail via mails i systemet og så tracke på dem! Men hvor kunden oplever at det er en almindelig outlook!!«):
# Backstage › Mails › »Mails via Outlook«: skriv (emne, tekst med mikrofon), modtagere fra CRM, »X af N spores«, pr. mail tal og modtagere hver i sin flise; åbnet/klikket kun med samtykke (spor_ok); kun mail-outlook med kontakt-id'er. probe-mailoutlook.js paa 390 og 1440.
KMOL=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1]).read()))" "$ROD/tools/designlaas/probe-mailoutlook.js")
for MOLB in "390 844" "1440 940"; do
  set -- $MOLB
  RAAMOL=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=60000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/sele.html?vis=dash&side=overblik&fil=index-sele.html&bred=$1&hoej=$2&kode=$KMOL" 2>&1)
  UDMOL=$(echo "$RAAMOL" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE MAILOUTLOOK')
  echo "${UDMOL:-SELE MAILOUTLOOK FEJL $1: ingen maaling}"
  echo "$UDMOL" | grep -q "SELE MAILOUTLOOK OK $1" || HERO_OK=0
done
# MAILOUT2 (Ida 21/12: »Der skal systemet så kunne tage deres fornavn … jeg skal kunne se, om de åbner mailen … vigtigst af alt … hvad de klikker på … om de kom ind på hjemmesiden«):
# Mails via Outlook: åbnet/klikket pr. mail i listen, »Klik på links« med »Hjemmesiden«, modtagerens klik, CRM-tags/produkter som chips, »Indsæt fornavn«, flettet eksempel, »Send til N« og »Send en prøve til mig« (art proeve, kun første id).
# Modproevet: faldt paa 3902 (13 fund pr. bredde), bestaar med rettelsen. 21/12 Idas svar »Klik hos alle kunder«: faldt paa v2 (5 fund: klik uden »Må spores«, intet felt paa CRM-kortet), bestaar med rettelsen (20 tjek). probe-mailout2.js paa 390 og 1440.
KMO2=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1]).read()))" "$ROD/tools/designlaas/probe-mailout2.js")
for MO2B in "390 844" "1440 940"; do
  set -- $MO2B
  RAAMO2=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=60000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/sele.html?vis=dash&side=overblik&fil=index-sele.html&bred=$1&hoej=$2&kode=$KMO2" 2>&1)
  UDMO2=$(echo "$RAAMO2" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE MAILOUT2')
  echo "${UDMO2:-SELE MAILOUT2 FEJL $1: ingen maaling}"
  echo "$UDMO2" | grep -q "SELE MAILOUT2 OK $1" || HERO_OK=0
done
# BYCHEFER (Idas valg 22/12 via Le Chef: »Det er Bychefer«): Mails via Outlook › Udvalgte har »Bychefer« som chip (ét tryk vælger alle Bychefer med mail), en ny mail starter med »Hej {fornavn},«,
# »Må få mail« ændres ikke, og kvitteringen siger ærligt »Ingen fik mailen …«, når mail-outlook sprang alle over (før: »Mailen er sendt.«).
# Modproevet: faldt paa 3921 (6 fund pr. bredde), bestaar med rettelsen (8 tjek, ogsaa med BREDSKRIFT). probe-bychefer.js paa 390 og 1440.
KBYC=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1]).read()))" "$ROD/tools/designlaas/probe-bychefer.js")
for BYCB in "390 844" "1440 940"; do
  set -- $BYCB
  RAABYC=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=60000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/sele.html?vis=dash&side=overblik&fil=index-sele.html&bred=$1&hoej=$2&kode=$KBYC" 2>&1)
  UDBYC=$(echo "$RAABYC" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE BYCHEFER')
  echo "${UDBYC:-SELE BYCHEFER FEJL $1: ingen maaling}"
  echo "$UDBYC" | grep -q "SELE BYCHEFER OK $1" || HERO_OK=0
done
# MAILSNY (Ida 21/12: »Jeg har brug for et fuldstændig nyt design på mails … moderne, helt enkelt, overskueligt i hierarki … jeg kan stole på det« · »Alt er forskelligt«):
# ét overblik på Mails (Sendte mails · Automatiske mails · Mere), hver automatisk mail med samme form, ét statusord fra serveren og samme kontakt; mails uden afsender kan ikke tændes. Slukket bag MAILS_NY_TIL.
# Modproevet: faldt paa MAILOUT2-traeet (3 fund pr. bredde: tændt modulmail stod som »Afsendelsen mangler«, kvitteringen lovede »Der sendes ikke noget«), bestaar med rettelsen (25 tjek). probe-mailsny.js paa 390 og 1440.
KMNY=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1]).read()))" "$ROD/tools/designlaas/probe-mailsny.js")
for MNYB in "390 844" "1440 940"; do
  set -- $MNYB
  RAAMNY=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=60000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/sele.html?vis=dash&side=overblik&fil=index-sele.html&bred=$1&hoej=$2&kode=$KMNY" 2>&1)
  UDMNY=$(echo "$RAAMNY" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE MAILSNY')
  echo "${UDMNY:-SELE MAILSNY FEJL $1: ingen maaling}"
  echo "$UDMNY" | grep -q "SELE MAILSNY OK $1" || HERO_OK=0
done
# MAILSTAEND (Ida 21/12 via Le Chef: »Ja, læg det ud« på billedsiden 1797849632-8732): det nye Mails er TÆNDT (MAILS_NY_TIL og MAILS_OUTLOOK_TIL = true i koden).
# Til serverdelen og Idas Entra er klar, siger skærmen ærligt »Afsendelsen via Outlook er ikke klar endnu. Intet er sendt.« og fejler ikke; »Må spores« kun, når contacts.spor_ok findes.
# Modproevet: faldt paa live 3905 (3 fund) og paa det slukkede mailsny-v3 (6 fund), bestaar med taendingen (13 tjek). probe-mailstaend.js paa 390 og 1440.
KMTD=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1]).read()))" "$ROD/tools/designlaas/probe-mailstaend.js")
for MTDB in "390 844" "1440 940"; do
  set -- $MTDB
  RAAMTD=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=60000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/sele.html?vis=dash&side=overblik&fil=index-sele.html&bred=$1&hoej=$2&kode=$KMTD" 2>&1)
  UDMTD=$(echo "$RAAMTD" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE MAILSTAEND')
  echo "${UDMTD:-SELE MAILSTAEND FEJL $1: ingen maaling}"
  echo "$UDMTD" | grep -q "SELE MAILSTAEND OK $1" || HERO_OK=0
done
# MAILSRAMME (REN FEJL fra Ida 26/12 ca. 15.10: »og jeg mangler igen igen igen grå rammer om det hele??« — Backstage › Mails › Ny mail; låsen 23/12: 1 px #DEDEDE + skygge om HVER flise):
# fliserne havde hvid kant, chipsene, emne- og tekstfeltet og prøveknappen en gennemsigtig. probe-mailsramme.js åbner det nye og det gamle Ny mail-ark, vælger »Kun mig« og tjekker rammen
# i det første billede, fliserne står i, og ramme + skygge 1,5 sek. senere. Modprøvet: faldt på live 4010 (10 fund på 1440), består med rettelsen (15 tjek, 390 og 1440, 3 af 3).
KMRA=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1]).read()))" "$ROD/tools/designlaas/probe-mailsramme.js")
for MRAB in "390 844" "1440 940"; do
  set -- $MRAB
  RAAMRA=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=60000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/sele.html?vis=dash&side=overblik&fil=index-sele.html&bred=$1&hoej=$2&kode=$KMRA" 2>&1)
  UDMRA=$(echo "$RAAMRA" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE MAILSRAMME')
  echo "${UDMRA:-SELE MAILSRAMME FEJL $1: ingen maaling}"
  echo "$UDMRA" | grep -q "SELE MAILSRAMME OK $1" || HERO_OK=0
done
# MAILSIDESTATUS (REN FEJL 23/12, Idas »hvorfor kan jeg ikke … arbejde ordentlig i mails?« via Le Chef): mailens egen side siger det samme som listen under Automatiske mails.
# »Klar til post« og de andre uden afsender: »Kan ikke sende endnu« med låst kontakt, også med emne og tekst; en tændt mail med afsender siger, hvornår den sendes.
# Modproevet: faldt paa live 3949 (6 fund pr. bredde), bestaar med rettelsen (12 tjek, ogsaa med GitHubs bredere skrift). probe-mailsidestatus.js paa 390 og 1440.
KMSS=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1]).read()))" "$ROD/tools/designlaas/probe-mailsidestatus.js")
for MSSB in "390 844" "1440 940"; do
  set -- $MSSB
  RAAMSS=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=60000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/sele.html?vis=dash&side=overblik&fil=index-sele.html&bred=$1&hoej=$2&kode=$KMSS" 2>&1)
  UDMSS=$(echo "$RAAMSS" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE MAILSIDESTATUS')
  echo "${UDMSS:-SELE MAILSIDESTATUS FEJL $1: ingen maaling}"
  echo "$UDMSS" | grep -q "SELE MAILSIDESTATUS OK $1" || HERO_OK=0
done
# MAILSORD (REN FEJL 23/12, Hurtigsporets 1:1 på MAILSIDESTATUS via Le Chef): mailens side har ingen versaler med spatiering (låsen 11/12), »Hvornår« står én gang
# (feltet for dage hedder »Dag«), og statusordet er listens: Kører · Slukket (MAILSNY 21/12), aldrig »Tændt/Slået fra«.
# Modproevet: faldt paa 3959 (11 fund pr. bredde), bestaar med rettelsen. probe-mailsord.js paa 390 og 1440.
KMORD=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1]).read()))" "$ROD/tools/designlaas/probe-mailsord.js")
for MORDB in "390 844" "1440 940"; do
  set -- $MORDB
  RAAMORD=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=60000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/sele.html?vis=dash&side=overblik&fil=index-sele.html&bred=$1&hoej=$2&kode=$KMORD" 2>&1)
  UDMORD=$(echo "$RAAMORD" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE MAILSORD')
  echo "${UDMORD:-SELE MAILSORD FEJL $1: ingen maaling}"
  echo "$UDMORD" | grep -q "SELE MAILSORD OK $1" || HERO_OK=0
done
# MAILSLISTE (REN FEJL 23/12, Le Chef: Mails-listen brød låsene): overskrifterne står uden for fliserne (LÅST 22/12 23.10), hver mail og hvert punkt er sin egen hvide flise
# med 1 px #DEDEDE og dyb skygge, 8 px imellem, ingen streger (LÅST 13/12), fliserne er lige brede og plusset er husets røde runde plus på linje med første overskrift
# (lås 21/11, ÉT PLUS 18/11), og på telefonen står kontakt + pil på titlens linje med statusordet under titlen (LÅST 13/12).
# Modproevet: faldt paa 3959+MAILSORD (8 fund paa 390, 10 paa 1440), bestaar med rettelsen. probe-mailsliste.js paa 390 og 1440.
KMLST=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1]).read()))" "$ROD/tools/designlaas/probe-mailsliste.js")
for MLSTB in "390 844" "1440 940"; do
  set -- $MLSTB
  RAAMLST=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=60000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/sele.html?vis=dash&side=overblik&fil=index-sele.html&bred=$1&hoej=$2&kode=$KMLST" 2>&1)
  UDMLST=$(echo "$RAAMLST" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE MAILSLISTE')
  echo "${UDMLST:-SELE MAILSLISTE FEJL $1: ingen maaling}"
  echo "$UDMLST" | grep -q "SELE MAILSLISTE OK $1" || HERO_OK=0
done
# MAILSPLUS (REN FEJL 23/12, kontrollen af 3970): paa telefonen skriver bundmenuens roede plus »Ny mail« paa Mails (foer aabnede det Toem hovedet, fordi »Ny mail« ikke stod
# i listen over sidens plusser), og velkomstmailens side siger aldrig »Tændt«. Modproevet: faldt paa 3970 (2 fund paa 390, 1 paa 1440), bestaar med rettelsen. probe-mailsplus.js paa 390 og 1440.
KMPL=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1]).read()))" "$ROD/tools/designlaas/probe-mailsplus.js")
for MPLB in "390 844" "1440 940"; do
  set -- $MPLB
  RAAMPL=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=60000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/sele.html?vis=dash&side=overblik&fil=index-sele.html&bred=$1&hoej=$2&kode=$KMPL" 2>&1)
  UDMPL=$(echo "$RAAMPL" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE MAILSPLUS')
  echo "${UDMPL:-SELE MAILSPLUS FEJL $1: ingen maaling}"
  echo "$UDMPL" | grep -q "SELE MAILSPLUS OK $1" || HERO_OK=0
done
# MAILSPLUSSIDE (23/12, Hurtigsporets 1:1 af 3973): bundmenuens plus paa telefonen foelger computerens plus — »Ny mail« kun paa Mails-overblikket; paa en enkelt mails side
# og i »Ret mailen« (intet plus paa computeren) aabner det Toem hovedet. Foer stod det skjulte plus med »Ny mail«/»Tilføj« og blev trykket (bsBundPlus) — dødt eller forkert.
# Skaerpet efter 1:1 af 3975: maaler nu ALLE 22 Backstage-sider direkte og efter Mails (skjult plus = Toem hovedet, eget plus virker, ens efter Mails).
# Modproevet: faldt paa 3973 (35 fund paa 21 sider), bestaar paa 3975 (111 tjek). probe-mailsplusside.js paa 390 og 1440.
KMPS=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1]).read()))" "$ROD/tools/designlaas/probe-mailsplusside.js")
for MPSB in "390 844" "1440 940"; do
  set -- $MPSB
  RAAMPS=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=240000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/sele.html?vis=dash&side=overblik&fil=index-sele.html&bred=$1&hoej=$2&kode=$KMPS" 2>&1)
  UDMPS=$(echo "$RAAMPS" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE MAILSPLUSSIDE')
  SIDEMPS=$(echo "$UDMPS" | grep -a 'SELE MAILSPLUSSIDE SIDE' | tail -1); UDMPS=$(echo "$UDMPS" | grep -av 'SELE MAILSPLUSSIDE SIDE')
  echo "$UDMPS" | grep -qa "SELE MAILSPLUSSIDE \(OK\|FEJLET\)" || UDMPS="$UDMPS${UDMPS:+
}SELE MAILSPLUSSIDE FEJL $1: proeven blev ikke faerdig (sidst naaet: ${SIDEMPS#*: })"
  echo "${UDMPS:-SELE MAILSPLUSSIDE FEJL $1: ingen maaling}"
  echo "$UDMPS" | grep -q "SELE MAILSPLUSSIDE OK $1" || HERO_OK=0
done
# MAILSSLET (SLUKKET bag MAILSSLET_TIL, Le Chef 23/12 på Idas »hvorfor kan jeg ikke slette og arbejde ordentlig i mails?«): en automatisk mail kan slettes (skjult + slukket i mail_tekster),
# gendannes under Mere › Slettede, swipe på telefonen og grå Slet på computeren; statusord Kører · Slukket · Ikke bygget endnu; ingen grå hjælpelinjer; etiketterne uden versaler.
# Modproevet: faldt paa traeet uden MAILSSLET (1 fund pr. bredde), bestaar med (35/36 tjek, ogsaa med GitHubs bredere skrift). Rolletest ROLLETEST-MAILSSLET-2312 groen. probe-mailsslet.js paa 390 og 1440.
# KVITBEVIS 25/12 (4001 roed hos GitHub): »Slettet.« og »Gendannet.« kun, naar mail_tekster er laest tilbage (vaneGemBevist + kvitBevist). Modproevet: en base, der svarer ja uden at gemme, gav »Slettet.« og »Gendannet.« (2 fund pr. bredde), bestaar rettet (44/45 tjek).
KMSL=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1]).read()))" "$ROD/tools/designlaas/probe-mailsslet.js")
for MSLB in "390 844" "1440 940"; do
  set -- $MSLB
  RAAMSL=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=60000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/sele.html?vis=dash&side=overblik&fil=index-sele.html&bred=$1&hoej=$2&kode=$KMSL" 2>&1)
  UDMSL=$(echo "$RAAMSL" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE MAILSSLET')
  echo "${UDMSL:-SELE MAILSSLET FEJL $1: ingen maaling}"
  echo "$UDMSL" | grep -q "SELE MAILSSLET OK $1" || HERO_OK=0
done
# MAILVAERN mail_tekster skrives aldrig over (REN FEJL 30/12, Chef: en netfejl ved hentning eller to åbne faner slettede Idas egne tekster og kladder ved næste Gem): probe-mailvaern.js
# Opdigtet række i hukommelsen: netfejl ved hentning og så Gem, to faner der retter hver sin mail, slet i den ene og gem i den anden. Faldt på 4064 (6 fund), består rettet (11 tjek).
KMVN=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1], encoding='utf-8').read()))" "$ROD/tools/designlaas/probe-mailvaern.js")
for MVNB in "390 844" "1200 900" "1440 940"; do
  set -- $MVNB
  RAAMVN=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=40000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/sele.html?vis=dash&side=overblik&fil=index-sele.html&bred=$1&hoej=$2&kode=$KMVN" 2>&1)
  UDMVN=$(echo "$RAAMVN" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE MAILVAERN' | grep -av 'INFO')
  echo "${UDMVN:-SELE MAILVAERN FEJL $1: ingen maaling}" | cut -c1-900
  echo "$UDMVN" | grep -q "SELE MAILVAERN OK [0-9]* $1:" || HERO_OK=0
done
# AUTOMAIL1 (Idas »Ja, læg dem op slukket« 21/12 via Le Chef): forloeb-mail + uret er lagt op slukket. Appen kender den som afsender for flowets mails
# (»7 dage uden første lektion« m.fl.), gemmer tidspunktet for tændingen (mail_tekster.<id>.taendt, ellers sender forloeb-mail aldrig) og tæller »kører« med samme regel
# på overblikket og under Automatiske mails. »48 timer uden adgangskode« er stadig låst (profil-mail kræver den nye login-indgang).
# Modproevet: faldt paa live 3912 (8 fund pr. bredde), bestaar med rettelsen (11 tjek). probe-automail1.js paa 390 og 1440.
KAM1=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1]).read()))" "$ROD/tools/designlaas/probe-automail1.js")
for AM1B in "390 844" "1440 940"; do
  set -- $AM1B
  RAAAM1=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=60000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/sele.html?vis=dash&side=overblik&fil=index-sele.html&bred=$1&hoej=$2&kode=$KAM1" 2>&1)
  UDAM1=$(echo "$RAAAM1" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE AUTOMAIL1')
  echo "${UDAM1:-SELE AUTOMAIL1 FEJL $1: ingen maaling}"
  echo "$UDAM1" | grep -q "SELE AUTOMAIL1 OK $1" || HERO_OK=0
done
# AUTOMAIL2 (Idas tekster godkendt 8/12 »Ja, godkendt«; forloeb-mail lagt op slukket 21/12): emailflowets kladder (seks; fem efter FASTUD 26/12) står i Automatiske mails, slukket og klar til at tænde.
# »48 timer uden adgangskode« er uændret og låst (profil-mail), og der er INGEN ny velkomst (den venter på mail-send; ellers to velkomster). {lektion} og »Tekst under knappen« i forhåndsvisningen.
# Modproevet: faldt paa AUTOMAIL1-traeet (12 fund pr. bredde), bestaar med kladderne (16 tjek). probe-automail2.js paa 390 og 1440.
KAM2=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1]).read()))" "$ROD/tools/designlaas/probe-automail2.js")
for AM2B in "390 844" "1440 940"; do
  set -- $AM2B
  RAAAM2=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=60000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/sele.html?vis=dash&side=overblik&fil=index-sele.html&bred=$1&hoej=$2&kode=$KAM2" 2>&1)
  UDAM2=$(echo "$RAAAM2" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE AUTOMAIL2')
  echo "${UDAM2:-SELE AUTOMAIL2 FEJL $1: ingen maaling}"
  echo "$UDAM2" | grep -q "SELE AUTOMAIL2 OK $1" || HERO_OK=0
done
# VELKOMSTKODE (Idas klik 26/12 »Ja, fjern det« om »vi skal have fjernet dette med kollegakoden også»): velkomstmailens standard = Idas live tekst uden kollegakoden.
# Modproevet: faldt paa 4011 (4 fund pr. bredde), bestaar med rettelsen (4 tjek). probe-velkomstkode.js paa 390 og 1440.
KVKK=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1]).read()))" "$ROD/tools/designlaas/probe-velkomstkode.js")
for VKKB in "390 844" "1440 940"; do
  set -- $VKKB
  RAAVKK=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=60000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/sele.html?vis=dash&side=overblik&fil=index-sele.html&bred=$1&hoej=$2&kode=$KVKK" 2>&1)
  UDVKK=$(echo "$RAAVKK" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE VELKOMSTKODE')
  echo "${UDVKK:-SELE VELKOMSTKODE FEJL $1: ingen maaling}"
  echo "$UDVKK" | grep -q "SELE VELKOMSTKODE OK $1" || HERO_OK=0
done
# FASTUD (Ida 26/12 om »Sidder du fast et sted?«, ordret: »denne mail hader jeg alt ved - fjern den«): mailen er fjernet helt — ingen række i Mails, ingen dage, ingen afsender,
# og forloeb-mail kan aldrig vælge den. Målt før: aldrig tændt (ingen »fast«-nøgle i mail_tekster), 0 rækker i mail_log.
# Modproevet: faldt paa 4010 (5 fund pr. bredde), bestaar med rettelsen (11 tjek, ogsaa med BREDSKRIFT; 27/12 oven paa 4019 med fire forloebsmails). probe-fastud.js paa 390 og 1440.
KFUD=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1]).read()))" "$ROD/tools/designlaas/probe-fastud.js")
for FUDB in "390 844" "1440 940"; do
  set -- $FUDB
  RAAFUD=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=60000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/sele.html?vis=dash&side=overblik&fil=index-sele.html&bred=$1&hoej=$2&kode=$KFUD" 2>&1)
  UDFUD=$(echo "$RAAFUD" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE FASTUD')
  echo "${UDFUD:-SELE FASTUD FEJL $1: ingen maaling}"
  echo "$UDFUD" | grep -q "SELE FASTUD OK $1" || HERO_OK=0
done
# FAERDIGUD (Ida 26/12 kl. 19.06, ordret: »slet mail 5 af 5«): »Hvad tager du med dig?« er fjernet helt — ingen række i Mails, ingen dage, ingen afsender,
# og forloeb-mail kan aldrig vælge den; et gennemført forløb giver ingen mail. Målt før: aldrig tændt (ingen »faerdig«-nøgle i mail_tekster), 0 rækker i mail_log.
# Modproevet: faldt paa FASTUD-traeet (5 fund pr. bredde), bestaar med rettelsen (11 tjek, ogsaa med BREDSKRIFT). probe-faerdigud.js paa 390 og 1440.
KFDU=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1]).read()))" "$ROD/tools/designlaas/probe-faerdigud.js")
for FDUB in "390 844" "1440 940"; do
  set -- $FDUB
  RAAFDU=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=60000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/sele.html?vis=dash&side=overblik&fil=index-sele.html&bred=$1&hoej=$2&kode=$KFDU" 2>&1)
  UDFDU=$(echo "$RAAFDU" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE FAERDIGUD')
  echo "${UDFDU:-SELE FAERDIGUD FEJL $1: ingen maaling}"
  echo "$UDFDU" | grep -q "SELE FAERDIGUD OK $1" || HERO_OK=0
done
# SDMAIL (Idas valg 26/12: »3« om »Bud 2 i tre variationer« — Overskriften over kassen; kassen #EAF2F7 efter hendes »#EAF2F7 Kan du tilpasse den lyseblå farve i mailen med denne?«):
# mailskabelonen supabase/functions/profil-mail/sd.js, SLUKKET bag SD_SKABELON. Idas valgte fil 1:1, »YOU GOT THIS« helt i rød og udelt, ingen fotos, foden på én linje, escaping og https-links, intet over kanten.
# Skriften og »48 timer uden første lektion« (7d) LÅST af Ida 26/12 ca. 17.30: hilsen 22 px/400, brødtekst Poppins 300 16 px/1,8; 7d ordret i Backstage og forloeb-mail.
# Modproevet: faldt paa 4010 (»ikke bygget«) og paa skabelonen foer laasen (3 fund), bestaar med rettelsen (29 tjek, ogsaa med BREDSKRIFT; mail 4 fortsaet LÅST 26/12 ca. 22.00 og emoji aldrig alene; mail 3 til11 LÅST 26/12 ca. 21.15; mail 2 modul0 LÅST 26/12 ca. 20.10 med underoverskrift og reels kun uden 0.4; knappens tekst Poppins 400 efter Idas »aldrig den fede skrift på knappen« 26/12). probe-sdmail.js paa 390 og 1440.
KSDM=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1]).read()))" "$ROD/tools/designlaas/probe-sdmail.js")
for SDMB in "390 844" "1440 940"; do
  set -- $SDMB
  RAASDM=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=60000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/sele.html?vis=dash&side=overblik&fil=index-sele.html&bred=$1&hoej=$2&kode=$KSDM" 2>&1)
  UDSDM=$(echo "$RAASDM" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE SDMAIL')
  echo "${UDSDM:-SELE SDMAIL FEJL $1: ingen maaling}"
  echo "$UDSDM" | grep -q "SELE SDMAIL OK $1" || HERO_OK=0
done
# OPGAVEN KVITTERER, NAAR DEN GAAR VIDERE (fejltraaden 16/12, brugertestene af Modul 2: Birgit og Hans/Mette fik ingen besked efter »Marker opgave som færdig«, appen sprang direkte til næste lektion).
# probe-m2kvit.js afslutter 2.3, 2.6, 2.7 og 2.8 og kræver husets kvittering »Opgaven er gennemført.« og den næste lektion, 390 og 1440. Modproevet: faldt paa 3752 (a406e2b6, 4 fund pr. bredde), bestaar med kvitVidere.
KM2KV=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1]).read()))" "$ROD/tools/designlaas/probe-m2kvit.js")
for M2KVB in "390 844" "1440 940"; do
  set -- $M2KVB
  RAAM2KV=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=300000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/sele.html?vis=kunde&fil=index-sele.html%3Fselekode%3DHINGES2026&bred=$1&hoej=$2&kode=$KM2KV" 2>&1)
  UDM2KV=$(echo "$RAAM2KV" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE M2KVIT')
  echo "${UDM2KV:-SELE M2KVIT FEJL $1: ingen maaling}"
  echo "$UDM2KV" | grep -q "SELE M2KVIT OK $1" || HERO_OK=0
done
# EJERENS OEVELSE KUN I DE FIRE BYGGESTEN (fejltraaden 16/12 for Le Chef, fra Mine redskaber-traaden: erEjerOevelse regnede 5-x som ejerens oevelse, men 5-x er nu Modul 4 · Fyld din konto —
# kundens private energi-opgaver fik »Ejerens øvelse: ét fælles svar for forretningen.«). probe-ejeroev.js: 1-x til 5-x er aldrig ejerens oevelse, 6-x er det stadig. Modproevet: faldt paa 3755 (9 fund pr. bredde), bestaar efter.
KEJO=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1], encoding='utf-8').read()))" "$ROD/tools/designlaas/probe-ejeroev.js")
for EJOB in "390 844" "1440 940"; do
  set -- $EJOB
  RAAEJO=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=60000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/sele.html?vis=kunde&fil=index-sele.html%3Fselekode%3DHINGES2026&bred=$1&hoej=$2&kode=$KEJO" 2>&1)
  UDEJO=$(echo "$RAAEJO" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE EJEROEV')
  echo "${UDEJO:-SELE EJEROEV FEJL $1: ingen maaling}"
  echo "$UDEJO" | grep -q "SELE EJEROEV OK $1" || HERO_OK=0
done
# TELEFONKANT (UX-politiet 17/12, lås 15/12 »Intet over skærmkanten«): Bibliotekets døre og Studio-lektionens hoved står inden for skærmen med et langt ord/navn, og Teknik › Byggelisten viser aldrig »undefined«, 390 og 1440. Faldt på 3780 (390: døre 285 px over, Studio-hovedet 622 px ude af lektionen, 214 punkter med »undefined«).
KTKANT=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1]).read()))" "$ROD/tools/designlaas/probe-telefonkant.js")
for TKB in "390 844" "1440 940"; do
  set -- $TKB
  RAATK=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=200000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/sele.html?vis=dash&side=overblik&fil=index-sele.html&bred=$1&hoej=$2&kode=$KTKANT" 2>&1)
  UDTK=$(echo "$RAATK" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE TELEFONKANT')
  echo "${UDTK:-SELE TELEFONKANT FEJL $1: ingen maaling}"
  echo "$UDTK" | grep -q "SELE TELEFONKANT OK $1" || HERO_OK=0
done
# STUDIOTOSP (Ida 15/12 via Le Chef: Studio i to spalter igen, slukket bag STUDIO_TOSP): slukket = som i dag; tændt = lektionerne til venstre og den valgte med fanerne til højre, intet andet modul over/under; telefonen: listen først, et tryk åbner med Tilbage, fanerne hele
KSTOSP=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1]).read()))" "$ROD/tools/designlaas/probe-studiotosp.js")
for M2XRB in "390 844" "1440 940"; do
  set -- $M2XRB
  RAATOSP=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=200000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/sele.html?vis=dash&side=overblik&fil=index-sele.html&bred=$1&hoej=$2&kode=$KSTOSP" 2>&1)
  UDTOSP=$(echo "$RAATOSP" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE STUDIOTOSP')
  echo "${UDTOSP:-SELE STUDIOTOSP FEJL $1: ingen maaling}"
  echo "$UDTOSP" | grep -q "SELE STUDIOTOSP OK $1" || HERO_OK=0
done
# STUDIOUDGIV (Ida 18/12 kl. 08.45 via Le Chef: »Gemt i kladden«, men rød bjælke »Tjek internetforbindelsen … lektioner.update — 0 rækker skrevet«; Idas ordre: »det skal da synkronisere?«): probe-studieudgiv.js paa 390 og 1440 — Udgiv paa en Studio-lektion uden række hos kunderne (4-1 Shinemanageren) opretter rækken i modulets tekst og plads og udgiver; afvist oprettelse giver den sande besked, aldrig internettet; en lektion med række udgives som før; en kunde, der har set en lektion længere fremme, låses aldrig af den nye. Kvitteringer (Ida 09.06 på 3.3: »Udgivet« og den røde bjælke på samme tid): »Udgivet« kun, når rækken er læst tilbage med det nye; bjælken går, når Udgiv lykkes eller Studio skifter lektion. Modproevet: faldt paa live 3836, bestaar.
KSUDG=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1]).read()))" "$ROD/tools/designlaas/probe-studieudgiv.js")
for SUDGRB in "390 844" "1440 940"; do
  set -- $SUDGRB
  RAASUDG=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=90000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/sele.html?vis=dash&side=overblik&fil=index-sele.html&bred=$1&hoej=$2&kode=$KSUDG" 2>&1)
  UDSUDG=$(echo "$RAASUDG" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE STUDIOUDGIV')
  echo "${UDSUDG:-SELE STUDIOUDGIV FEJL $1: ingen maaling}"
  echo "$UDSUDG" | grep -q "SELE STUDIOUDGIV OK $1" || HERO_OK=0
done
# VIDEOBEVAR (Ida 18/12 via Le Chef: »Udgiv må aldrig tømme en video, der allerede ligger hos kunderne«): probe-videobevar.js paa 390 og 1440 — Studio uden video beholder kundens video (læst tilbage, kvitteringen siger det), Studios nye video kommer ud, ingen video opfindes. Modproevet: faldt paa 3838-graenen, bestaar.
KVBV=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1]).read()))" "$ROD/tools/designlaas/probe-videobevar.js")
for VBVRB in "390 844" "1440 940"; do
  set -- $VBVRB
  RAAVBV=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=90000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/sele.html?vis=dash&side=overblik&fil=index-sele.html&bred=$1&hoej=$2&kode=$KVBV" 2>&1)
  UDVBV=$(echo "$RAAVBV" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE VIDEOBEVAR')
  echo "${UDVBV:-SELE VIDEOBEVAR FEJL $1: ingen maaling}"
  echo "$UDVBV" | grep -q "SELE VIDEOBEVAR OK $1" || HERO_OK=0
done
# LEKLISTE (Ida 18/12: »vil du sørge for at alle dem der burde kunne se modul 3 nu også kan se den?!«): probe-lekliste.js paa 390 og 1440 — en ny lektion i et modul, kunden har adgang til via sin lektionsliste, følger med; fravalgte lektioner og moduler uden adgang gør ikke; lister husker, hvilke lektioner der fandtes. Modproevet: faldt paa 3839-graenen, bestaar.
KLKL=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1]).read()))" "$ROD/tools/designlaas/probe-lekliste.js")
for LKLRB in "390 844" "1440 940"; do
  set -- $LKLRB
  RAALKL=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=90000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/sele.html?vis=dash&side=overblik&fil=index-sele.html&bred=$1&hoej=$2&kode=$KLKL" 2>&1)
  UDLKL=$(echo "$RAALKL" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE LEKLISTE')
  echo "${UDLKL:-SELE LEKLISTE FEJL $1: ingen maaling}"
  echo "$UDLKL" | grep -q "SELE LEKLISTE OK $1" || HERO_OK=0
done
# LEKREST (Ida 18/12: »jamen der skal ikke være nogen 3.5??« — basens 4-5 er en gammel rest uden video og uden Studio-lektion): probe-lekrest.js paa 390 og 1440 — resten står ikke i kundernes lektionsliste, Forløbet, Modul 3's tal, Produkter eller Studios produktliste; moduler uden video er stadig »på vej«. Modproevet: faldt paa live, bestaar.
KLRE=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1]).read()))" "$ROD/tools/designlaas/probe-lekrest.js")
for LRERB in "390 844" "1440 940"; do
  set -- $LRERB
  RAALRE=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=90000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/sele.html?vis=dash&side=overblik&fil=index-sele.html&bred=$1&hoej=$2&kode=$KLRE" 2>&1)
  UDLRE=$(echo "$RAALRE" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE LEKREST')
  echo "${UDLRE:-SELE LEKREST FEJL $1: ingen maaling}"
  echo "$UDLRE" | grep -q "SELE LEKREST OK $1" || HERO_OK=0
done
# UDGIVOPG (Le Chef 18/12: »Kunderne ser nu« skal være sand for ALT, Ida har rettet, også opgaven): probe-udgivopg.js paa 390 og 1440 — opgavens spørgsmål, popuppen og spørgeskemaet læses tilbage efter Udgiv (også når basen bytter om på nøglerne), kvitteringen siger præcist hvad der er ude, og et svar uden det nye indhold giver aldrig »Udgivet«. Modproevet: faldt paa 3837-graenen, bestaar.
KUOPG=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1]).read()))" "$ROD/tools/designlaas/probe-udgivopg.js")
for UOPGRB in "390 844" "1440 940"; do
  set -- $UOPGRB
  RAAUOPG=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=90000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/sele.html?vis=dash&side=overblik&fil=index-sele.html&bred=$1&hoej=$2&kode=$KUOPG" 2>&1)
  UDUOPG=$(echo "$RAAUOPG" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE UDGIVOPG')
  echo "${UDUOPG:-SELE UDGIVOPG FEJL $1: ingen maaling}"
  echo "$UDUOPG" | grep -q "SELE UDGIVOPG OK $1" || HERO_OK=0
done
# KVITBEVIS (Ida 18/12: »super kritisk at jeg får kvitteringer jeg ikke kan stole på«): probe-kvitbevis.js paa 390 og 1440 — skanner appens kode: hver kvittering (Gemt/Udgivet/Sendt/Slettet/Flyttet til/Oprettet) går gennem kvitBevist/skrivBevist (bekræftet + læst tilbage) eller står på KENDT/VENTER fra gennemgangen 18/12; en ny uden bevis falder. Adfærd: Studio siger aldrig »Gemt«, når basen ikke har indholdet. Modproevet: faldt paa live 3836, bestaar.
KKVB=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1]).read()))" "$ROD/tools/designlaas/probe-kvitbevis.js")
for KVBRB in "390 844" "1440 940"; do
  set -- $KVBRB
  RAAKVB=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=90000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/sele.html?vis=dash&side=overblik&fil=index-sele.html&bred=$1&hoej=$2&kode=$KKVB" 2>&1)
  UDKVB=$(echo "$RAAKVB" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE KVITBEVIS')
  echo "${UDKVB:-SELE KVITBEVIS FEJL $1: ingen maaling}"
  echo "$UDKVB" | grep -q "SELE KVITBEVIS OK $1" || HERO_OK=0
done
# DROPNED (Ida 18/12: »jeg kan ikke se alle valg her - ej heller scrolle?«): probe-dropned.js paa 390, 1440x940 og 1440x700 — husets rullemenu i popups åbner nedad, står inden for skærmen og ruller, første og sidste valg kan nås; »Quotekalenderen · Quotekalenderen« står ikke som valg. Modproevet: faldt paa live, bestaar.
KDRN=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1]).read()))" "$ROD/tools/designlaas/probe-dropned.js")
for DRNRB in "390 844" "1440 940" "1440 700"; do
  set -- $DRNRB
  RAADRN=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),$(($2+60)) --virtual-time-budget=90000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/sele.html?vis=dash&side=overblik&fil=index-sele.html&bred=$1&hoej=$2&kode=$KDRN" 2>&1)
  UDDRN=$(echo "$RAADRN" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE DROPNED')
  echo "${UDDRN:-SELE DROPNED FEJL $1: ingen maaling}"
  echo "$UDDRN" | grep -q "SELE DROPNED OK $1" || HERO_OK=0
done
# GAMMELKUNDE (Ida 18/12: »der må ikke både være gamle kunder og gammel kunde!«): probe-gammelkunde.js paa 390 og 1440 — kilden »Gamle kunder« vises som »Gammel kunde« (Type-filter, Nyt lead, mailgruppe, kortet), et eget tag med samme navn står én gang, valget rammer både kilde og tag; basens kilde er uændret. Modproevet: faldt paa live, bestaar.
KGMK=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1]).read()))" "$ROD/tools/designlaas/probe-gammelkunde.js")
for GMKRB in "390 844" "1440 940"; do
  set -- $GMKRB
  RAAGMK=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),$(($2+60)) --virtual-time-budget=90000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/sele.html?vis=dash&side=overblik&fil=index-sele.html&bred=$1&hoej=$2&kode=$KGMK" 2>&1)
  UDGMK=$(echo "$RAAGMK" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE GAMMELKUNDE')
  echo "${UDGMK:-SELE GAMMELKUNDE FEJL $1: ingen maaling}"
  echo "$UDGMK" | grep -q "SELE GAMMELKUNDE OK $1" || HERO_OK=0
done
# UDENVIDEO (Ida 18/12 kl. 10.40: »udgiv knasppen virker ikke?« — »Udgivet« om en lektion uden video, som kunderne ikke ser): probe-udenvideo.js paa 390 og 1440 — Udgiv uden video siger »Gemt hos kunderne, men de ser lektionen først, når den har en video.« i Studio, i bjælken og i »Udgiv alle«. Modproevet: faldt paa KVIT1-graenen, bestaar.
KUVI=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1]).read()))" "$ROD/tools/designlaas/probe-udenvideo.js")
for UVIRB in "390 844" "1440 940"; do
  set -- $UVIRB
  RAAUVI=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=90000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/sele.html?vis=dash&side=overblik&fil=index-sele.html&bred=$1&hoej=$2&kode=$KUVI" 2>&1)
  UDUVI=$(echo "$RAAUVI" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE UDENVIDEO')
  echo "${UDUVI:-SELE UDENVIDEO FEJL $1: ingen maaling}"
  echo "$UDUVI" | grep -q "SELE UDENVIDEO OK $1" || HERO_OK=0
done
# SKEMAFORLOEB (morgentjekkets løfte 54, 18/12: en forløbskunde på telefonen blev sendt til lektionssiden, og spørgeskemaet kom aldrig): probe-skemaforloeb.js paa 390 og 1440 — forløbskunden og kursuskunden får skemaet frem. Modproevet: faldt paa live, bestaar.
KSKF=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1]).read()))" "$ROD/tools/designlaas/probe-skemaforloeb.js")
for SKFRB in "390 844" "1440 940"; do
  set -- $SKFRB
  RAASKF=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=90000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/sele.html?vis=kunde&fil=index-sele.html%3Fselekode%3DHINGES2026&bred=$1&hoej=$2&kode=$KSKF" 2>&1)
  UDSKF=$(echo "$RAASKF" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE SKEMAFORLOEB')
  echo "${UDSKF:-SELE SKEMAFORLOEB FEJL $1: ingen maaling}"
  echo "$UDSKF" | grep -q "SELE SKEMAFORLOEB OK $1" || HERO_OK=0
done
# IBTAL4 (Ida 18/12: »hvorfor 116 nu? og da jeg før var på forsiden var den helt tom??« + »når jeg klikker slet bliver de ikke fjernet første gang?«): probe-ibtal4.js paa 390 og 1440 med store grimme data —
# tallet = præcis det, Indbakken viser (alle kunder, der venter på svar, står der), ens på Hjem og i Indbakken; Slet under »Mangler et produkt« virker ved første tryk, også når listen hentes midt i sletningen,
# læses tilbage og lægger kortet tilbage med en ærlig besked, hvis den ikke lykkes. Modproevet: faldt paa live, bestaar.
KIB4=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1], encoding='utf-8').read()))" "$ROD/tools/designlaas/probe-ibtal4.js")
for IB4RB in "390 844" "1440 940"; do
  set -- $IB4RB
  RAAIB4=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),$(($2+60)) --virtual-time-budget=120000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/sele.html?vis=dash&side=overblik&fil=index-sele.html&bred=$1&hoej=$2&kode=$KIB4" 2>&1)
  UDIB4=$(echo "$RAAIB4" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE IBTAL4')
  echo "${UDIB4:-SELE IBTAL4 FEJL $1: ingen maaling}"
  echo "$UDIB4" | grep -q "SELE IBTAL4 OK $1" || HERO_OK=0
done
# UDGIVKOBL (Le Chef 18/12, fundet af Ny kunde: 3.1 Shinemanageren (4-1) oprettet af Udgiv uden kobling til YOU GOT THIS — Backstages produktoversigt manglede 3.1): probe-udgivkobl.js paa 390 og 1440 —
# Udgiv giver lektionen samme produkt-kobling som modulets andre lektioner (ved oprettelse og ved udgivelse af en række uden kobling), læst tilbage; afvist eller ulæselig kobling siges. Modproevet: faldt paa live, bestaar.
KUKB=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1], encoding='utf-8').read()))" "$ROD/tools/designlaas/probe-udgivkobl.js")
for UKBRB in "390 844" "1440 940"; do
  set -- $UKBRB
  RAAUKB=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=90000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/sele.html?vis=dash&side=overblik&fil=index-sele.html&bred=$1&hoej=$2&kode=$KUKB" 2>&1)
  UDUKB=$(echo "$RAAUKB" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE UDGIVKOBL')
  echo "${UDUKB:-SELE UDGIVKOBL FEJL $1: ingen maaling}"
  echo "$UDUKB" | grep -q "SELE UDGIVKOBL OK $1" || HERO_OK=0
done
# HJEMDOED (sikkerhedschefens løfte 8 på 1440: »Markér som udført« og »Fortryd« på Hjem uden synlig virkning): probe-hjemdoed.js paa 390 og 1440 — en række, der er tegnet, før idéerne blev hentet igen,
# er aldrig en død knap: listen tegnes om, og Fortryd siger ærligt fra, når opslaget er væk; Markér + Fortryd virker frem og tilbage. Modproevet: faldt paa live, bestaar.
KHJD=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1], encoding='utf-8').read()))" "$ROD/tools/designlaas/probe-hjemdoed.js")
for HJDRB in "390 844" "1440 940"; do
  set -- $HJDRB
  RAAHJD=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),$(($2+60)) --virtual-time-budget=60000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/sele.html?vis=kunde&fil=index-sele.html%3Fselekode%3DHINGES2026&bred=$1&hoej=$2&kode=$KHJD" 2>&1)
  UDHJD=$(echo "$RAAHJD" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE HJEMDOED')
  echo "${UDHJD:-SELE HJEMDOED FEJL $1: ingen maaling}"
  echo "$UDHJD" | grep -q "SELE HJEMDOED OK $1" || HERO_OK=0
done
# FAVDOED (sikkerhedschefens løfte 8, Idébanken 1440: »Læg i Favoritter« uden synlig virkning): probe-favdoed.js — hjertet på et kort fra før idéerne blev hentet igen er aldrig en død knap: væggen tegnes om, og det siges ærligt. Modproevet: faldt paa live, bestaar.
KFAVD=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1], encoding='utf-8').read()))" "$ROD/tools/designlaas/probe-favdoed.js")
for FAVDRB in "1440 940" "390 844"; do
  set -- $FAVDRB
  RAAFAVD=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),$(($2+60)) --virtual-time-budget=60000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/sele.html?vis=kunde&fil=index-sele.html%3Fselekode%3DHINGES2026&bred=$1&hoej=$2&kode=$KFAVD" 2>&1)
  UDFAVD=$(echo "$RAAFAVD" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE FAVDOED')
  echo "${UDFAVD:-SELE FAVDOED FEJL $1: ingen maaling}"
  echo "$UDFAVD" | grep -q "SELE FAVDOED OK $1" || HERO_OK=0
done
# RULDOED (sikkerhedschefens løfte 8, Kalenderen 390: »Seneste måned« uden synlig virkning): probe-ruldoed.js — et tryk på rullemenuen fra før kalenderen blev tegnet om åbner menuen på siden, som den står nu. Modproevet: faldt paa live, bestaar.
KRULD=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1], encoding='utf-8').read()))" "$ROD/tools/designlaas/probe-ruldoed.js")
for RULDRB in "390 844"; do
  set -- $RULDRB
  RAARULD=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),$(($2+60)) --virtual-time-budget=60000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/sele.html?vis=kunde&fil=index-sele.html%3Fselekode%3DHINGES2026&bred=$1&hoej=$2&kode=$KRULD" 2>&1)
  UDRULD=$(echo "$RAARULD" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE RULDOED')
  echo "${UDRULD:-SELE RULDOED FEJL $1: ingen maaling}"
  echo "$UDRULD" | grep -q "SELE RULDOED OK $1" || HERO_OK=0
done
# MODULLISTE (Ida 18/12 via Le Chef: »når jeg vil ret ideen - så er moduloversigten ikke opdateret til den nye rækkefølge??«): probe-modulliste.js — hver modulliste i Backstage og Studio (Ret idéen, Vælg modul, Flyt til, modulvælgeren på en video) viser modulerne som kundens menu. Modproevet: faldt paa live, bestaar.
KMODU=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1], encoding='utf-8').read()))" "$ROD/tools/designlaas/probe-modulliste.js")
for MODURB in "390 844" "1440 940"; do
  set -- $MODURB
  RAAMODU=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),$(($2+60)) --virtual-time-budget=90000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/sele.html?vis=dash&side=overblik&fil=index-sele.html&bred=$1&hoej=$2&kode=$KMODU" 2>&1)
  UDMODU=$(echo "$RAAMODU" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE MODULLISTE')
  echo "${UDMODU:-SELE MODULLISTE FEJL $1: ingen maaling}"
  echo "$UDMODU" | grep -q "SELE MODULLISTE OK $1" || HERO_OK=0
done
# NYDATODOED (sikkerhedschefens løfte 8, Indbakken: »Nej, ny dato« uden synlig virkning): probe-nydatodoed.js — »Nej, ny dato« på et kort fra før idéerne blev hentet igen er aldrig en død knap: Indbakken tegnes om, og det siges ærligt; på et frisk kort åbner arket som før. Modproevet: faldt paa live, bestaar.
KNYDA=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1], encoding='utf-8').read()))" "$ROD/tools/designlaas/probe-nydatodoed.js")
for NYDARB in "390 844" "1440 940"; do
  set -- $NYDARB
  RAANYDA=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),$(($2+60)) --virtual-time-budget=60000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/sele.html?vis=kunde&fil=index-sele.html%3Fselekode%3DHINGES2026&bred=$1&hoej=$2&kode=$KNYDA" 2>&1)
  UDNYDA=$(echo "$RAANYDA" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE NYDATODOED')
  echo "${UDNYDA:-SELE NYDATODOED FEJL $1: ingen maaling}"
  echo "$UDNYDA" | grep -q "SELE NYDATODOED OK $1" || HERO_OK=0
done
# NYIDEPLUS (sikkerhedschefens løfte 36, Idébanken 1440: »+ Ny idé« med gennemsigtig tekst hver morgen): probe-nyideplus.js — det røde plus bærer navnet »Ny idé« (aria-label), og ingen tekst er både usynlig og læst op; plusset er stadig det røde 44 px. Modproevet: faldt paa live, bestaar.
KNYID=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1], encoding='utf-8').read()))" "$ROD/tools/designlaas/probe-nyideplus.js")
for NYIDRB in "1440 940"; do
  set -- $NYIDRB
  RAANYID=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),$(($2+60)) --virtual-time-budget=60000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/sele.html?vis=kunde&fil=index-sele.html%3Fselekode%3DHINGES2026&bred=$1&hoej=$2&kode=$KNYID" 2>&1)
  UDNYID=$(echo "$RAANYID" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE NYIDEPLUS')
  echo "${UDNYID:-SELE NYIDEPLUS FEJL $1: ingen maaling}"
  echo "$UDNYID" | grep -q "SELE NYIDEPLUS OK $1" || HERO_OK=0
done
# OPGDEL (Le Chef 19/12 efter Idas spørgsmål om 3.2): en opgave i flere dele hedder »Opgave N · Del k af n« på hver flise, én side »Opgave N«. Live-forløbets data. Slukket til Idas ja.
KOPGD=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1], encoding='utf-8').read()))" "$ROD/tools/designlaas/probe-opgdel.js")
for OPGDRB in "390 844" "1440 940"; do
  set -- $OPGDRB
  RAAOPGD=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),$(($2+60)) --virtual-time-budget=60000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/sele.html?vis=kunde&fil=index-sele.html%3Fselekode%3DHINGES2026&bred=$1&hoej=$2&kode=$KOPGD" 2>&1)
  UDOPGD=$(echo "$RAAOPGD" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE OPGDEL')
  echo "${UDOPGD:-SELE OPGDEL FEJL $1: ingen maaling}"
  echo "$UDOPGD" | grep -q "SELE OPGDEL OK $1" || HERO_OK=0
done
# ARKMIK (Ida 19/12 kl. 12.43 via Le Chef: »Mic virker ik«): arkenes mikrofon har handler til feltet og trykfelt på 44×44 px (synligt 36), som iPhone i Safari. Faldt på 3880.
KARKM=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1], encoding='utf-8').read()))" "$ROD/tools/designlaas/probe-arkmik.js")
for ARKMRB in "390 844" "1440 940"; do
  set -- $ARKMRB
  RAAARKM=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),$(($2+60)) --virtual-time-budget=60000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/sele.html?vis=dash&side=overblik&fil=index-sele.html&bred=$1&hoej=$2&kode=$KARKM" 2>&1)
  UDARKM=$(echo "$RAAARKM" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE ARKMIK')
  echo "${UDARKM:-SELE ARKMIK FEJL $1: ingen maaling}"
  echo "$UDARKM" | grep -q "SELE ARKMIK OK $1" || HERO_OK=0
done
# TALESERVER server-tale på hjemmeskærmen bag kontakten (Fejltråden 19/12, Le Chefs vej 2)
KTALE=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1], encoding='utf-8').read()))" "$ROD/tools/designlaas/probe-taleserver.js")
for TALERB in "390 844" "1440 940"; do
  set -- $TALERB
  RAATALE=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),$(($2+60)) --virtual-time-budget=60000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/sele.html?vis=dash&side=overblik&fil=index-sele.html&bred=$1&hoej=$2&kode=$KTALE" 2>&1)
  UDTALE=$(echo "$RAATALE" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE TALESERVER')
  echo "${UDTALE:-SELE TALESERVER FEJL $1: ingen maaling}"
  echo "$UDTALE" | grep -q "SELE TALESERVER OK $1" || HERO_OK=0
done
# BIBRET Biblioteket: ny dropdown gemmes, note kan flyttes ind i en tom dør (Le Chef 20/12)
KBIBR=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1], encoding='utf-8').read()))" "$ROD/tools/designlaas/probe-bibret.js")
for BIBRRB in "390 844" "1440 940"; do
  set -- $BIBRRB
  RAABIBR=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),$(($2+60)) --virtual-time-budget=60000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/sele.html?vis=dash&side=overblik&fil=index-sele.html&bred=$1&hoej=$2&kode=$KBIBR" 2>&1)
  UDBIBR=$(echo "$RAABIBR" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE BIBRET')
  echo "${UDBIBR:-SELE BIBRET FEJL $1: ingen maaling}"
  echo "$UDBIBR" | grep -q "SELE BIBRET OK $1" || HERO_OK=0
done
# BIBSAM Biblioteket hænger sammen: plus, Notion-rækker og notens ⋯ (slukket, Le Chef 20/12)
KBIBS=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1], encoding='utf-8').read()))" "$ROD/tools/designlaas/probe-bibsam.js")
for BIBSRB in "390 844" "1440 940"; do
  set -- $BIBSRB
  RAABIBS=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),$(($2+60)) --virtual-time-budget=60000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/sele.html?vis=dash&side=overblik&fil=index-sele.html&bred=$1&hoej=$2&kode=$KBIBS" 2>&1)
  UDBIBS=$(echo "$RAABIBS" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE BIBSAM')
  echo "${UDBIBS:-SELE BIBSAM FEJL $1: ingen maaling}"
  echo "$UDBIBS" | grep -q "SELE BIBSAM OK $1" || HERO_OK=0
done
# IBEG Energidas idébank hos kunden (Idas »Ja, læg det ud« 20/12 via Le Chef på kundeporten): probe-ibeg.js paa 390 og 1440 i kundens visning — kontakten IB_EG_KUNDE er tændt, fire faner (Min idébank · Energidas idébank · Inspiration · Arkiv) står én gang hver inden for skærmen, Energidas fane viser kun udgivne idéer, aldrig kladden, og spørger kun efter udgivet = true. Modprøvet: faldt paa live 3899 (6 og 7 fund), bestaar.
KIBEG=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1], encoding='utf-8').read()))" "$ROD/tools/designlaas/probe-ibeg.js")
for IBEGB in "390 844" "1440 940"; do
  set -- $IBEGB
  RAAIBEG=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),$(($2+60)) --virtual-time-budget=60000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/sele.html?vis=kunde&side=&fil=index-sele.html&bred=$1&hoej=$2&kode=$KIBEG" 2>&1)
  UDIBEG=$(echo "$RAAIBEG" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE IBEG')
  echo "${UDIBEG:-SELE IBEG FEJL $1: ingen maaling}"
  echo "$UDIBEG" | grep -q "SELE IBEG OK $1" || HERO_OK=0
done
# HJGVTOP genvejene øverst på Backstages Hjem (Ida 21/12 via Le Chef, live 3911: »mine genveje i admin er væk«): probe-hjgvtop.js paa 390 og 1440 — tre fastgjorte kunder, chip-rækken står før og uden for #hjNy lige under heroen/hilsenen, og et klik på hver chip kalder kundeStudioAabn med kundens kode, aldrig CRM. Modprøvet: faldt paa live 3911 (række top 894/752 inde i #hjNy), bestaar.
KHJGV=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1], encoding='utf-8').read()))" "$ROD/tools/designlaas/probe-hjgvtop.js")
for HJGVB in "390 844" "1440 940"; do
  set -- $HJGVB
  RAAHJGV=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),$(($2+60)) --virtual-time-budget=60000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/sele.html?vis=dash&side=overblik&fil=index-sele.html&bred=$1&hoej=$2&kode=$KHJGV" 2>&1)
  UDHJGV=$(echo "$RAAHJGV" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE HJGVTOP')
  echo "${UDHJGV:-SELE HJGVTOP FEJL $1: ingen maaling}"
  echo "$UDHJGV" | grep -q "SELE HJGVTOP OK $1" || HERO_OK=0
done
# KAPHENT kapløbet på Backstages Hjem tegnes, når kunderne er hentet (REN FEJL, Idas skærmbillede 22/12, live 3922/3923: »Henter dine kunder …« blev stående — Le Chef målte i Idas admin DT.kunder 26 uden fejl): probe-kaphent.js paa 390 og 1440 — Indbakkens tal starter hentningen, Hjem tegnes midt i den, og Hjem tegnes ikke igen (som hos Ida); Kapløbet skal vise kunderne, når hentningen er færdig, uden minuttimeren. Modprøvet: faldt paa live 3926 (»Henter dine kunder …« efter hentningen), bestaar.
KKAPH=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1], encoding='utf-8').read()))" "$ROD/tools/designlaas/probe-kaphent.js")
for KAPHB in "390 844" "1440 940"; do
  set -- $KAPHB
  RAAKAPH=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),$(($2+60)) --virtual-time-budget=60000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/sele.html?vis=dash&side=overblik&fil=index-sele.html&bred=$1&hoej=$2&kode=$KKAPH" 2>&1)
  UDKAPH=$(echo "$RAAKAPH" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE KAPHENT')
  echo "${UDKAPH:-SELE KAPHENT FEJL $1: ingen maaling}"
  echo "$UDKAPH" | grep -q "SELE KAPHENT OK $1" || HERO_OK=0
done
# BRIEFGENVEJ (Ida 21/12 via Le Chef: »alt det der med hvis videoen allerede er optaget så man ikke skal bruge hele midterste del - og hele det med caption hvis man har den og den ikke skal deles op i 4 og alt det«): probe-briefgenvej.js paa 390 og 1440 som kunde — kontakten BRIEF_GENVEJ_TIL taendes kun i proeven. Slukket = ingen valg; »Videoen er allerede optaget« springer Fang dem, Fasthold og Optag over (idéen → captionen → Post); »Captionen er allerede skrevet« giver ét felt med mikrofon, captionen som den er; intet svar gaar tabt ved skift. Modproevet: faldt paa 3912, bestaar med bygningen (ogsaa med bred skrift).
KBGV=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1], encoding='utf-8').read()))" "$ROD/tools/designlaas/probe-briefgenvej.js")
for BGVB in "390 844" "1440 940"; do
  set -- $BGVB
  RAABGV=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),$(($2+60)) --virtual-time-budget=90000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/sele.html?vis=kunde&fil=index-sele.html%3Fselekode%3DHINGES2026&bred=$1&hoej=$2&kode=$KBGV" 2>&1)
  UDBGV=$(echo "$RAABGV" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE BRIEFGENVEJ')
  echo "${UDBGV:-SELE BRIEFGENVEJ FEJL $1: ingen maaling}"
  echo "$UDBGV" | grep -q "SELE BRIEFGENVEJ OK $1" || HERO_OK=0
done
# BRIEFTIP (REN FEJL 27/12, Idas regel 6 — Le Chef: tip-flisen stod først efter et trinskift): probe-brieftip.js paa 390 og 1440 som kunde. Landingen UDEN briefProcesTrin(0): praecis én #briefTipTlf i #briefWrap med trinnets tekst, synlig paa Fakta paa 390, og samme tilstand som efter et trinskift; efter Idéen -> Fakta staar den der praecis én gang. Modproevet: faldt paa 4015 (8a5e18f9).
KBTIP=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1], encoding='utf-8').read()))" "$ROD/tools/designlaas/probe-brieftip.js")
for BTIPB in "390 844" "1440 940"; do
  set -- $BTIPB
  RAABTIP=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),$(($2+60)) --virtual-time-budget=90000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/sele.html?vis=kunde&fil=index-sele.html%3Fselekode%3DHINGES2026&bred=$1&hoej=$2&kode=$KBTIP" 2>&1)
  UDBTIP=$(echo "$RAABTIP" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE BRIEFTIP')
  echo "${UDBTIP:-SELE BRIEFTIP FEJL $1: ingen maaling}"
  echo "$UDBTIP" | grep -q "SELE BRIEFTIP OK $1" || HERO_OK=0
done
# POSTCAPTION (REN FEJL, Ida 23/12: »Når man vælger jeg har en captoin og skriver den ind der kommer den ikke ind på post«): probe-postcaption.js paa 390 og 1440 som kunde. »Captionen er allerede skrevet« + indsat caption (491 tegn, 6 linjeskift) → Post viser den hel, kopierer den hel, trykket fører til »Din caption«; uden valget vises de fire trin som foer. Modproevet: faldt paa 3944 (kun hashtagget stod paa Post), bestaar med rettelsen.
KPCAP=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1], encoding='utf-8').read()))" "$ROD/tools/designlaas/probe-postcaption.js")
for PCAPB in "390 844" "1440 940"; do
  set -- $PCAPB
  RAAPCAP=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),$(($2+60)) --virtual-time-budget=90000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/sele.html?vis=kunde&fil=index-sele.html%3Fselekode%3DHINGES2026&bred=$1&hoej=$2&kode=$KPCAP" 2>&1)
  UDPCAP=$(echo "$RAAPCAP" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE POSTCAPTION')
  echo "${UDPCAP:-SELE POSTCAPTION FEJL $1: ingen maaling}"
  echo "$UDPCAP" | grep -q "SELE POSTCAPTION OK [0-9][0-9]* $1:" || { echo "SELE POSTCAPTION FEJL $1: linjen sagde ikke OK med antal og bredde"; HERO_OK=0; }   # 23/12: prøven skriver »OK 13 390:« — »OK $1« fandt aldrig noget og slog gruppen ned uden en FEJL-linje (3955 design-14)
done
# CAPTIONHASHTAG (REN FEJL, Ida 23/12: »når man klikker på jeg har skrevet caption, så skal hashtagmuligheden også forsvinde« · »Baggrunden på caption skal heller ikke være blå!!!«): probe-caphash.js paa 390 og 1440 som kunde. Med »Captionen er allerede skrevet« ingen hashtags paa Post, i kopien eller i Skriv; captionfeltet hvid flise m. 1 px grå ramme #DEDEDE og skygge; ingen lyseblaa flade paa Post (symbolfelter og hjaelpeflise i briefen er laast lyseblaa); »Caption« som ord. Guiden igen = hashtags tilbage, intet slettet.
KCHT=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1], encoding='utf-8').read()))" "$ROD/tools/designlaas/probe-caphash.js")
for CHTB in "390 844" "1440 940"; do
  set -- $CHTB
  RAACHT=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),$(($2+60)) --virtual-time-budget=90000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/sele.html?vis=kunde&fil=index-sele.html%3Fselekode%3DHINGES2026&bred=$1&hoej=$2&kode=$KCHT" 2>&1)
  UDCHT=$(echo "$RAACHT" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE CAPTIONHASHTAG')
  echo "${UDCHT:-SELE CAPTIONHASHTAG FEJL $1: ingen maaling}"
  echo "$UDCHT" | grep -q "SELE CAPTIONHASHTAG OK [0-9][0-9]* $1:" || { echo "SELE CAPTIONHASHTAG FEJL $1: linjen sagde ikke OK med antal og bredde"; HERO_OK=0; }   # 23/12 (Hurtigsporet): prøven skriver »OK 20 390:« — OKMOENSTER fangede, at blokken krævede »OK $1«
done
# KASSEFRI (REN FEJL, Fejltrådens nr. 11, Chef 29/12): med »Captionen er allerede skrevet« stod en tom grå kasse i fuld bredde under captionen — det skjulte datafelt bf_hashtags, som trinopdelingen gjorde synligt. probe-kassefri.js paa 390 og 1440 som kunde: de skjulte datafelter (bf_hashtags, bf_caption) staar aldrig synligt paa noget trin, med captionen skrevet, tom og uden genvejen.
KKFR=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1], encoding='utf-8').read()))" "$ROD/tools/designlaas/probe-kassefri.js")
for KFRB in "390 844" "1440 940"; do
  set -- $KFRB
  RAAKFR=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),$(($2+60)) --virtual-time-budget=120000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/sele.html?vis=kunde&fil=index-sele.html%3Fselekode%3DHINGES2026&bred=$1&hoej=$2&kode=$KKFR" 2>&1)
  UDKFR=$(echo "$RAAKFR" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE KASSEFRI')
  echo "${UDKFR:-SELE KASSEFRI FEJL $1: ingen maaling}"
  echo "$UDKFR" | grep -q "SELE KASSEFRI OK [0-9][0-9]* $1:" || { echo "SELE KASSEFRI FEJL $1: linjen sagde ikke OK med antal og bredde"; HERO_OK=0; }
done
# TRINBANNER (REN FEJL, UX-traadens mobil-runde 23/12, fund 11): efter »Naeste« i briefen laa trinlinjen (Fakta · Idéen · Fang dem · Fasthold · Handle) over det synlige — som Ida hos kunden halvt under admin-banneret. probe-trinbanner.js: rullet ned, Naeste gennem trinene → trinlinjen helt under det synlige omraades top; fra toppen staar skaermen stille (Ida 17/9). Som kunden og som Ida inde hos kunden (#somkunde). Modproevet: faldt paa 3944 som somkunde 390 (81 og 41 px over), bestaar med rettelsen.
KTRB=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1], encoding='utf-8').read()))" "$ROD/tools/designlaas/probe-trinbanner.js")
for TRBB in "390 844 kunde" "1440 940 kunde" "390 844 somkunde" "1440 940 somkunde"; do
  set -- $TRBB
  TRBH=""; [ "$3" = "somkunde" ] && TRBH="&hash=%23somkunde%3DHINGES2026%26fane%3D8"
  RAATRB=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),$(($2+60)) --virtual-time-budget=90000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/sele.html?vis=kunde&fil=index-sele.html%3Fselekode%3DHINGES2026$TRBH&bred=$1&hoej=$2&kode=$KTRB" 2>&1)
  UDTRB=$(echo "$RAATRB" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE TRINBANNER')
  echo "${UDTRB:-SELE TRINBANNER FEJL $1: ingen maaling ($3)}" | sed "s/^/[$3 $1] /" | cut -c1-600
  echo "$UDTRB" | grep -q "SELE TRINBANNER OK [0-9]* $1" || HERO_OK=0
done
# STORYFUNK STORYFUNK (UX-tråden 22/12, slukket): storyseriens løsning 3–7 fra kundetesten — I Instagram/Kopiér målingen, teksten over målingen og målingen flytbar, Video med Manus og Optag, Før/Efter opslaget, én vej til baggrunden
KSTOR=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1], encoding='utf-8').read()))" "$ROD/tools/designlaas/probe-storyfunk.js")
for STORRB in "390 844" "1440 940"; do
  set -- $STORRB
  RAASTOR=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),$(($2+60)) --virtual-time-budget=60000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/sele.html?vis=kunde&fil=index-sele.html%3Fselekode%3DHINGES2026&bred=$1&hoej=$2&kode=$KSTOR" 2>&1)
  UDSTOR=$(echo "$RAASTOR" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE STORYFUNK')
  echo "${UDSTOR:-SELE STORYFUNK FEJL $1: ingen maaling}"
  echo "$UDSTOR" | grep -q "SELE STORYFUNK OK $1" || HERO_OK=0
done
# SFPLADS (Ida 22/12 ca. 23.35 via Le Chef, live 3937: »man skal kunne klikke på placeholderen af billedet og klikke opload«, REN FEJL): probe-sfplads.js paa 390 og 1440 som kunde — et tryk paa den tomme pladsholder aabner filvaelgeren (billede og video, samme som vaerktoejet Baggrund), ogsaa uden tekst; et stryg, et afbrudt tryk og en story med fil aabner den ikke
KSFP=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1], encoding='utf-8').read()))" "$ROD/tools/designlaas/probe-sfplads.js")
for SFPB in "390 844" "1440 940"; do
  set -- $SFPB
  RAASFP=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),$(($2+60)) --virtual-time-budget=60000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/sele.html?vis=kunde&fil=index-sele.html%3Fselekode%3DHINGES2026&bred=$1&hoej=$2&kode=$KSFP" 2>&1)
  UDSFP=$(echo "$RAASFP" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE SFPLADS')
  echo "${UDSFP:-SELE SFPLADS FEJL $1: ingen maaling}"
  echo "$UDSFP" | grep -q "SELE SFPLADS OK $1" || HERO_OK=0
done
# SFMAAL (Ida 22/12 ca. 23.40 via Le Chef, live 3937: »meningsmålingen må ikke komme frem på billedet da det skal tilføjes manuelt efter! direkte på insta for at det virker«, REN FEJL): probe-sfmaal.js paa 390 og 1440 som kunde — med Meningsmaaling taendt staar hverken kortet, spoergsmaalet eller svarene paa storybilledet (taendt og slukket STORYFUNK), og Download giver samme billede med og uden maaling
KSFM=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1], encoding='utf-8').read()))" "$ROD/tools/designlaas/probe-sfmaal.js")
for SFMB in "390 844" "1440 940"; do
  set -- $SFMB
  RAASFM=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),$(($2+60)) --virtual-time-budget=60000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/sele.html?vis=kunde&fil=index-sele.html%3Fselekode%3DHINGES2026&bred=$1&hoej=$2&kode=$KSFM" 2>&1)
  UDSFM=$(echo "$RAASFM" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE SFMAAL')
  echo "${UDSFM:-SELE SFMAAL FEJL $1: ingen maaling}"
  echo "$UDSFM" | grep -q "SELE SFMAAL OK $1" || HERO_OK=0
done
# STORYMENU storyen har sin egen ⋯-menu (REN FEJL 22/12, Ida paa storysiden »Opbygning til deling«: »kæmpe fejl her i story med de 3 prikker og alt indholdet deri«): ⋯ paa en story aabnede briefens menu »Briefen« med punkter, der intet gjorde.
# probe-storymenu.js: menuen hedder »Storyen« med Tilføj kommentar · Del (Kopiér linket · Tilføj til møde) · Giv en opgave · Send til et teammedlem · Slet, hvert punkt goer noget synligt (der trykkes aldrig ja til Slet), og briefens egen menu er uaendret. Som kunden og som Ida inde hos kunden. Faldt paa live, bestaar.
KSMN=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1], encoding='utf-8').read()))" "$ROD/tools/designlaas/probe-storymenu.js")
for SMNB in "390 844 kunde" "1440 940 kunde" "390 844 somkunde" "1440 940 somkunde"; do
  set -- $SMNB
  SMNH=""; [ "$3" = "somkunde" ] && SMNH="&hash=%23somkunde%3DHINGES2026%26fane%3D8"
  RAASMN=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=120000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/sele.html?vis=kunde&fil=index-sele.html%3Fselekode%3DHINGES2026&bred=$1&hoej=$2&kode=$KSMN$SMNH" 2>&1)
  UDSMN=$(echo "$RAASMN" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE STORYMENU')
  echo "${UDSMN:-SELE STORYMENU FEJL $1: ingen maaling ($3)}" | sed "s/^/[$3 $1] /" | cut -c1-900
  echo "$UDSMN" | grep -q "SELE STORYMENU OK" || HERO_OK=0
done
# DOWNLOAD (REN FEJL 23/12, Annette fra Soft Rebels paa iPhone: »Jeg kan ikke Downloade forsiden og story billede«; Ida: »HVORFOR KAN HUN IKKE DET!!!!«): probe-download.js paa 390 og 1440, som kunden og som Ida inde hos kunden — paa telefonen naar coverbilledet og storybilledet Del-arket (iPhone gemmer aldrig en <a download> fra hjemmeskaermen, og Del-arket kraever et frisk tryk), og der staar aldrig »gemt«, foer det er sket; paa computeren hentes filen som foer. Faldt paa live 3951, bestaar.
KDLD=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1], encoding='utf-8').read()))" "$ROD/tools/designlaas/probe-download.js")
for DLDB in "390 844 kunde" "1440 940 kunde" "390 844 somkunde" "1440 940 somkunde"; do
  set -- $DLDB
  DLDH=""; [ "$3" = "somkunde" ] && DLDH="&hash=%23somkunde%3DHINGES2026%26fane%3D8"
  RAADLD=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=120000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/sele.html?vis=kunde&fil=index-sele.html%3Fselekode%3DHINGES2026&bred=$1&hoej=$2&kode=$KDLD$DLDH" 2>&1)
  UDDLD=$(echo "$RAADLD" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE DOWNLOAD')
  echo "${UDDLD:-SELE DOWNLOAD FEJL $1: ingen maaling ($3)}" | sed "s/^/[$3 $1] /" | cut -c1-900
  echo "$UDDLD" | grep -q "SELE DOWNLOAD OK" || HERO_OK=0
done
# MEDIEHENT (REN FEJL 23/12, Le Chef efter DOWNLOAD: »download af video/medier på selve opslaget (signeret link, Filer i stedet for Fotos)«): probe-mediehent.js paa 390 og 1440, som kunden og som Ida inde hos kunden.
# Telefonen (iPhone): storyens video, opslagets færdige video, opslagets video uden tekst og coverbilledet skal hver naa Del-arket (evt. via »Gem …« i kvitteringen), aldrig kun et link, og aldrig »gemt« foer det er sket.
# Computeren: filen hentes via det signerede link som foer. Lageret er proevens egne filer (kun laesning). Faldt paa 3958, bestaar med rettelsen.
KMHT=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1], encoding='utf-8').read()))" "$ROD/tools/designlaas/probe-mediehent.js")
for MHTB in "390 844 kunde" "1440 940 kunde" "390 844 somkunde" "1440 940 somkunde"; do
  set -- $MHTB
  MHTH=""; [ "$3" = "somkunde" ] && MHTH="&hash=%23somkunde%3DHINGES2026%26fane%3D8"
  RAAMHT=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=90000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/sele.html?vis=kunde&fil=index-sele.html%3Fselekode%3DHINGES2026&bred=$1&hoej=$2&kode=$KMHT$MHTH" 2>&1)
  UDMHT=$(echo "$RAAMHT" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE MEDIEHENT')
  echo "${UDMHT:-SELE MEDIEHENT FEJL $1: ingen maaling ($3)}" | sed "s/^/[$3 $1] /" | cut -c1-900
  echo "$UDMHT" | grep -q "SELE MEDIEHENT OK [0-9][0-9]* $1:" || { echo "SELE MEDIEHENT FEJL $1: linjen sagde ikke OK med antal og bredde ($3)"; HERO_OK=0; }   # 23/12: prøven skriver »OK 23 390:« (3965 faldt i design-13 uden FEJL-linje)
done
# DOWNLOAD2X (Le Chef 24/12: »to filer er rigtigt … kunden skal have både videoen og tekstbilledet, på computeren som på telefonen«): probe-download2x.js paa 390 (iPhone, Del-arket) og 1440 (computeren): storyens video med tekst giver praecis 2 filer, uden tekst praecis 1.
KD2X=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1], encoding='utf-8').read()))" "$ROD/tools/designlaas/probe-download2x.js")
for D2XB in "390 844" "1440 940"; do
  set -- $D2XB
  RAAD2X=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=60000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/sele.html?vis=kunde&fil=index-sele.html%3Fselekode%3DHINGES2026&bred=$1&hoej=$2&kode=$KD2X" 2>&1)
  UDD2X=$(echo "$RAAD2X" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE DOWNLOAD2X')
  echo "${UDD2X:-SELE DOWNLOAD2X FEJL $1: ingen maaling}" | sed "s/^/[$1] /" | cut -c1-900
  echo "$UDD2X" | grep -q "SELE DOWNLOAD2X OK [0-9][0-9]* $1:" || { echo "SELE DOWNLOAD2X FEJL $1: linjen sagde ikke OK med antal og bredde"; HERO_OK=0; }
done
# IBFILHENT (REN FEJL 23/12, 1:1 af MEDIEHENT: »vedhæftede filer i beskeder (Indbakken) … på iPhone åbnes de i Safari/Filer«): probe-ibfilhent.js paa 390 og 1440 i Backstage (kun Ida ser Indbakkens vedhæftede filer).
# Telefonen (iPhone): et vedhæftet billede, et HEIC-foto, en video og en video uden navn naar Del-arket (evt. via »Gem …«), aldrig kun et link, aldrig »gemt« foer det er sket; en pdf og Android: linket. Computeren: alt via linket som foer. Faldt paa MEDIEHENT-traeet, bestaar med rettelsen.
KIBF=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1], encoding='utf-8').read()))" "$ROD/tools/designlaas/probe-ibfilhent.js")
for IBFB in "390 844" "1440 940"; do
  set -- $IBFB
  RAAIBF=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=90000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/sele.html?vis=dash&side=overblik&fil=index-sele.html&bred=$1&hoej=$2&kode=$KIBF" 2>&1)
  UDIBF=$(echo "$RAAIBF" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE IBFILHENT')
  echo "${UDIBF:-SELE IBFILHENT FEJL $1: ingen maaling}" | sed "s/^/[$1] /" | cut -c1-900
  echo "$UDIBF" | grep -q "SELE IBFILHENT OK [0-9][0-9]* $1:" || HERO_OK=0
done
# DREJEBOG12 (REN FEJL 23/12, fundet af REGLER2 som ACORNS2026 paa Drejebogen): det lille ark »Drejebogen« har 12 px mellem »Åbn spørgsmålene«, »Lav Drejebogen« og »Annullér« (var 8 og 16; laasen 17/12).
# probe-drejebog12.js paa 390 og 1440 som ACORNS2026. Faldt paa 3980, bestaar med rettelsen.
KDJB=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1], encoding='utf-8').read()))" "$ROD/tools/designlaas/probe-drejebog12.js")
for DJBB in "390 844" "1440 940"; do
  set -- $DJBB
  RAADJB=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=60000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/sele.html?vis=kunde&fil=index-sele.html%3Fselekode%3DACORNS2026&bred=$1&hoej=$2&kode=$KDJB" 2>&1)
  UDDJB=$(echo "$RAADJB" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE DREJEBOG12')
  echo "${UDDJB:-SELE DREJEBOG12 FEJL $1: ingen maaling}" | sed "s/^/[$1] /" | cut -c1-900
  echo "$UDDJB" | grep -q "SELE DREJEBOG12 OK [0-9][0-9]* $1:" || { echo "SELE DREJEBOG12 FEJL $1: linjen sagde ikke OK med antal og bredde"; HERO_OK=0; }
done
# BRIEFVAGTUD (REN FEJL 24/12, sikkerhedschefens loefte 8 paa 3981: Hjem 1440 »Markér som udført« uden synlig virkning): briefens klikvagt slugte alle tryk i op til 4 sek., naar briefen blev forladt, foer den stod fremme.
# probe-briefvagtud.js paa 390 og 1440. Faldt paa 3981, bestaar med rettelsen.
KBVU=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1], encoding='utf-8').read()))" "$ROD/tools/designlaas/probe-briefvagtud.js")
for BVUB in "390 844" "1440 940"; do
  set -- $BVUB
  RAABVU=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=60000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/sele.html?vis=kunde&fil=index-sele.html%3Fselekode%3DHINGES2026&bred=$1&hoej=$2&kode=$KBVU" 2>&1)
  UDBVU=$(echo "$RAABVU" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE BRIEFVAGTUD')
  echo "${UDBVU:-SELE BRIEFVAGTUD FEJL $1: ingen maaling}" | sed "s/^/[$1] /" | cut -c1-900
  echo "$UDBVU" | grep -q "SELE BRIEFVAGTUD OK [0-9][0-9]* $1:" || { echo "SELE BRIEFVAGTUD FEJL $1: linjen sagde ikke OK med antal og bredde"; HERO_OK=0; }
done
# HENTERFLUEBEN (Le Chef 24/12: »kvitteringer, der ender på »…«, uden flueben; fluebenet først ved »gemt«/»hentet«/»er klar««): probe-henterflueben.js paa 390 og 1440 uden ?henterflueben=1: kontakten HENTERFLUEBEN_TIL er taendt 24/12 efter Idas klik.
KHFB=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1], encoding='utf-8').read()))" "$ROD/tools/designlaas/probe-henterflueben.js")
for HFBB in "390 844" "1440 940"; do
  set -- $HFBB
  RAAHFB=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=40000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/sele.html?vis=kunde&fil=index-sele.html%3Fselekode%3DHINGES2026&bred=$1&hoej=$2&kode=$KHFB" 2>&1)
  UDHFB=$(echo "$RAAHFB" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE HENTERFLUEBEN')
  echo "${UDHFB:-SELE HENTERFLUEBEN FEJL $1: ingen maaling}" | sed "s/^/[$1] /" | cut -c1-900
  echo "$UDHFB" | grep -q "SELE HENTERFLUEBEN OK [0-9][0-9]* $1:" || { echo "SELE HENTERFLUEBEN FEJL $1: linjen sagde ikke OK med antal og bredde"; HERO_OK=0; }
done
# SBCHENT (REN FEJL 23/12, fundet ved DOWNLOAD/MEDIEHENT): Spørgsmålsboblens »Hent video« og »Hent som PNG« aabnede Del-arket efter videoen var lavet — iPhone havde glemt trykket, og fejlen blev slugt (intet skete).
# probe-sbchent.js paa 390 og 1440 som kunden: iPhone naar Del-arket (evt. via »Gem …«), Android og computeren henter via linket som foer. Faldt paa 3970, bestaar med rettelsen.
KSBH=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1], encoding='utf-8').read()))" "$ROD/tools/designlaas/probe-sbchent.js")
for SBHB in "390 844" "1440 940"; do
  set -- $SBHB
  RAASBH=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=90000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/sele.html?vis=kunde&fil=index-sele.html%3Fselekode%3DHINGES2026&bred=$1&hoej=$2&kode=$KSBH" 2>&1)
  UDSBH=$(echo "$RAASBH" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE SBCHENT')
  echo "${UDSBH:-SELE SBCHENT FEJL $1: ingen maaling}" | sed "s/^/[$1] /" | cut -c1-900
  echo "$UDSBH" | grep -q "SELE SBCHENT OK [0-9][0-9]* $1:" || { echo "SELE SBCHENT FEJL $1: linjen sagde ikke OK med antal og bredde"; HERO_OK=0; }
done
# HENTGEMT (REN FEJL 23/12, 1:1 af MEDIEHENT: »hentFiler på en iPhone uden canShare(filer) (ældre iOS) … siger »… er gemt««): probe-hentgemt.js paa 390 (ældre iPhone, ny iPhone, Android) og 1440 (computeren). Faldt paa 3994, bestaar med rettelsen.
KHGM=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1], encoding='utf-8').read()))" "$ROD/tools/designlaas/probe-hentgemt.js")
for HGMB in "390 844" "1440 940"; do
  set -- $HGMB
  RAAHGM=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=60000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/sele.html?vis=kunde&fil=index-sele.html%3Fselekode%3DHINGES2026&bred=$1&hoej=$2&kode=$KHGM" 2>&1)
  UDHGM=$(echo "$RAAHGM" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE HENTGEMT')
  echo "${UDHGM:-SELE HENTGEMT FEJL $1: ingen maaling}" | sed "s/^/[$1] /" | cut -c1-900
  echo "$UDHGM" | grep -q "SELE HENTGEMT OK [0-9][0-9]* $1:" || { echo "SELE HENTGEMT FEJL $1: linjen sagde ikke OK med antal og bredde"; HERO_OK=0; }
done
# NOTEGEM NOTEGEM: Interne noter tjekker basens svar, én timer pr. kontakt, gemmer ved lukning (Chef 30/12, nr. 7)
KNOTE=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1], encoding='utf-8').read()))" "$ROD/tools/designlaas/probe-notegem.js")
for NOTERB in "390 844" "1440 940"; do
  set -- $NOTERB
  RAANOTE=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),$(($2+60)) --virtual-time-budget=60000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/sele.html?vis=dash&side=overblik&fil=index-sele.html&bred=$1&hoej=$2&kode=$KNOTE" 2>&1)
  UDNOTE=$(echo "$RAANOTE" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE NOTEGEM')
  echo "${UDNOTE:-SELE NOTEGEM FEJL $1: ingen maaling}"
  echo "$UDNOTE" | grep -q "SELE NOTEGEM OK $1" || HERO_OK=0
done
# KURSUSVALG (Ida 17/12 fra Backstage: »Vælg et onlinekursus.« uden noget at vælge i — Indbakkens »Flyt« › Idé til manus): probe-kursusvalg.js paa 390 og 1440 — Flyt har kursus- og kunderækken som Tøm hovedet, idéen gemmes paa kurset uden roed linje, og kursuslisten tegnes igen, naar kurserne hentes efter arket er aabnet. Modproevet: faldt paa live 3816 (7 fund), bestaar.
KKUV=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1]).read()))" "$ROD/tools/designlaas/probe-kursusvalg.js")
for KUVB in "390 844" "1440 940"; do
  set -- $KUVB
  RAAKUV=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=60000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/sele.html?vis=dash&side=overblik&fil=index-sele.html&bred=$1&hoej=$2&kode=$KKUV" 2>&1)
  UDKUV=$(echo "$RAAKUV" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE KURSUSVALG')
  echo "${UDKUV:-SELE KURSUSVALG FEJL $1: ingen maaling}"
  echo "$UDKUV" | grep -q "SELE KURSUSVALG OK $1" || HERO_OK=0
done
# FLYTALLE (Ida 20/12 via Le Chef, Backstage 1440: »Gem i: Biblioteket« → »Flyt«: »kan du fortælle mig hvor de lander???! Der må ALDRIG være muligheder der ikke fungerer«): probe-flytalle.js paa 390 og 1440 — hvert valg i »Gem i« (Indbakkens Flyt og Tøm hovedets ark) gemmer teksten, ingen rød linje, noten forsvinder kun fra Indbakken, når den er gemt, og en note flyttet til Biblioteket kan ses dér.
KFLA=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1], encoding='utf-8').read()))" "$ROD/tools/designlaas/probe-flytalle.js")
for FLAB in "390 844 A0" "390 844 A1" "390 844 B" "1440 940 A0" "1440 940 A1" "1440 940 B"; do
  set -- $FLAB
  RAAFLA=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),$(($2+60)) --virtual-time-budget=240000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/sele.html?vis=dash&side=overblik&fil=index-sele.html&bred=$1&hoej=$2&fdel=$3&kode=$KFLA" 2>&1)
  UDFLA=$(echo "$RAAFLA" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE FLYTALLE')
  echo "${UDFLA:-SELE FLYTALLE FEJL $1 $3: ingen maaling}"
  echo "$UDFLA" | grep -q "SELE FLYTALLE OK $1 $3" || HERO_OK=0
done
# CRMTAG (morgentjekket 21/12, løfte 1 på 390 og 1440): probe-crmtag.js paa 390 og 1440 — et filter med et eget tag viser kun leadet med tagget, også når reglen laves, før visningerne er hentet.
KCTG=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1], encoding='utf-8').read()))" "$ROD/tools/designlaas/probe-crmtag.js")
for CTGB in "390 844" "1440 940"; do
  set -- $CTGB
  RAACTG=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),$(($2+60)) --virtual-time-budget=40000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/sele.html?vis=dash&side=overblik&fil=index-sele.html&bred=$1&hoej=$2&kode=$KCTG" 2>&1)
  UDCTG=$(echo "$RAACTG" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE CRMTAG')
  echo "${UDCTG:-SELE CRMTAG FEJL $1: ingen maaling}"
  echo "$UDCTG" | grep -q "SELE CRMTAG OK $1" || HERO_OK=0
done
# CRMKLIK (morgentjekket 21/12, løfte 8 på 1440): probe-crmklik.js paa 390 og 1440 — klikket sidder kun på rækkerne (overskriftsrækken er ikke en død knap), rækker, firkanter og »Markér alle« virker.
KCKL=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1], encoding='utf-8').read()))" "$ROD/tools/designlaas/probe-crmklik.js")
for CKLB in "390 844" "1440 940"; do
  set -- $CKLB
  RAACKL=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),$(($2+60)) --virtual-time-budget=40000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/sele.html?vis=dash&side=overblik&fil=index-sele.html&bred=$1&hoej=$2&kode=$KCKL" 2>&1)
  UDCKL=$(echo "$RAACKL" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE CRMKLIK')
  echo "${UDCKL:-SELE CRMKLIK FEJL $1: ingen maaling}"
  echo "$UDCKL" | grep -q "SELE CRMKLIK OK $1" || HERO_OK=0
done
# TALOPSLAG (Le Chef 20/12: igHentOpslag findes med ?igtest=1 og kan ikke ses uden; Idas »Ja, gå i gang« 24/11 til Meta-videoen): probe-talopslag.js paa 390 og 1440 i kundens visning — uden testlåsen ingen knap og ingen liste; med den henter knappen med kunOpslag og tegner fire tal pr. opslag under kalenderen.
KTOP=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1], encoding='utf-8').read()))" "$ROD/tools/designlaas/probe-talopslag.js")
for TOPB in "390 844" "1440 940"; do
  set -- $TOPB
  RAATOP=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),$(($2+60)) --virtual-time-budget=60000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/sele.html?vis=kunde&side=&fil=index-sele.html&bred=$1&hoej=$2&kode=$KTOP" 2>&1)
  UDTOP=$(echo "$RAATOP" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE TALOPSLAG')
  echo "${UDTOP:-SELE TALOPSLAG FEJL $1: ingen maaling}"
  echo "$UDTOP" | grep -q "SELE TALOPSLAG OK $1" || HERO_OK=0
done
# MODUL10VALG (Ida 17/12: »hvorfor kan jeg ikke vælge modul 10? Værktøjskassen?« · »hvor er værktøjskassen blevet af som modul 10??«): probe-modul10valg.js paa 390 og 1440 med live-dataens navne og id'er — »Vælg modul« og »Ret idéen« har alle elleve moduler med Modul 10 · Værktøjskassen (lektionstabellen bærer kundens tal, Studio basens), et tryk gemmer i den, og navnet er Studios (aldrig »Guides«, aldrig »Modul 9«) i Produkter, lektionsvalget og Studios reservenavn.
KM10=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1]).read()))" "$ROD/tools/designlaas/probe-modul10valg.js")
for M10B in "390 844" "1440 940"; do
  set -- $M10B
  RAAM10=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=60000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/sele.html?vis=dash&side=overblik&fil=index-sele.html&bred=$1&hoej=$2&kode=$KM10" 2>&1)
  UDM10=$(echo "$RAAM10" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE MODUL10VALG')
  echo "${UDM10:-SELE MODUL10VALG FEJL $1: ingen maaling}"
  echo "$UDM10" | grep -q "SELE MODUL10VALG OK $1" || HERO_OK=0
done
# STUDIOSTATUS (Ida 17/12 via Le Chef: »det er forvirrende for mig at jeg i energida studio i modul 7 fx ser 7 lektioner udgivet når der ikke er optaget noget... og de flueben der skal også fjernes fra studio i menufliserne«):
# probe-studiostatus.js paa 390 og 1440 — Studios fremdrift taeller optagne lektioner (video_link, som fanen Optag): Modul 7 uden optag = »0 af 7 optaget«, ingen flueben paa fliserne, »Ikke optaget«/»Optaget«
# ved hver lektion, en optaget lektion taeller med, og alle moduler er daekket. Modproevet: faldt paa live 3816 (udgivet + flueben), bestaar med rettelsen.
KSTST=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1]).read()))" "$ROD/tools/designlaas/probe-studiostatus.js")
for STSTB in "390 844" "1440 940"; do
  set -- $STSTB
  RAASTST=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=120000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/sele.html?vis=dash&side=overblik&fil=index-sele.html&bred=$1&hoej=$2&kode=$KSTST" 2>&1)
  UDSTST=$(echo "$RAASTST" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE STUDIOSTATUS')
  echo "${UDSTST:-SELE STUDIOSTATUS FEJL $1: ingen maaling}"
  echo "$UDSTST" | grep -q "SELE STUDIOSTATUS OK $1" || HERO_OK=0
done
# TITELPAS (ny kunde-gennemgangen 17/12, B5: titlen ved »Hvem kan se dit svar« går aldrig ud over flisen eller ind under mærket; skriften trappes ned, aldrig under 16 px): probe-titelpas.js paa 390 og 1440.
KTITELP=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1], encoding='utf-8').read()))" "$ROD/tools/designlaas/probe-titelpas.js")
for MTITELP in "390 844" "1440 940"; do
  set -- $MTITELP
  RAATITELP=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=240000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/sele.html?vis=kunde&fil=index-sele.html%3Fselekode%3DHINGES2026&bred=$1&hoej=$2&kode=$KTITELP" 2>&1)
  UDTITELP=$(echo "$RAATITELP" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE TITELPAS' | grep -v 'SELE TITELPAS SET')
  echo "${UDTITELP:-SELE TITELPAS FEJL $1: ingen maaling}"
  echo "$UDTITELP" | grep -q "SELE TITELPAS OK $1" || HERO_OK=0
done
# STUDIOKNAP (Ida 17/12, skærmbillede via Le Chef: i Studio › Opgave stod kundens knaprække som browserens grå knapper i Arial, klumpet og skåret): på 390 og 1440 har hver knap i kundens række på hver opgaveside kundens pille (Poppins, 28 px, hvid med 1 px #DEDEDE eller rød), ingen ligger oven i en anden eller rager ud; i alle seks faner står ingen knap eller intet felt i browserens skrift. Ikonerne: ingen svg i forhåndsvisningen større end sin knap, pilene i rækken højst 20 px (Ida 17/12 på telefonen: to trekanter på ca. 260 px). Faldt på 3780 (133/105 fund, heriblandt pilene 259×259 og 263×263 px), består med rettelsen (675 tjek).
KSTKN=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1]).read()))" "$ROD/tools/designlaas/probe-studioknap.js")
for STKNB in "390 844" "1440 940"; do
  set -- $STKNB
  RAASTKN=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=200000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/sele.html?vis=dash&side=overblik&fil=index-sele.html&bred=$1&hoej=$2&kode=$KSTKN" 2>&1)
  UDSTKN=$(echo "$RAASTKN" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE STUDIOKNAP')
  echo "${UDSTKN:-SELE STUDIOKNAP FEJL $1: ingen maaling}"
  echo "$UDSTKN" | grep -q "SELE STUDIOKNAP OK $1" || HERO_OK=0
done
# RUNDVST (Ida 15/12 via Le Chef: »så jeg kan selv rette i teksterne i selve Content Studio, og når jeg klikker udgive, at de så bliver tilpasset«): Rundvisning 1 i Studio = kundens trin 1:1 med blyant på hver tekst; slukket ser kunden kodens ord; tom tekst = kodens ord, aldrig pladsholder
KRVST=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1]).read()))" "$ROD/tools/designlaas/probe-rundvst.js")
for M2XRB in "390 844" "1440 940"; do
  set -- $M2XRB
  RAARVST=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=300000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/sele.html?vis=kunde&fil=index-sele.html%3Fselekode%3DHINGES2026&bred=$1&hoej=$2&kode=$KRVST" 2>&1)
  UDRVST=$(echo "$RAARVST" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE RUNDVST')
  echo "${UDRVST:-SELE RUNDVST FEJL $1: ingen maaling}"
  echo "$UDRVST" | grep -q "SELE RUNDVST OK $1" || HERO_OK=0
done
# STUDIOM2X (15/12, ved tændingen af M2X): Studio = kunden i 2.5–2.8 — hver tekst kunden ser på hver side og i hver tilstand har en blyant, ingen blyant uden tekst hos kunden, rettelsen står hos kunden, lige mange sider
KSM2X=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1]).read()))" "$ROD/tools/designlaas/probe-studiom2x.js")
for M2XRB in "390 844" "1440 940"; do
  set -- $M2XRB
  RAASM2X=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=60000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/sele.html?vis=kunde&fil=index-sele.html%3Fselekode%3DHINGES2026&bred=$1&hoej=$2&kode=$KSM2X" 2>&1)
  UDSM2X=$(echo "$RAASM2X" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE STUDIOM2X')
  echo "${UDSM2X:-SELE STUDIOM2X FEJL $1: ingen maaling}"
  echo "$UDSM2X" | grep -q "SELE STUDIOM2X OK $1" || HERO_OK=0
done
# 2.4 I SAMME LAYOUT SOM 2.3 (Ida 14/12 via Le Chef: »kontoudtog, man laver i 2.3, selvfølgelig bliver naturligt ført over i 2.4«): 2.3's kontoudtog (også en post fra aktivitetsvalget) står identisk i 2.4 — samme dage, fliser og ramme; forside D; tryk → farvevalg → farven gemmes på posten; 2.3 urørt; tomt 2.3 = én flise tilbage. 390 og 1440.
KKT24=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1]).read()))" "$ROD/tools/designlaas/probe-kt24.js")
for KT24B in "390 844" "1440 940"; do
  set -- $KT24B
  RAAKT24=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=60000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/sele.html?vis=kunde&fil=index-sele.html%3Fselekode%3DHINGES2026&bred=$1&hoej=$2&kode=$KKT24" 2>&1)
  UDKT24=$(echo "$RAAKT24" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE KT24')
  echo "${UDKT24:-SELE KT24 FEJL $1: ingen maaling}"
  echo "$UDKT24" | grep -q "SELE KT24 OK $1" || HERO_OK=0
done
# KONTOUDTOGET TIL PRINT (Ida 17/12 via Le Chef: »printversionen til kontoudtoget som skal vedlægges som pdf«): probe-kontoprint.js paa 390 og 1440 — slukket som i dag; tændt står
# »Materialer« med én PDF-flise under Idas beskrivelse i 2.3 (ikke i 2.4), og materialer/lav-dit-kontoudtog.pdf findes. Faldt paa 3785.
KKP=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1]).read()))" "$ROD/tools/designlaas/probe-kontoprint.js")
for KPB in "390 844" "1440 940"; do
  set -- $KPB
  RAAKP=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=60000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/sele.html?vis=kunde&fil=index-sele.html%3Fselekode%3DHINGES2026&bred=$1&hoej=$2&kode=$KKP" 2>&1)
  UDKP=$(echo "$RAAKP" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE KONTOPRINT')
  echo "${UDKP:-SELE KONTOPRINT FEJL $1: ingen maaling}"
  echo "$UDKP" | grep -q "SELE KONTOPRINT OK $1" || HERO_OK=0
done
# 2.7 SOM REN REFLEKSION (Ida 17/12 via Le Chef: »opgaven i 2.7 er også en reflektionsøvelse - så skrivefeltet skal fjernes og der skal kun være den ene side efter forisden … så der bare er den røde side og 1 hvid«):
# probe-m2refl.js paa 390 og 1440 — rød forside + én hvid side, intet felt, ingen »Hvem kan se dit svar«/»Gem ændringer«, én overskrift, Idas tekst frit, tre knapper; gamle svar urørt og vises ikke (opgave, Dine svar, Bullshit detektoren); Studio én side med blyanter.
KM2RF=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1]).read()))" "$ROD/tools/designlaas/probe-m2refl.js")
for M2RFB in "390 844" "1440 940"; do
  set -- $M2RFB
  RAAM2RF=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=90000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/sele.html?vis=kunde&fil=index-sele.html%3Fselekode%3DHINGES2026&bred=$1&hoej=$2&kode=$KM2RF" 2>&1)
  UDM2RF=$(echo "$RAAM2RF" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE M2REFL')
  echo "${UDM2RF:-SELE M2REFL FEJL $1: ingen maaling}"
  echo "$UDM2RF" | grep -q "SELE M2REFL OK $1" || HERO_OK=0
done
# 2.6 SOM REN REFLEKSION (Ida 17/12 via Le Chef: »i opgaven til 2.6 mangler jeg virkelig visuel hiraki. tekstfeltet skal fjernes da det bare er en reflektionsøvelse!«): probe-u26ref.js paa 390 og 1440 —
# tændt (Ida »Ja, læg det ud« 17/12): intet felt, ingen »Hvem kan se dit svar«, ingen »Gem ændringer«, én overskrift (opgavens navn), Idas tekst frit, tre knapper (12 px, fuld bredde på telefonen), gamle svar urørt; Studio ens med blyanter.
KU26=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1]).read()))" "$ROD/tools/designlaas/probe-u26ref.js")
for U26B in "390 844" "1440 940"; do
  set -- $U26B
  RAAU26=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=90000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/sele.html?vis=kunde&fil=index-sele.html%3Fselekode%3DHINGES2026&bred=$1&hoej=$2&kode=$KU26" 2>&1)
  UDU26=$(echo "$RAAU26" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE U26REF')
  echo "${UDU26:-SELE U26REF FEJL $1: ingen maaling}"
  echo "$UDU26" | grep -q "SELE U26REF OK $1" || HERO_OK=0
done
# EN GAMMEL ENHED SKRIVER ALDRIG EN NYERE RETTELSE VÆK (Hans og Mette-testen 14/12, fund 1 DATATAB; Le Chef for Ida: »en kladde på enheden må aldrig skrive en ældre udgave oven i basen«):
# probe-flet2enheder.js mod en falsk base i hukommelsen: enhed B omdøber/flytter/tilføjer i 2.3, enhed A (gammel kladde) giver farver i 2.4 og sletter en aktivitet → basen har B's rettelser OG A's farver/sletning,
# samme aktivitet på begge (B navnet, A farven) → begge står; genindlæsning af A viser basens nyeste. Kun kundens egen 2.3-række skrives. Modproevet: faldt paa 3681 (9 fejl), bestaar med rettelsen (16 tjek).
# Hele forløbet med rigtige klik paa to enheder: ~/Energida-byg-logs/hm23/hans24.js 1440, afsnit 7b.
KFL2=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1], encoding='utf-8').read()))" "$ROD/tools/designlaas/probe-flet2enheder.js")
for FL2B in "390 844" "1440 940"; do
  set -- $FL2B
  RAAFL2=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=60000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/sele.html?vis=kunde&fil=index-sele.html%3Fselekode%3DHINGES2026&bred=$1&hoej=$2&kode=$KFL2" 2>&1)
  UDFL2=$(echo "$RAAFL2" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE FLET2ENHEDER')
  echo "${UDFL2:-SELE FLET2ENHEDER FEJL $1: ingen maaling}"
  echo "$UDFL2" | grep -q "SELE FLET2ENHEDER OK $1" || HERO_OK=0
done
# HILSNEN TAGER ALDRIG ET TEAMMEDLEMS NAVN FOR FIRMANAVNET, OG APOSTROFFEN ER ’ (Ida 14/12 kl. 21.55, live 3681, Mia Studio i »Se kundens version«: »hvorfor står der ikke godaften Mia?«):
# probe-hilsenmia.js — som Ida i »Se kundens version« (intet eget navn, briefens »Mia Kirk Nørgaard«, firma »Mia Studio«) og med briefens hentning startet af en anden del af appen (kapløbet) → forsiden siger »Go’ aften, Mia«;
# Mia selv med profilens fornavn → »Mia«; navnet fra købet = firmanavnet (Testly) → intet navn (3/11 holder); alle fem hilsner og Idas egne fra basen med ’ (U+2019). Modprøvet: faldt på 3682 (4 fund), består med rettelsen (11 tjek).
KHMIA=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1], encoding='utf-8').read()))" "$ROD/tools/designlaas/probe-hilsenmia.js")
for HMIAB in "390 844" "1440 940"; do
  set -- $HMIAB
  RAAHMIA=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=60000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/sele.html?vis=kunde&fil=index-sele.html%3Fselekode%3DHINGES2026&bred=$1&hoej=$2&kode=$KHMIA" 2>&1)
  UDHMIA=$(echo "$RAAHMIA" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE HILSENMIA' | grep -v ' TEKST ')
  echo "${UDHMIA:-SELE HILSENMIA FEJL $1: ingen maaling}"
  echo "$UDHMIA" | grep -q "SELE HILSENMIA OK $1" || HERO_OK=0
done
# OPGAVERNE ER RAMMET IND, OG KNAPRÆKKEN STÅR UNDER FLISEN (Ida 14/12 22.20: »Knapperne UNDER Flisen!!« · 22.23: »husk altid at ramme tingene ind«): hver side i 2.3–2.8, al tekst i en flise med ramme, højst én rød i 2.3 og 2.4
KOL=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1]).read()))" "$ROD/tools/designlaas/probe-opglayout.js")
for OLB in "390 844" "1440 940"; do
  set -- $OLB
  RAAOL=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=120000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/sele.html?vis=kunde&fil=index-sele.html%3Fselekode%3DHINGES2026&bred=$1&hoej=$2&kode=$KOL" 2>&1)
  UDOL=$(echo "$RAAOL" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE OPGLAYOUT')
  echo "${UDOL:-SELE OPGLAYOUT FEJL $1: ingen maaling}"
  echo "$UDOL" | grep -q "SELE OPGLAYOUT OK $1" || HERO_OK=0
done
# OPGAVENS NAVN I MENUEN FOR ALLE OPGAVER (Ida 14/12 22.20: »opgavenavnet … det skal jo være Lav dit kontoudtog«): basens popup.oev.navn i menuen og på forsiden, aldrig spørgsmålet
KON=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1]).read()))" "$ROD/tools/designlaas/probe-opgnavnalle.js")
for ONB in "390 844" "1440 940"; do
  set -- $ONB
  RAAON=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=120000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/sele.html?vis=kunde&fil=index-sele.html%3Fselekode%3DHINGES2026&bred=$1&hoej=$2&kode=$KON" 2>&1)
  UDON=$(echo "$RAAON" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE OPGNAVNALLE')
  echo "${UDON:-SELE OPGNAVNALLE FEJL $1: ingen maaling}"
  echo "$UDON" | grep -q "SELE OPGNAVNALLE OK $1" || HERO_OK=0
done
# NYT AKTIVITETSFORSLAG I INDBAKKEN + »FØJ TIL FÆLLES FORSLAG« (Ida 14/12): mod en falsk base i hukommelsen — kun navn og kategori, ét skriv (dobbelttryk) KUN i akt:kontoudtog, aldrig Idas 2.3-række, forslaget i alle kunders valg, »Slet« føjer intet til. 390 og 1440.
KAKFS=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1]).read()))" "$ROD/tools/designlaas/probe-aktfs.js")
for AKFSB in "390 844" "1440 940"; do
  set -- $AKFSB
  RAAAKFS=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=60000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/sele.html?vis=dash&side=overblik&fil=index-sele.html&bred=$1&hoej=$2&kode=$KAKFS" 2>&1)
  UDAKFS=$(echo "$RAAAKFS" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE AKTFS')
  echo "${UDAKFS:-SELE AKTFS FEJL $1: ingen maaling}"
  echo "$UDAKFS" | grep -q "SELE AKTFS OK $1" || HERO_OK=0
done
# IDAS STUDIO-TEKST ORDRET + DEN TOMME START I 2.3 (Ida 14/12: »så er det altså den tekst, at den skal tage udgangspunkt i, no matter what« · »det første og det eneste, de skal, det er, at de skal vælge den første dag«): ret_ind/ret_brug står tegn for tegn med linjeskift; ingen KT_BESK-tekst; 0 dage = ingen dagkolonner, kun »Tilføj dag«; første dag giver én kolonne. 390 og 1440.
KKTT=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1]).read()))" "$ROD/tools/designlaas/probe-kttom.js")
for KTTB in "390 844" "1440 940"; do
  set -- $KTTB
  RAAKTT=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=60000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/sele.html?vis=kunde&fil=index-sele.html%3Fselekode%3DHINGES2026&bred=$1&hoej=$2&kode=$KKTT" 2>&1)
  UDKTT=$(echo "$RAAKTT" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE KTTOM')
  echo "${UDKTT:-SELE KTTOM FEJL $1: ingen maaling}"
  echo "$UDKTT" | grep -q "SELE KTTOM OK $1" || HERO_OK=0
done
# POPUPPERNE I OPGAVERNE (Ida 14/12: »drop down kommer op bagved og knapper i pop up skal altid være de lange og centreret?« · »sørg for at pop uppen ikke kan forsvinde uden man enten har klikket på kryds eller tilføj«): listerne ligger oeverst og kan klikkes (elementFromPoint + museklik paa koordinater), et klik ved siden af eller Esc lukker ikke, knapperne er lange, centrerede og over hinanden med den roede oeverst. 360, 390 og 1440.
KKTPP=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1], encoding='utf-8').read()))" "$ROD/tools/designlaas/probe-ktpop.js")
for KTPPB in "360 780" "390 844" "1440 940"; do
  set -- $KTPPB
  RAAKTPP=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=60000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/sele.html?vis=kunde&fil=index-sele.html%3Fselekode%3DHINGES2026&bred=$1&hoej=$2&kode=$KKTPP" 2>&1)
  UDKTPP=$(echo "$RAAKTPP" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE KTPOP')
  echo "${UDKTPP:-SELE KTPOP FEJL $1: ingen maaling}"
  echo "$UDKTPP" | grep -q "SELE KTPOP OK $1" || HERO_OK=0
done
# VEJLEDNINGEN PAA SIN EGEN SIDE I 2.3 (Ida 14/12 ca. 19.25: »hvor det kun er den dag, de har valgt, de ser, og ikke teksten over«) — kontakten KT_VEJL2 (slukket) taendes kun i proeven: side 3 vejledning + »Tilføj dag« frit (hvid, graa ramme, ingen flise, ingen roed); dato valgt → side 4 kun kalenderen, ingen vejledning, toppen ses uden at rulle; »Forrige« → side 3; »Start opgaven« med dage → side 4. 360, 390 og 1440.
KKTVJ=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1], encoding='utf-8').read()))" "$ROD/tools/designlaas/probe-ktvejl.js")
for KTVJB in "360 780" "390 844" "1440 940"; do
  set -- $KTVJB
  RAAKTVJ=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=60000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/sele.html?vis=kunde&fil=index-sele.html%3Fselekode%3DHINGES2026&bred=$1&hoej=$2&kode=$KKTVJ" 2>&1)
  UDKTVJ=$(echo "$RAAKTVJ" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE KTVEJL')
  echo "${UDKTVJ:-SELE KTVEJL FEJL $1: ingen maaling}"
  echo "$UDKTVJ" | grep -q "SELE KTVEJL OK $1" || HERO_OK=0
done
# STREGERNE HELE VEJEN OP OG INGEN AFSKAARET TEKST I 2.3 (Ida 14/12): datohovedets celler har venstre streg fra top til bund; ingen aktivitets tekst er skaaret af (eksemplet og kontoudtoget), 390 og 1440.
KKTSG=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1]).read()))" "$ROD/tools/designlaas/probe-kt23streg.js")
for KTSGB in "390 844" "1440 940"; do
  set -- $KTSGB
  RAAKTSG=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=60000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/sele.html?vis=kunde&fil=index-sele.html%3Fselekode%3DHINGES2026&bred=$1&hoej=$2&kode=$KKTSG" 2>&1)
  UDKTSG=$(echo "$RAAKTSG" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE KT23STREG')
  echo "${UDKTSG:-SELE KT23STREG FEJL $1: ingen maaling}"
  echo "$UDKTSG" | grep -q "SELE KT23STREG OK $1" || HERO_OK=0
done
# STUDIO VISER OPGAVEN SOM KUNDEN (Ida 14/12: »inde i Energida Studio ser jeg stadig siderne i opgaven på samme side og ser ikke præcis hvordan kunden ser det« · »Jeg vil gerne have der kommer til at stå eksempel på et kontoudtog«): 2.3 har tre sider i Studio som hos kunden, hver med kundens tekst og knapper; bjælken siger »Eksempel på et kontoudtog« uden versaler og kan rettes
KSK=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1]).read()))" "$ROD/tools/designlaas/probe-studiokunde.js")
for SK in "390 844" "1440 940"; do
  set -- $SK
  RAASK=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=60000 --enable-logging=stderr --v=0 --screenshot="$MAAL/studiokunde-$1.png" "http://127.0.0.1:$PORT/sele.html?vis=dash&side=overblik&fil=index-sele.html&bred=$1&hoej=$2&kode=$KSK" 2>&1)
  UDSK=$(echo "$RAASK" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE STUDIOKUNDE')
  echo "${UDSK:-SELE STUDIOKUNDE FEJL $1: ingen maaling}"
  echo "$UDSK" | grep -q "SELE STUDIOKUNDE OK $1" || HERO_OK=0
done
# ÉT UDGIV (Ida 10/12: »der må kun være 1 sted jeg skal klikke på udgiv! Alt andet er alt for riskkabelt.«): udgiv-kilde.py tæller Udgiv-knapperne i index.html — kun lektionens bjælke må udgive.
UDUG=$(python3 "$ROD/tools/designlaas/udgiv-kilde.py" "$ROD/index.html"); echo "$UDUG"
echo "$UDUG" | grep -q "UDGIV OK" || HERO_OK=0
# STUDIO VISER EKSEMPLET OG RETTER ALT I 2.3–2.8 OG PÅ »GENNEMFØRT«-SIDEN (Ida 10/12: »Vil du ikke sørge for jeg kan ændre i alt ift opgaverne=? og se eksemplerne mm!!« · »jeg skal også kunne ændre i dette!«).
KSA=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1]).read()))" "$ROD/tools/designlaas/probe-studioalt.js")
for SA in "390 844" "1440 940"; do
  set -- $SA
  RAASA=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=60000 --enable-logging=stderr --v=0 --screenshot="$MAAL/studioalt-$1.png" "http://127.0.0.1:$PORT/sele.html?vis=kunde&fil=index-sele.html%3Fselekode%3DHINGES2026&bred=$1&hoej=$2&kode=$KSA" 2>&1)
  UDSA=$(echo "$RAASA" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE STUDIOALT')
  echo "${UDSA:-SELE STUDIOALT FEJL $1: ingen maaling}"
  echo "$UDSA" | grep -q "SELE STUDIOALT OK $1" || HERO_OK=0
done
# KOMMENTARERNE STÅR PÅ BRIEFENS SIDER (Ida 10/12).
KKB=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1]).read()))" "$ROD/tools/designlaas/probe-kombrief.js")
for KB in "390 844" "1440 940"; do
  set -- $KB
  RAAKB=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=60000 --enable-logging=stderr --v=0 --screenshot="$MAAL/kombrief-$1.png" "http://127.0.0.1:$PORT/sele.html?vis=kunde&fil=index-sele.html%3Fselekode%3DHINGES2026&bred=$1&hoej=$2&kode=$KKB" 2>&1)
  UDKB=$(echo "$RAAKB" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE KOMBRIEF')
  echo "${UDKB:-SELE KOMBRIEF FEJL $1: ingen maaling}"
  echo "$UDKB" | grep -q "SELE KOMBRIEF OK $1" || HERO_OK=0
done
# LYD ER UDE AF FAKTAKASSEN (Ida 10/12).
KFL=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1]).read()))" "$ROD/tools/designlaas/probe-faktalyd.js")
for FL in "390 844" "1440 940"; do
  set -- $FL
  RAAFL=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=60000 --enable-logging=stderr --v=0 --screenshot="$MAAL/faktalyd-$1.png" "http://127.0.0.1:$PORT/sele.html?vis=kunde&fil=index-sele.html%3Fselekode%3DHINGES2026&bred=$1&hoej=$2&kode=$KFL" 2>&1)
  UDFL=$(echo "$RAAFL" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE FAKTALYD')
  echo "${UDFL:-SELE FAKTALYD FEJL $1: ingen maaling}"
  echo "$UDFL" | grep -q "SELE FAKTALYD OK $1" || HERO_OK=0
done
# TILBAGE TIL BACKSTAGE STÅR I MERE PÅ TELEFONEN, NÅR IDA ER PÅ EN KUNDE (Ida 10/12).
KMB=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1]).read()))" "$ROD/tools/designlaas/probe-merebagud.js")
for MB in "390 844" "1440 940"; do
  set -- $MB
  RAAMB=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=60000 --enable-logging=stderr --v=0 --screenshot="$MAAL/merebagud-$1.png" "http://127.0.0.1:$PORT/sele.html?vis=kunde&fil=index-sele.html%3Fselekode%3DHINGES2026&bred=$1&hoej=$2&kode=$KMB" 2>&1)
  UDMB=$(echo "$RAAMB" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE MEREBAGUD')
  echo "${UDMB:-SELE MEREBAGUD FEJL $1: ingen maaling}"
  echo "$UDMB" | grep -q "SELE MEREBAGUD OK $1" || HERO_OK=0
done
# ALTID BARE »FORSLAG«, ALDRIG »FORSLAG FRA …« (Ida 10/12).
KFO=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1]).read()))" "$ROD/tools/designlaas/probe-forslagord.js")
for FO in "390 844" "1440 940"; do
  set -- $FO
  RAAFO=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=60000 --enable-logging=stderr --v=0 --screenshot="$MAAL/forslagord-$1.png" "http://127.0.0.1:$PORT/sele.html?vis=kunde&fil=index-sele.html%3Fselekode%3DHINGES2026&bred=$1&hoej=$2&kode=$KFO" 2>&1)
  UDFO=$(echo "$RAAFO" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE FORSLAGORD')
  echo "${UDFO:-SELE FORSLAGORD FEJL $1: ingen maaling}"
  echo "$UDFO" | grep -q "SELE FORSLAGORD OK $1" || HERO_OK=0
done
# »MARKÉR SOM FÆRDIG« BLINKER, NÅR DEN ER KLAR (Ida 10/12).
KFB=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1]).read()))" "$ROD/tools/designlaas/probe-faerdigblink.js")
for FB in "390 844" "1440 940"; do
  set -- $FB
  RAAFB=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=60000 --enable-logging=stderr --v=0 --screenshot="$MAAL/faerdigblink-$1.png" "http://127.0.0.1:$PORT/sele.html?vis=kunde&fil=index-sele.html%3Fselekode%3DHINGES2026&bred=$1&hoej=$2&kode=$KFB" 2>&1)
  UDFB=$(echo "$RAAFB" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE FAERDIGBLINK')
  echo "${UDFB:-SELE FAERDIGBLINK FEJL $1: ingen maaling}"
  echo "$UDFB" | grep -q "SELE FAERDIGBLINK OK $1" || HERO_OK=0
done
# KALENDERENS PLUS: TRIN 1 ER OPSLAG ELLER STORY (Ida 10/12).
KPO=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1]).read()))" "$ROD/tools/designlaas/probe-plusopstory.js")
for PO in "390 844" "1440 940"; do
  set -- $PO
  RAAPO=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=60000 --enable-logging=stderr --v=0 --screenshot="$MAAL/plusopstory-$1.png" "http://127.0.0.1:$PORT/sele.html?vis=kunde&fil=index-sele.html%3Fselekode%3DHINGES2026&bred=$1&hoej=$2&kode=$KPO" 2>&1)
  UDPO=$(echo "$RAAPO" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE PLUSOPSTORY')
  echo "${UDPO:-SELE PLUSOPSTORY FEJL $1: ingen maaling}"
  echo "$UDPO" | grep -q "SELE PLUSOPSTORY OK $1" || HERO_OK=0
done
# BRANCHERNE I CONTENT STUDIO (Ida 8/12; klik på det byggede 9/12 »Ja, sådan«).
KCB=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1]).read()))" "$ROD/tools/designlaas/probe-csbrancher.js")
for CB in "390 844" "1440 940"; do
  set -- $CB
  RAACB=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=60000 --enable-logging=stderr --v=0 --screenshot="$MAAL/csbrancher-$1.png" "http://127.0.0.1:$PORT/sele.html?vis=dash&side=overblik&fil=index-sele.html&bred=$1&hoej=$2&kode=$KCB" 2>&1)
  UDCB=$(echo "$RAACB" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE CSBRANCHER')
  echo "${UDCB:-SELE CSBRANCHER FEJL $1: ingen maaling}"
  echo "$UDCB" | grep -q "SELE CSBRANCHER OK $1" || HERO_OK=0
done
# CRM: ET TAG LUKKER POPUPPEN, ET NYT NAVN GEMMES OGSAA VED LUKNING, INGEN PINS I CRM (spaerre for fejlene 14/12, Ida: »når jeg vælger et tag skal pop uppen forsvinde« · »så kan jeg ikke gemme!« · »fjern de pinnede kunder fra crm«).
KCP=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1]).read()))" "$ROD/tools/designlaas/probe-crmpop.js")
for CPB in "390 844" "1440 940"; do
  set -- $CPB
  RAACP=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=60000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/sele.html?vis=dash&side=overblik&fil=index-sele.html&bred=$1&hoej=$2&kode=$KCP" 2>&1)
  UDCP=$(echo "$RAACP" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE CRMPOP')
  echo "${UDCP:-SELE CRMPOP FEJL $1: ingen maaling}"
  echo "$UDCP" | grep -q "SELE CRMPOP OK $1" || HERO_OK=0
done
# HJEM OG KUNDENS SIDE EFTER DESIGNLÅSEN: INGEN GRÅ RAMMER, OPGAVER I FULD BREDDE (Ida 11/12).
KHL=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1]).read()))" "$ROD/tools/designlaas/probe-hjemlaas.js")
for HLB in "390 844" "1440 940"; do
  set -- $HLB
  RAAHL=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=60000 --enable-logging=stderr --v=0 --screenshot="$MAAL/hjemlaas-$1.png" "http://127.0.0.1:$PORT/sele.html?vis=dash&side=overblik&fil=index-sele.html&bred=$1&hoej=$2&kode=$KHL" 2>&1)
  UDHL=$(echo "$RAAHL" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE HJEMLAAS')
  echo "${UDHL:-SELE HJEMLAAS FEJL $1: ingen maaling}"
  echo "$UDHL" | grep -q "SELE HJEMLAAS OK $1" || HERO_OK=0
done
# PUSH PÅ TELEFONEN (Ida 11/12: »kan du gøre det for mig?«). probe-push.js: den offentlige nøgle står i appen, kun testkoderne ser »Få besked på telefonen«,
# sw.js viser beskeden og et tryk åbner Indbakken (prøvet med en falsk telefon). Set falde 11/12 på v3603 (ingen nøgle, »Trin 2«), med HINGES2026 i listen og med den gamle sw.js.
KPU=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1]).read()))" "$ROD/tools/designlaas/probe-push.js")
for PU in "390 844" "1440 940"; do
  set -- $PU
  RAAPU=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=60000 --enable-logging=stderr --v=0 --screenshot="$MAAL/push-$1.png" "http://127.0.0.1:$PORT/sele.html?vis=kunde&fil=index-sele.html%3Fselekode%3DHINGES2026&bred=$1&hoej=$2&kode=$KPU" 2>&1)
  UDPU=$(echo "$RAAPU" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE PUSH')
  echo "${UDPU:-SELE PUSH FEJL $1: ingen maaling}"
  echo "$UDPU" | grep -q "SELE PUSH OK $1" || HERO_OK=0
done
# »KOEB I DAG« UDEN »N VENTER PAA AT VAELGE ADGANGSKODE« (Idas klik 5/12 »Ja, byg det«): probe-koebidag.js, Backstage 390 og 1440.
KKID=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1]).read()))" "$ROD/tools/designlaas/probe-koebidag.js")
for KIDB in "390 844" "1440 940"; do
  set -- $KIDB
  RAAKID=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=30000 --enable-logging=stderr --v=0 --screenshot="$MAAL/koebidag-$1.png" "http://127.0.0.1:$PORT/sele.html?vis=dash&side=overblik&fil=index-sele.html&bred=$1&hoej=$2&kode=$KKID" 2>&1)
  UDKID=$(echo "$RAAKID" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE KOEBIDAG')
  echo "${UDKID:-SELE KOEBIDAG FEJL $1: ingen maaling}"
  echo "$UDKID" | grep -q "SELE KOEBIDAG OK $1" || HERO_OK=0
done
# MIDNAT — DATOPRØVERNE HOLDER OVER MIDNAT (Le Chef 15/12: ROEDTEKST, AFTALE og KOEBIDAG gjorde 3687 og 3688 røde i nat; GitHub kører i UTC, appen regner i dansk tid): de tre prøver køres med SAMME krav,
# men med uret sat lige før midnat (selens ur=), så kørslen går over 00.00: dansk midnat i dansk tid (5 og 2 sek. før), dansk midnat i UTC som GitHub (00.00 dansk = 23.00 UTC) og UTC's egen midnat. Faldt på 3695, består efter.
UDMN=""
for MNT in "Europe/Copenhagen dk 5" "Europe/Copenhagen dk 2" "UTC dk 2" "UTC utc 2"; do
  set -- $MNT; MNTZ=$1; MNUR=$(python3 -c "import datetime,sys;from zoneinfo import ZoneInfo as Z;z=Z('Europe/Copenhagen' if sys.argv[1]=='dk' else 'UTC');n=datetime.datetime.now(z);m=(n+datetime.timedelta(days=1)).replace(hour=0,minute=0,second=0,microsecond=0);print(int(m.timestamp()*1000)-int(sys.argv[2])*1000)" "$2" "$3")
  for MNP in "roedtekst ROEDTEKST 390 1200" "aftale AFTALE 1440 940" "koebidag KOEBIDAG 390 844"; do
    set -- $MNP
    KMN=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1]).read()))" "$ROD/tools/designlaas/probe-$1.js")
    [ "$1" = "aftale" ] && cp "$MAAL/sb-stub.js" "$MAAL/sb-stub.js.foer-midnat" && cp "$ROD/tools/sikkerhedschefen/lag2/husk-stub.js" "$MAAL/sb-stub.js"
    RAAMN=$(TZ="$MNTZ" $TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($3+40)),$(($4+60)) --virtual-time-budget=60000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/sele.html?vis=dash&side=overblik&fil=index-sele.html%3Fur%3D$MNUR&bred=$3&hoej=$4&kode=$KMN" 2>&1)
    [ "$1" = "aftale" ] && mv "$MAAL/sb-stub.js.foer-midnat" "$MAAL/sb-stub.js"
    UDP=$(echo "$RAAMN" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a "SELE $2")
    if echo "$UDP" | grep -q "SELE $2 OK"; then UDMN="$UDMN ok"; else UDMN="$UDMN fejl"; echo "SELE MIDNAT FEJL: $2 med uret 23.59 → 00.01 ($MNTZ, ${MNT#* }): $(echo "${UDP:-ingen maaling}" | head -3 | tr '\n' '|')"; fi
  done
done
MNF=$(echo "$UDMN" | grep -o fejl | wc -l | tr -d ' ')
if [ "$MNF" = "0" ]; then echo "SELE MIDNAT OK: ROEDTEKST, AFTALE og KOEBIDAG består med uret 23.59 → 00.01 i dansk tid og i UTC (12 kørsler)"; else echo "SELE MIDNAT FEJL: $MNF af 12 kørsler"; HERO_OK=0; fi
# BELOEBET I »KOEB I DAG« BLIVER I FLISEN (fundet 12/12: »14.985 kr.« loeb ud over flisen paa telefonen): probe-koebbeloeb.js, Backstage 390 og 1440.
KKBB=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1]).read()))" "$ROD/tools/designlaas/probe-koebbeloeb.js")
for KBBB in "390 844" "1440 940"; do
  set -- $KBBB
  RAAKBB=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=30000 --enable-logging=stderr --v=0 --screenshot="$MAAL/koebbeloeb-$1.png" "http://127.0.0.1:$PORT/sele.html?vis=dash&side=overblik&fil=index-sele.html&bred=$1&hoej=$2&kode=$KKBB" 2>&1)
  UDKBB=$(echo "$RAAKBB" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE KOEBBELOEB')
  echo "${UDKBB:-SELE KOEBBELOEB FEJL $1: ingen maaling}"
  echo "$UDKBB" | grep -q "SELE KOEBBELOEB OK $1" || HERO_OK=0
done
# INGEN VERSALER PAA BACKSTAGES HJEM (laast 11/12; Ida 12/12 med billede fra telefonen): probe-versalhjem.js, Backstage 390 og 1440.
KVSH=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1]).read()))" "$ROD/tools/designlaas/probe-versalhjem.js")
for VSHB in "390 844" "1440 940"; do
  set -- $VSHB
  RAAVSH=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=30000 --enable-logging=stderr --v=0 --screenshot="$MAAL/versalhjem-$1.png" "http://127.0.0.1:$PORT/sele.html?vis=dash&side=overblik&fil=index-sele.html&bred=$1&hoej=$2&kode=$KVSH" 2>&1)
  UDVSH=$(echo "$RAAVSH" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE VERSALHJEM')
  echo "${UDVSH:-SELE VERSALHJEM FEJL $1: ingen maaling}"
  echo "$UDVSH" | grep -q "SELE VERSALHJEM OK $1" || HERO_OK=0
done
# RULLEBJAELKE (REN FEJL, UX-politiet 23/12, live 3938: graa lodret rullebjaelke til hoejre for fanerne paa Content kalenderen 390 — .hf-pchips kunne rulles 1 px lodret): probe-rullebjaelke.js paa 390 og 1440 som kunde — paa alle 17 kundesider kan ingen lille boks (under 200 px) med overflow auto/scroll rulles 1–8 px
KRBJ=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1], encoding='utf-8').read()))" "$ROD/tools/designlaas/probe-rullebjaelke.js")
for RBJB in "390 844" "1440 940"; do
  set -- $RBJB
  RAARBJ=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),$(($2+60)) --virtual-time-budget=120000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/sele.html?vis=kunde&fil=index-sele.html%3Fselekode%3DHINGES2026&bred=$1&hoej=$2&kode=$KRBJ" 2>&1)
  UDRBJ=$(echo "$RAARBJ" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE RULLEBJAELKE')
  echo "${UDRBJ:-SELE RULLEBJAELKE FEJL $1: ingen maaling}"
  echo "$UDRBJ" | grep -q "SELE RULLEBJAELKE OK $1" || HERO_OK=0
done
# KNAPLUFT (REN FEJL, UX-politiet runde 2 23/12, live 3939): probe-knapluft.js paa 390 og 1440 som kunde — Maalsaetningernes − og + staar 12 px fra hinanden (laasen 17/12)
KKNL=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1], encoding='utf-8').read()))" "$ROD/tools/designlaas/probe-knapluft.js")
for KNLB in "390 844" "1440 940"; do
  set -- $KNLB
  RAAKNL=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),$(($2+60)) --virtual-time-budget=60000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/sele.html?vis=kunde&fil=index-sele.html%3Fselekode%3DHINGES2026&bred=$1&hoej=$2&kode=$KKNL" 2>&1)
  UDKNL=$(echo "$RAAKNL" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE KNAPLUFT')
  echo "${UDKNL:-SELE KNAPLUFT FEJL $1: ingen maaling}"
  echo "$UDKNL" | grep -q "SELE KNAPLUFT OK $1" || HERO_OK=0
done
# MODULPRIK (REN FEJL, UX-politiet 23/12, live 3938; Le Chef 23/12): probe-modulprik.js paa 390 og 1440 som kunde — lektionen viser aldrig »Modul N ·« med en loes prik, naar modulets navn ikke er hentet, og »Modul N · <navn>«, naar det er
KMNV=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1], encoding='utf-8').read()))" "$ROD/tools/designlaas/probe-modulprik.js")
for MNVB in "390 844" "1440 940"; do
  set -- $MNVB
  RAAMNV=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),$(($2+60)) --virtual-time-budget=60000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/sele.html?vis=kunde&fil=index-sele.html%3Fselekode%3DHINGES2026&bred=$1&hoej=$2&kode=$KMNV" 2>&1)
  UDMNV=$(echo "$RAAMNV" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE MODULPRIK')
  echo "${UDMNV:-SELE MODULPRIK FEJL $1: ingen maaling}"
  echo "$UDMNV" | grep -q "SELE MODULPRIK OK $1" || HERO_OK=0
done
# FORKLARING (REN FEJL, UX-politiet 23/12, live 3938; laasen 20/11 »aldrig graa hjaelpesaetninger«, Le Chefs afgoerelse 23/12): probe-forklaring.js paa 390 og 1440 som kunde — Profilens »Navnet står i browser-fanen …« og Maalsaetningernes »Det ærlige tal, ikke det ambitiøse.« er vaek, og luften under navnefeltet er som mellem felterne i Forretningen
KFKL=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1], encoding='utf-8').read()))" "$ROD/tools/designlaas/probe-forklaring.js")
for FKLB in "390 844" "1440 940"; do
  set -- $FKLB
  RAAFKL=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),$(($2+60)) --virtual-time-budget=60000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/sele.html?vis=kunde&fil=index-sele.html%3Fselekode%3DHINGES2026&bred=$1&hoej=$2&kode=$KFKL" 2>&1)
  UDFKL=$(echo "$RAAFKL" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE FORKLARING')
  echo "${UDFKL:-SELE FORKLARING FEJL $1: ingen maaling}"
  echo "$UDFKL" | grep -q "SELE FORKLARING OK $1" || HERO_OK=0
done
# HØJREKLIK › »ÅBN I NY FANE« I BACKSTAGE (Ida 13/12: »kan vi gøre sådan at jeg kan højreklikke på mit admin fx på en af chips genvejene øverst - og så kan jeg sige åben i ny fane?«).
# Chips på Hjem, menuens punkter og underpunkter og kunderne i CRM (listen og genvejene øverst) er <a> med en dyb adresse, der åbner siden eller kunden direkte; et almindeligt klik virker som før
# uden genindlæsning, ctrl-/cmd-klik lader browseren åbne en ny fane, og kode i adressen køres aldrig. Intet skrives. Modprøvet: faldt på 6d17c446 (21 fund: chips og menu var <button>), består nu.
# Udseendet målt ens før/efter på 79 elementer (ramme, farve, skrift, kant, markør) på 390 og 1440. probe-adminlinks.js, 390 og 1440.
KAL=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1]).read()))" "$ROD/tools/designlaas/probe-adminlinks.js")
for ALB in "390 844" "1440 940"; do
  set -- $ALB
  RAAAL=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=60000 --enable-logging=stderr --v=0 --screenshot="$MAAL/adminlinks-$1.png" "http://127.0.0.1:$PORT/sele.html?vis=dash&side=overblik&fil=index-sele.html&bred=$1&hoej=$2&kode=$KAL" 2>&1)
  UDAL=$(echo "$RAAAL" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE ADMINLINKS')
  echo "${UDAL:-SELE ADMINLINKS FEJL $1: ingen maaling}"
  echo "$UDAL" | grep -q "SELE ADMINLINKS OK $1" || HERO_OK=0
done
# INDBAKKEN, SAA IDA KAN ARBEJDE I DEN (Ida 13/12 via Le Chef, SLUKKET bag IB3_TAENDT; proben taender den selv): tre hvide afdelinger med dyb skygge (Beskeder til kunder · Feedback paa lektioner ·
# Jeg skal bare lige have skrevet det ned), »Opgaver fra kunder« og »Mangler et produkt« er vaek, hvert punkt slettes direkte, samtalen aabner/sender/staar i raekkefoelge, det annullerede moede slettes.
# Basen stubbes (skema_svar config/beskeder og dagens_tjek): intet skrives, ingen mail. Modproevet: faldt paa cf042c09 (ingen ny Indbakke) og paa den foerste udgave (»Slet« blev skraldespanden), bestaar nu. probe-indbakke3.js, 390 og 1440.
KIB3=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1]).read()))" "$ROD/tools/designlaas/probe-indbakke3.js")
for IB3B in "390 844" "1440 940"; do
  set -- $IB3B
  RAAIB3=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=90000 --enable-logging=stderr --v=0 --screenshot="$MAAL/indbakke3-$1.png" "http://127.0.0.1:$PORT/sele.html?vis=dash&side=overblik&fil=index-sele.html&bred=$1&hoej=$2&kode=$KIB3" 2>&1)
  UDIB3=$(echo "$RAAIB3" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE INDBAKKE3')
  echo "${UDIB3:-SELE INDBAKKE3 FEJL $1: ingen maaling}"
  echo "$UDIB3" | grep -q "SELE INDBAKKE3 OK" || HERO_OK=0
done
# HVER BESKED I SIN EGEN FLISE · SWIPE FOR AT SLETTE PÅ TELEFONEN · MINDRE SPILDPLADS (LÅST 13/12, Ida: »ALT af sådan noget her med forskellige beskeder skal have deres egen flise … slettes ved at swipe fra højre mod venstre på telefonen - så skraldespanden skal slettes … mindre spildplads«).
# I Indbakken er hver besked, samtale, feedback og note sin egen hvide flise med 1 px #DEDEDE og dyb skygge og luft imellem; knapperne står på datoens linje (trykfelt 44), ingen tom luft under teksten;
# telefonen: ingen skraldespand, swipe mod venstre fjerner flisen, »Fortryd« bringer den tilbage, sletningen sker først, når kvitteringen er væk; computeren: »Slet« kun ved hover/fokus. Basen stubbes: intet skrives.
# Modprøvet: faldt på 62ae7385 (37 fund: punkterne stod med streger i én flise), består nu. probe-egenflise.js, 390 og 1440.
KEF=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1]).read()))" "$ROD/tools/designlaas/probe-egenflise.js")
for EFB in "390 844" "1440 940"; do
  set -- $EFB
  RAAEF=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=120000 --enable-logging=stderr --v=0 --screenshot="$MAAL/egenflise-$1.png" "http://127.0.0.1:$PORT/sele.html?vis=dash&side=overblik&fil=index-sele.html&bred=$1&hoej=$2&kode=$KEF" 2>&1)
  UDEF=$(echo "$RAAEF" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE EGENFLISE')
  echo "${UDEF:-SELE EGENFLISE FEJL $1: ingen maaling}"
  echo "$UDEF" | grep -q "SELE EGENFLISE OK $1" || HERO_OK=0
done
# MODUL 2 EFTER IDAS KUNDETEST (Ida 13/12, SLUKKET bag M2T_TAENDT; proben taender den selv): 2.3 med Idas egen indledning, brugsvejledning ved skemaet, et detaljeret
# eksempel og fremtidige dage; 2.4 Groen/Gul/Roed; 2.5 viser den valgte aktivitet over spoergsmaalene og en side efter »ingen roede«; 2.6 »Tilfoej tanke« gemmer en gang;
# 2.7 og 2.8 viser tanken over hvert trin og hjaelpeteksterne. Idas ni kontrolpunkter paa 390 og 1440, hendes tekster ordret. Intet skrives.
KM2T=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1]).read()))" "$ROD/tools/designlaas/probe-m2kt.js")
for M2B in "390 844" "1440 940"; do
  set -- $M2B
  RAAM2=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=90000 --enable-logging=stderr --v=0 --screenshot="$MAAL/m2kt-$1.png" "http://127.0.0.1:$PORT/sele.html?vis=kunde&fil=index-sele.html%3Fselekode%3DHINGES2026&bred=$1&hoej=$2&kode=$KM2T" 2>&1)
  UDM2=$(echo "$RAAM2" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE M2KT')
  echo "${UDM2:-SELE M2KT FEJL $1: ingen maaling}"
  echo "$UDM2" | grep -q "SELE M2KT OK $1" || HERO_OK=0
done
# MODUL 2 EFTER BRUGERTESTENE · 2.8 (Hans og Mette + Birgit 16/12 via Le Chef): kontrolcirklen viser med husets røde kant, hvilken ring spørgsmålet gælder, etiketterne er mindst 12,5 px på skærmen, og Idas sluttekst står over feltet.
# probe-m2kontrol.js — faldt på 394c9dd9 (19 fund på 390 og 1440).
KM2K=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1], encoding='utf-8').read()))" "$ROD/tools/designlaas/probe-m2kontrol.js")
for M2KB in "390 844" "1440 940"; do
  set -- $M2KB
  RAAM2K=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),$(($2+60)) --virtual-time-budget=90000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/sele.html?vis=kunde&fil=index-sele.html%3Fselekode%3DHINGES2026&bred=$1&hoej=$2&kode=$KM2K" 2>&1)
  UDM2K=$(echo "$RAAM2K" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE M2KONTROL')
  echo "${UDM2K:-SELE M2KONTROL FEJL $1: ingen maaling (kunde)}" | sed "s/^/[kunde $1] /"
  echo "$UDM2K" | grep -q "SELE M2KONTROL OK $1" || HERO_OK=0
done
# STUDIO OG KUNDEN VISER DET SAMME I MODUL 2'S OPGAVER (Ida 9/12).
KSS=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1]).read()))" "$ROD/tools/designlaas/probe-studiosync.js")
for SS in "390 844" "1440 940"; do
  set -- $SS
  RAASS=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=60000 --enable-logging=stderr --v=0 --screenshot="$MAAL/studiosync-$1.png" "http://127.0.0.1:$PORT/sele.html?vis=kunde&fil=index-sele.html%3Fselekode%3DHINGES2026&bred=$1&hoej=$2&kode=$KSS" 2>&1)
  UDSS=$(echo "$RAASS" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE STUDIOSYNC')
  echo "${UDSS:-SELE STUDIOSYNC FEJL $1: ingen maaling}"
  echo "$UDSS" | grep -q "SELE STUDIOSYNC OK $1" || HERO_OK=0
done
# STUDIOSLET (Ida 17/12 fra Studio, 2.7: »hver gang jeg prøver at slette de 2 nederste kommer de igen!«, via Le Chef, prioritet 1): probe-studioslet.js som kunde paa 390 og 1440, i 2.8 (2.7 bliver ren refleksion, M2REFL) — de to tekster ved valget
# af tanke slettes i Studio, Udgiv (ovNorm → oevelserGem, falsk base i hukommelsen) og genindlaesning (oevelserHent): feltet staar tomt i Studio uden standardteksten som graa pladsholder, kunden ser
# ingen af dem og ingen tom linje, de andre tekster staar, og en tekst skrevet igen staar hos kunden. Faldt paa live 3801 (9 fund), bestaar med rettelsen.
KSSL=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1]).read()))" "$ROD/tools/designlaas/probe-studioslet.js")
for SSL in "390 844" "1440 940"; do
  set -- $SSL
  RAASSL=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=60000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/sele.html?vis=kunde&fil=index-sele.html%3Fselekode%3DHINGES2026&bred=$1&hoej=$2&kode=$KSSL" 2>&1)
  UDSSL=$(echo "$RAASSL" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE STUDIOSLET')
  echo "${UDSSL:-SELE STUDIOSLET FEJL $1: ingen maaling}"
  echo "$UDSSL" | grep -q "SELE STUDIOSLET OK $1" || HERO_OK=0
done
# TOMSLET (Ida 17/12 fra Studio, 2.7: »hver gang jeg prøver at slette de 2 nederste kommer de igen!«; Le Chef: gælder overalt): et felt, Ida har tømt i Studio (ret_x = ""), er slettet hos kunden, i Studio og i Mine redskaber
# og falder aldrig tilbage til standardteksten; overskrift og knapper falder stadig tilbage; slet_<nøgle> virker som før. Faldt paa 3811 (spm_tanke paa 2.7). probe-tomslet.js paa 390 og 1440.
KTOS=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1], encoding='utf-8').read()))" "$ROD/tools/designlaas/probe-tomslet.js")
for TOSB in "390 844" "1440 940"; do
  set -- $TOSB
  RAATOS=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=90000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/sele.html?vis=kunde&fil=index-sele.html%3Fselekode%3DHINGES2026&bred=$1&hoej=$2&kode=$KTOS" 2>&1)
  UDTOS=$(echo "$RAATOS" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a -E 'SELE TOMSLET (OK|FEJL)')
  echo "${UDTOS:-SELE TOMSLET FEJL $1: ingen maaling}" | cut -c1-900
  echo "$UDTOS" | grep -q "SELE TOMSLET OK $1" || HERO_OK=0
done
# REFLSPRING (Ida 29/12 kl. 09.35 via Chef: »der skal tilføjes en spring over knap her«): refleksionen efter »Ja, postet« — Spring over ses under Gem (samme bredde og højde, 12 px), Gem og Spring over går videre trin for trin, skrevet tekst gemmes ved Spring over, kryds og Escape, .ark-luk stadig skjult i andre ark. Måles med kontakten tændt (REFLSPRING_TIL), til Ida har klikket ja; faldt på 98562304 (4046).
# Tændt 29/12 ca. kl. 17 (Idas »Ja, læg den ud«): prøven måler træet, som det er — ingen tænding i prøven.
KRFS=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1], encoding='utf-8').read()))" "$ROD/tools/designlaas/probe-reflspring.js")
for RFSRB in "390 844" "1440 940"; do
  set -- $RFSRB
  RAARFS=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=$(($1+40)),1000 --virtual-time-budget=150000 --enable-logging=stderr --v=0 "http://127.0.0.1:$PORT/sele.html?vis=kunde&fil=index-sele.html%3Fselekode%3DHINGES2026&bred=$1&hoej=$2&kode=$KRFS" 2>&1)
  UDRFS=$(echo "$RAARFS" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE REFLSPRING')
  echo "${UDRFS:-SELE REFLSPRING FEJL $1: ingen maaling}"
  echo "$UDRFS" | grep -q "SELE REFLSPRING OK $1" || HERO_OK=0
done
# ENTER-TEGNET PAA COMPUTEREN, PILEN KUN PAA TELEFONEN (Ida 24/11 paa v3452: »nu er det pilen i skrivefeltet der er blevet som mobil … låse computersymbolet alle steder«).
# probe-enter.js paa 1440, kundeappen (sider, briefen i fem formater med alle trin + Optag/Post, ark med felter) og Backstage (13 sider + ark): ingen synlig pil op ved et
# skrivefelt, ↵ i hver tilfoej-raekke, og ingen tekst under mikrofon/skraldespand/↵. Modproevet paa v3457: roed (karrusellens hook, hashtags, soegefeltet).
for ENB in kunde dash; do
  KEN=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote('var ENTER_FLADE=\''+sys.argv[2]+'\';'+open(sys.argv[1]).read()))" "$ROD/tools/designlaas/probe-enter.js" "$ENB")
  [ "$ENB" = "dash" ] && VEN="vis=dash&side=overblik&" || VEN="vis=kunde&"
  RAAEN=$(${TO/90/240} "$C" $HL --no-sandbox --disable-gpu --window-size=1480,1000 --virtual-time-budget=250000 --enable-logging=stderr --v=0 --screenshot="$MAAL/enter-$ENB.png" "http://127.0.0.1:$PORT/sele.html?${VEN}fil=index-sele.html%3Fselekode%3DHINGES2026&bred=1440&hoej=940&kode=$KEN" 2>&1)
  UDEN=$(echo "$RAAEN" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE ENTER')
  echo "${UDEN:-SELE ENTER FEJL ($ENB): ingen maaling}"
  echo "$UDEN" | grep -q "SELE ENTER OK ($ENB)" || HERO_OK=0
done
# COMPUTEREN STAAR STILLE VED SIDESKIFT (v3453; Ida 10/10 + sikkerhedstjekket 23/11: Backstage rykkede 15 px mellem Hjem og de korte sider for den, der har faste rullebjaelker).
# tools/sikkerhedschefen/tjek_stille.py (loefte 15) koeres nu ogsaa i porten: kundeappen og Backstage paa 1440, 6 sideskift hver.
UDST=$(python3 "$ROD/tools/sikkerhedschefen/tjek_stille.py" 2>&1 | grep -a "· 15 ·")
if echo "$UDST" | grep -q "FEJLET" || ! echo "$UDST" | grep -q "BESTÅET"; then echo "$UDST" | grep -a "FEJLET" | cut -c1-400; echo "SELE STILLE FEJL: computeren staar ikke stille ved sideskift"; HERO_OK=0; else echo "SELE STILLE OK: kundeappen og Backstage staar stille ved sideskift paa 1440 ($(echo "$UDST" | grep -c "BESTÅET") tjek)"; fi
# BACKSTAGE STÅR STILLE VED FRISK INDLÆSNING (8/12, Ida: alle fliserne i Content Studio flytter sig): Backstage kunne bruges, før stilarkene efter skriptet var læst.
# probe-bskold.js i Backstage-selen på 390 og 1440: #dashMain er skjult, til dokumentet er læst, og synlig bagefter; siden indlæses en gang til i en ramme. Set falde på 3532.
KBSK=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(open(sys.argv[1]).read()))" "$ROD/tools/designlaas/probe-bskold.js")
for BSKM in "390 844" "1440 940"; do
  BSKB=${BSKM% *}; BSKH=${BSKM#* }
  RAABSK=$($TO "$C" $HL --no-sandbox --disable-gpu --window-size=1480,1000 --virtual-time-budget=60000 --enable-logging=stderr --v=0 --screenshot="$MAAL/bskold-$BSKB.png" "http://127.0.0.1:$PORT/sele.html?vis=dash&side=overblik&fil=index-sele.html&bred=$BSKB&hoej=$BSKH&kode=$KBSK" 2>&1)
  UDBSK=$(echo "$RAABSK" | grep -a 'CONSOLE' | sed -E 's/^.*CONSOLE[:(][0-9]+\)?\] //; s/", source:.*$//; s/^"//' | grep -a 'SELE BSKOLD')
  echo "${UDBSK:-SELE BSKOLD FEJL $BSKB: ingen maaling}"
  echo "$UDBSK" | grep -q "SELE BSKOLD OK $BSKB" || HERO_OK=0
done
# ALT ÅBENT = INGEN HÆNGELÅS PÅ OPGAVEN (8/12, Ida: »jeg har markeret denne kunde som alt åbent - og jeg kan gå til opgaven! Alligevel står der hængelås på opgaven?!«):
# lektionslistens opgaveflise bygges for hver uset lektion med opgave, uden og med alt åbent. Låsen 11/12: uden flueben ingen opgaveflise; med flueben ingen hængelås. Tom måling består ikke.
UDAA=$(CHROME="$C" python3 "$ROD/tools/designlaas/altaabent-laas.py" 2>&1); echo "$UDAA" | cut -c1-400
echo "$UDAA" | grep -q "SELE ALT-ÅBENT OK" || HERO_OK=0
# SELERYD + OPRYDNING (Le Chef 15/12: disken løb tom to gange samme dag — ca. 90 seler à 47 MB i $TMPDIR fra Hurtigspor-grupperne uden EXIT-trap, og gamle arbejdskopier).
# tjek_seleryd.py: hvert gruppeskript har oprydningsfælden, og en rigtig gruppe, der stoppes med TERM, efterlader ingen sele (på Macen også en-proeve/koer-proeve/kun-probe-kunde).
# tjek_oprydning.py: den natlige oprydning fjerner kun gamle, rene, ubrugte worktrees med git worktree remove (aldrig kloner, logmappen eller løse filer); under 5 GB fri er ALARM.
# Modproevet: SELERYD faldt paa del_koer.py fra 3712; OPRYDNING faldt, da vagterne for processer og løsrevne commits blev taget ud.
UDSR=$(CHROME="$C" python3 "$ROD/tools/hurtigspor/tjek_seleryd.py" "$ROD" 2>&1 | grep -a "SELE SELERYD"); echo "${UDSR:-SELE SELERYD FEJL: ingen maaling}" | cut -c1-400
echo "$UDSR" | grep -q "SELE SELERYD OK" || HERO_OK=0
UDOR=$(python3 "$ROD/tools/sikkerhedschefen/tjek_oprydning.py" 2>&1 | grep -a "SELE OPRYDNING"); echo "${UDOR:-SELE OPRYDNING FEJL: ingen maaling}" | cut -c1-400
echo "$UDOR" | grep -q "SELE OPRYDNING OK" || HERO_OK=0
# RYDBESKYT (Le Chef 17/12: morgentjekket kørte ikke kl. 06.31 — engangsoprydningen 16/12 fjernede ~/Energida-sikkerhedstjek med git worktree remove): oprydningens vurder() beholder altid morgentjekkets mappe, også som ren, gammel worktree uden lås; en almindelig gammel kopi kan stadig fjernes. Faldt på 3780, består med værnet.
UDRB=$(python3 "$ROD/tools/sikkerhedschefen/test_ryd_beskyttet.py" 2>&1 | grep -a "SELE RYDBESKYT"); echo "${UDRB:-SELE RYDBESKYT FEJL: ingen maaling}" | cut -c1-400
echo "$UDRB" | grep -q "SELE RYDBESKYT OK" || HERO_OK=0
# BRIEFENS FLISER LIGGER IKKE OVEN PAA HINANDEN PAA TELEFONEN (fejltraaden 16/12, loefte 36 i morgentjekket 15/12 og 16/12: »brief: Planlagt ← DIV.b3-trin-tlf mb-flise«).
# Baandet over briefen blev frosset til 247 px med !important af reglen »en lang hero vokser aldrig op i Tilbage«, foer statuslinjen var tegnet; kortet blev 306 hoejt, og Fakta-flisen
# laa oven paa »Planlagt«. Loefte 36 kørte kun om morgenen, så porten saa det ikke. Her koeres det samme tjek (tjek_usynlig.py) paa briefen ved 390.
# Modproevet: faldt paa 3745 (2ee217ce), bestaar med rettelsen i markbaandTegn (briefKort).
UDBL=$(CHROME="$C" python3 "$ROD/tools/sikkerhedschefen/tjek_usynlig.py" --bred 390 brief 2>&1 | grep -a "Intet lag")
if echo "$UDBL" | grep -q "^BESTÅET"; then echo "SELE BRIEFLAAG OK: intet ligger oven på teksten i briefen ved 390"
else echo "SELE BRIEFLAAG FEJL: ${UDBL:-ingen maaling}" | cut -c1-400; HERO_OK=0; fi
# POPDAEK (fejltraaden 17/12, morgentjekket 17/12: loefte 30 »bs_indbakke: Pin siden paa Hjem ← DIV#skDaek.vis« ved 390). Et sideskift, der holdes over 900 ms, daekkes
# med vilje af loaderen (#skDaek), til den nye side er klar; popup-driveren ventede kun 600 ms og trykkede ind i daekket paa en presset maskine. Driveren venter nu, til holdet
# er sluppet (hoejst 12 s). Modproeve: langsomt skift (2,5 s) melder intet lag, en haengende loader meldes stadig. Faldt paa 3780 (1 knap under loaderen), bestaar med ventetiden.
UDPD=$(CHROME="$C" python3 "$ROD/tools/sikkerhedschefen/test_popup_daek.py" 2>&1 | grep -a "SELE POPDAEK"); echo "${UDPD:-SELE POPDAEK FEJL: ingen maaling}" | cut -c1-400
echo "$UDPD" | grep -q "SELE POPDAEK OK" || HERO_OK=0
# 1:1-KONTROLLEN (Ida 7/12: »hvordan kan det ske vi ikke har en sådan fast kontrol??? Det skal vi have OMGÅENDE det har jeg da bedt om FLERE gange«):
# intet nummer kommer gennem porten uden en kontrolrapport for NETOP det nummer: tools/designlaas/kontrol/<nummer>.md. Rapporten laves af UX-politiet
# (det byggede paa 390 og 1440 holdt op mod den godkendte tegning) og skal have linjen »UDGAVE <nummer>« og en linje, der begynder med »1:1-KONTROL:«.
# Porten kan se, at rapporten findes og hoerer til nummeret; den kan ikke selv se, om en side ligner sin tegning — det goer UX-politiet.
KV=$(grep -o 'const APP_VERSION = "[0-9]*"' "$ROD/index.html" | grep -o '[0-9][0-9]*')
KF="$ROD/tools/designlaas/kontrol/$KV.md"
if [ -n "$KV" ] && [ -f "$KF" ] && grep -q "^UDGAVE $KV\b" "$KF" && grep -q "^1:1-KONTROL:" "$KF"; then echo "SELE KONTROL OK: 1:1-rapporten for $KV findes ($(grep -m1 '^1:1-KONTROL:' "$KF" | cut -c1-160))"
else echo "SELE KONTROL FEJL: ingen 1:1-rapport for udgave ${KV:-?} (tools/designlaas/kontrol/${KV:-?}.md med »UDGAVE ${KV:-?}« og »1:1-KONTROL:«)"; HERO_OK=0; fi
# kravene til 1:1-rapporten (UDLÆGNINGSREGLEN, Ida 21/12 »Ja, sådan« pkt. 4: »En anden tråd kontrollerer 1:1 med billeder og målte tal«): fra 3920 skal rapporten have
# KONTROLLERET AF (en anden tråd), MÅLT-linjer med tal på 390 og 1440, BILLEDER eller INGEN SYNLIG ÆNDRING, TIDLIGERE FEJL og IKKE MÅLT (tools/designlaas/kontrol_krav.py).
# Spærre: faldt på en rapport med kun de to gamle linjer, består på en fuld rapport (prøvet i udgaven, der indførte den).
UDKK=$(python3 "$ROD/tools/designlaas/kontrol_krav.py" "$KF" "${KV:-0}" 2>&1); echo "${UDKK:-SELE KONTROLKRAV FEJL: ingen maaling}" | cut -c1-300
echo "$UDKK" | grep -q "SELE KONTROLKRAV OK" || HERO_OK=0
# NEDBRUDSPORTEN (Ida 1/12: »aldrig nedbrud« — Ny chefs bevis: iPhonen dræbte appen to gange, fordi Inspiration lagde 163 Instagram-indlejringer ind, og 3492-porten
# kunne ikke se det, fordi den maalte med tomme data). tools/nedbrud/nedbrud.py koerer kundeappen som en telefon i RIGTIG tid med to store datasaet (486 idéer · 175 opslag,
# begge med 165 Instagram/TikTok-inspirationer) gennem Forside → Idébanken → idé → Kalenderen → Story → opslag, to gange, og maaler den nye udgave mod origin/produktion
# paa samme maskine: hoejst 2 rammer og intet udefra uden tryk · intet nedbrud · hukommelse ≤ 450 MB og runde 2 ≤ runde 1 + 30 MB · intet tryk over 500 ms (Macen)
# og ruten hoejst 10 % langsommere · ro 4,5 sek. efter hvert tryk. Kalibreret 1/12: v3491 STOPPES (166 rammer, 165 hentninger udefra), v3493 og v3494 bestaar.
# Paa GitHub (Node 20) koeres den med --experimental-websocket; den springes ALDRIG over.
UDNB=$(CHROME="$C" python3 "$ROD/tools/nedbrud/nedbrud.py" "$ROD" ${NEDBRUD_UD:+--ud "$NEDBRUD_UD"} 2>&1)
echo "$UDNB"
echo "$UDNB" | grep -q "^NEDBRUD OK" || HERO_OK=0
[ -n "${GITHUB_STEP_SUMMARY:-}" ] && { echo "## Nedbrudsporten"; echo "$UDNB" | grep -a "^NEDBRUD OK\|^NEDBRUD FEJL\|^NEDBRUD FUND" | head -20 | sed 's/^/- /'; } >> "$GITHUB_STEP_SUMMARY"
[ "$STREG_OK" = "1" ] && [ "$PLUS_OK" = "1" ] && [ "$DAEK_OK" = "1" ] && [ "$HERO_OK" = "1" ] && [ "$MAAL_OK" = "1" ] && [ "$REGLER_OK" = "1" ] && echo "$UDG" | grep -q "SELE GENSTART OK" && echo "$UD0" | grep -q "SELE POPUP-KILDE OK" && echo "$UDIJ" | grep -q "SELE INDBAKKEJA OK" && echo "$UD" | grep -q "SELE LAAS OK" && echo "$UD2" | grep -q "SELE SIDER OK" && echo "$UD4" | grep -q "SELE SIDER OK" && echo "$UD5" | grep -q "SELE BUD OK" && echo "$UD6" | grep -q "SELE BUD OK" && [ "$UX_OK" = "1" ] && [ "$BS_OK" = "1" ] && echo "$UD3" | grep -q "SELE BRIEF OK" && exit 0
echo "SELE LAAS FEJL: maalingen sagde ikke OK"; exit 1
