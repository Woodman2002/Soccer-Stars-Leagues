# Broncontrole van de werklijst vóór de videobeoordeling

**Alle oorspronkelijke controlepunten zijn aanwezig.** Op de lokale tak `work`, versie 3.0, was `docs/werkopdracht.md` bytegelijk aan de bewaarde stand `refs/ssl/lokaal/20261231T010915Z` (object `fd447d6d06fd451170917096843f2cd98080259e`). De lokale Git-basis was `b4d956afcf1b800042e0b48221356738945f4e1b` in Woodman2002/Soccer-Stars-Leagues. De centrale fetch valt buiten deze deelcontrole. Het rapport beschrijft deze stand vóór eventuele aanvullingen. Geen spelwijziging, nieuwe vinkjes, controles van videobeelden of releaseproef uitgevoerd.

## Volledigheid

De DOCX en de werklijst bevatten exact dezelfde reeks van 3.258 niet-lege alinea’s, inclusief tekst uit alle 50 tabellen. Voor de vergelijking zijn kopmarkeringen, witruimte, vinkjes en actuele bewijsnotities afzonderlijk behandeld. Alle 2.067 unieke Word-codes, labels, groepen en hun volgorde kloppen. De 748 nummers 001–748, 846 tweedelige numerieke codes, 9 G-regels, 16 KV-regels, 16 N-proeven, 28 X-proeven, 109 S-routes, 223 H-controles en 72 V-principes zijn aanwezig. De papieren voortgangstabellen beschrijven de oorspronkelijke aantallen. De actuele status staat op de aankruisregels.

| Bron | Getoetst | Bezig | Open | Buiten opdracht | Totaal |
| --- | ---: | ---: | ---: | ---: | ---: |
| Word-opdracht | 1.844 | 22 | 200 | 1 | 2.067 |
| Clubwissels CL-01 t/m CL-05 | 5 | 0 | 0 | 0 | 5 |
| Lijst vóór video | 1.849 | 22 | 200 | 1 | 2.072 |

Geen blokkades of open besluiten in deze telling. `664` blijft buiten opdracht volgens `37-10`. Van de 222 lopende en open controles vallen er 102 onder realisme en langetermijnonderzoek (40), 64 onder eindcontrole (41) en 56 onder andere onderwerpen. Alle negen algemene spelregels staan open.

De hoofdlijst onder `#list` in `docs/voortgang.html` bevat elke rij eenmaal, inclusief groep, code, tekst, status en toelichting. Bij een herhaling van `tools/voortgang.py` uitsluitend in het geheugen waren Markdown, bron en recente controles bytegelijk aan de bestanden. In de HTML verschilde alleen het tijdstip. De Markdown-samenvatting vermeldt 44 van 45 groepskoppen, omdat G nog geen vinkjes heeft. De slotzin “Overige punten staan open” verbergt in die samenvatting het onderscheid voor 664. De HTML toont het wel.

In `/workspace/SSL-3.0-hervatten/Broncode-3.0-werkstand.zip` staan dezelfde 2.067 oorspronkelijke labels en de aanvullende uitvoeringsinstructie. Na dat pauzepunt is onder meer `35-11` heropend voor de fysieke telefoonproef. In de recentere kopie van 30 december en de gecontroleerde stand staan ook de vijf CL-regels. Het losse importscript `/workspace/scratch/opdracht.py` zou de huidige statussen en aanvullingen overschrijven. Niet opnieuw uitvoeren.

## Aanvullingen en bewijs

De vier bestanden onder `/workspace/attachments/*/` komen op SHA-256 overeen met de geregistreerde bronnen. De DOCX staat vermeld in `docs/werkopdracht.md`, Kaatsvoetbal 17.0 b1 in `docs/onderzoek-3.0.md`, Kaatsvoetbal 18.0 b2 en de tien tips in `docs/besluiten-3.0.md`. Beide referentie-ZIP’s doorstaan de CRC-controle met respectievelijk 461 en 468 bestanden. In `/workspace/SSL-3.0-werk/oorspronkelijk/SSL-originele-bronnen.zip` komen beide historische bestanden bytegelijk overeen met de losse exemplaren. De oorspronkelijke patch na 2.42AE zit er niet bij. Dit is gedocumenteerd bij H-022 en in `docs/meting-3.0/jeugdreizen/herkomst.md`.

De aanvullende keuzes staan deels in aparte dossiers. Ze zijn geen 1-op-1 lijst van aparte vinkjes. Het volledige historische gesprek is hier niet als onafhankelijke bron gecontroleerd.

| Aanvulling | Terug te vinden in |
| --- | --- |
| Diploma zonder toegangseis en opleidingen | `docs/besluiten-3.0.md`, 285, 286, `docs/vragen.txt` |
| Schattingen, scouting en bieden zonder opdracht | 250, 14-01, 14-05, H-096, `docs/scouting-3.0.md` |
| Boaz Kuipers, Rafael Nascimento en lange namen in lijsten | `docs/bediening-vervolg-3.0.md` regels 193–206. In de testwereld diende Tunde Nwosu als alternatief voor Lennart König |
| Exacte bedragen, taal en extra contractjaren | 235, 35-10, 36-07, `docs/contractbedragen-3.0.md` |
| Faillissementen, mogelijke redding en eerdere beslismomenten | H-013 en V-1.01, beide in onderzoek |
| Kaatsvoetbal als referentie en behoud van eigen stijl | `docs/keuzes-kaatsvoetbal-3.0.md`, KV-16 open, 35-11 in onderzoek |

Er zijn 751 verschillende bewijsnotities voor 1.849 vinkjes. 442 notities horen bij één code en 309 bij samen 1.407 codes. De grootste gedeelde notitie bestrijkt 28 punten, waaronder 341–355. In `docs/accommodatie-3.0.md` staat aanvullende onderbouwing per proef. Alle vinkjes hebben tekst. Dit geeft nog geen onafhankelijke bevestiging van de werking van alle 1.849 functies op dezelfde eindversie.

- Voor 18-11 en X-01 zijn schermproeven in Chromium vastgelegd. De omschrijving “Op de telefoon” bij 27-09, S-014 en S-083 is te stellig op basis van `tests/register27.py`, `tests/krediet44.py` en `tests/licenties46.py`. Deze scripts gebruiken gesimuleerde schermformaten. Beoordeel fysieke invoer, echt spelgevoel, luisterkwaliteit en toegankelijkheid afzonderlijk bij 03-14, N-16, 38-15, 39-17 en 35-28.
- Bij 269 is de beschreven observatie beperkt tot vier jaar. Een volledige beroepsloopbaan is daarmee niet aangetoond. De gegevens bij 15-04 bestaan ook in de controleerbare bestanden `docs/meting-3.0/jeugd/{68,121}/leerlingen49.jsonl.gz`. Beide slagen voor `gzip -t`.
- Sommige bestandsnamen in de tekst beginnen met een hoofdletter waar het bestand zelf een kleine letter gebruikt. Dit speelt bij KV-09, H-067, H-P01, V-4.07 en H-025. Maak de verwijzingen bij omzetting in links exact.

## Videocriteria per hoofdonderwerp

1. Bewaar één bewerkbare werklijst. Voeg per hoofdonderwerp 01–41 een eigen open controle toe met een stabiele code zoals `VID-01`. Gebruik voor afzonderlijk herstel van aangetoonde fouten aanvullende codes die naar het betreffende onderwerp verwijzen. Behoud de oorspronkelijke 44 Word-groepen en CL. Een enkele extra controle per hoofdonderwerp brengt de totale lijst van 2.072 naar 2.113. Toon de telling van de oude opdracht en die van de aanvullingen apart.
2. Leg per onderwerp de bronopname, tijdspanne, taak, zichtbare bevinding, vergelijkbare SSL-route en besluit vast. Maak een concreet onderscheid tussen bewaren, verbeteren en ontbrekend bewijs. Bij afwezigheid van vergelijkbare beelden blijft de vraag open of wordt de reden van niet-toepasselijkheid vastgelegd. Controleer vooral de handeling en de gevolgen, inclusief fout, terugweg en herladen waar relevant. Benoem emulatie en echte toestellen apart. Deel privébeelden niet via de spelbestanden.
3. Bewaar het oorspronkelijke bewijs bij heropening. Vink een vergelijkingspunt pas af nadat de relevante taak in SSL zelf vóór en na de wijziging is beproefd. Koppel het bewijs via de bestaande nummers. Een video kan visuele gebreken tonen. De werkelijke boekingen, gelijke rechten van AI, fysica, langetermijngevolgen en opslag vragen eigen proeven.
4. Houd de oude papieren tabellen buiten de telling van de aanvullingen. `tools/voortgang.py` regels 25–33 bewaakt totalen en de 748 korte nummers. In twee proeven in het geheugen werden H-022 → H-999 en V-4.07 → V-4.99 beide ongemerkt geaccepteerd. Controleer daarom de geordende bronregels met de hieronder berekende SHA-256. Controleer daarnaast expliciet CL en alle vereiste videonummers met hun eigen groep. Maak de vaste noemer op regel 65 afhankelijk van de werkelijke lijst. Vermeld elk onderwerp, ook bij nul vinkjes.
5. Breid `tests/checklist.py` uit waar de oude telling vaststaat. Controleer dubbele, ontbrekende, hernoemde en verplaatste codes, originele omschrijvingen, statusfilters, aantallen per onderwerp en gebruik met en zonder JavaScript. Zoek een code exact in het codeveld wanneer verwijzingen in de tekst hem ook noemen. Een tweede telling in een apart document maakt hervatten onnodig foutgevoelig.

## Herhaalbare controle van de beginstand

Start in `/workspace/Soccer-Stars-Leagues` met Python 3 en de geïnstalleerde lxml. Dit leest het bestaande lokale Git-object, dus latere aanvullingen beïnvloeden deze historische controle niet. De SHA-256 over de oorspronkelijke regels in de vorm groep, tab, code, tab, label, regeleinde is `a4029ee3a122b13dd63e839e09a394f2439a0729161f6cc75ed0bf1ac99f5f1d`.

```python
from pathlib import Path
from subprocess import check_output
from zipfile import ZipFile
from collections import Counter
import hashlib, re
from lxml import etree, html

def saved(name):
    return check_output(['git', 'show', 'fd447d6d06fd451170917096843f2cd98080259e:docs/' + name]).decode()

doc = next(Path('../attachments').glob('*/SSL-Werkopdrachten-per-onderwerp.docx'))
with ZipFile(doc) as z:
    xml = etree.fromstring(z.read('word/document.xml'))
ns = xml.nsmap
w = '{' + ns['w'] + '}'
a, b, tagged, source, group = [], [], [], [], 'G'
for p in xml.findall('.//w:p', ns):
    text = ' '.join(''.join((e.text or '') if e.tag == w+'t' else
                   ' ' if e.tag in (w+'tab', w+'br') else '' for e in p.iter()).split())
    if not text:
        continue
    style = p.find('./w:pPr/w:pStyle', ns)
    if style is not None and style.get(w+'val') == 'Heading2' and re.match(r'^(\d\d|KV) ', text):
        group = text[:2]
    tag = p.find('.//w:sdtPr/w:tag', ns)
    if tag is not None:
        key = tag.get(w+'val')
        assert text.startswith('☐ '+key+' ')
        text = text[2:]
        tagged.append((group, key, text[len(key)+1:]))
    a.append(text)

group = 'G'
for line in saved('werkopdracht.md').split('## Uit het Word-document')[1].splitlines():
    if not line or line.startswith('Aanvulling van 30 december. '):
        continue
    if m := re.match(r'^### (\d\d|KV|CL) ', line):
        group = m[1]
    if m := re.fullmatch(r'- \[([ x])\] \*\*(\S+)\*\* (.+?)(?:  →  (.+?) — (.+))?', line):
        mark, key, label, status, note = m.groups()
        assert (mark == 'x') == (status == 'Getoetst')
        source.append((group, key, label, status or 'Open', note or ''))
        if group != 'CL':
            b.append(key+' '+label)
    elif line.startswith('| '):
        if not line.startswith('| ---'):
            b.extend(t.strip().replace('\\|', '|') for t in line[2:-2].split(' | ') if t.strip())
    elif not line.startswith('### CL '):
        b.append(re.sub(r'^#+ ', '', line))

assert a == b and len(a) == 3258
assert tagged == [r[:3] for r in source if r[0] != 'CL']
assert len(set(r[1] for r in source)) == len(source) == 2072
assert [r[1] for r in source if r[0] == 'CL'] == [f'CL-{i:02}' for i in range(1,6)]
ui = html.fromstring(saved('voortgang.html'))
articles = ui.xpath('//*[@id="list"]/details/section/article')
assert source == [(e.getparent().getparent().get('data-code'), e.findtext('b'),
    e.findtext('div/p'), e.get('data-state'), e.findtext('div/small') or '') for e in articles]
print(Counter(r[3] for r in source))
print(hashlib.sha256(''.join('\t'.join(r)+'\n' for r in tagged).encode()).hexdigest())
```
