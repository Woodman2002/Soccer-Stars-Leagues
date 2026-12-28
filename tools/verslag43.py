"""Render one portable report. Inputs are the audit tables and test logs, never live state."""
import csv, json, statistics, gzip, hashlib, subprocess, re, sys, html
from pathlib import Path
src=Path(sys.argv[1] if len(sys.argv)>1 else 'dist/sim-23901-20')
root=Path(sys.argv[2] if len(sys.argv)>2 else '../Onderzoek-2.43')
data=root/'data'
logs=root/'controles'
out=root.parent/'Soccer-Stars-Leagues-2.43-Onderzoek.html'
def load(name):
    with (data/(name+'.csv')).open(encoding='utf-8-sig') as f:
        return list(csv.DictReader(f,delimiter=';'))
def snap(y):
    with gzip.open(src/f'season-{y}-opening.json.gz','rt') as f:
        return json.load(f)
def num(x):
    if not x:return None
    if re.fullmatch(r'-?\d+',x):return int(x)
    if re.fullmatch(r'-?\d+,\d+',x):return float(x.replace(',','.'))
    return x
def nf(x):
    if x is None:return '–'
    if isinstance(x,str):return x
    if isinstance(x,float):return f'{x:.2f}'.replace('.',',')
    return f'{x:,}'.replace(',','.')
def md(title,rows):
    return '|'+title+'|\n'+'|---'*len(title.split('|'))+'|\n'+''.join('| '+' | '.join(nf(x) for x in r)+' |\n' for r in rows)+'\n'
def fmt(name):
    # The source links via the archive index. The assembled HTML has its own chapter anchors.
    return Path('docs','archief',name+'-2.43.md').read_text().replace('](leeswijzer-2.43.md#','](#')
def mean(xs):
    a=[v for v in xs if v is not None]
    return statistics.mean(a) if a else None

clubs={r['id']:r for r in load('loopbanen')}
fin=load('financien')
n=max(int(r['S']) for r in fin)
assert len(clubs)==272
depth={(r['S'],r['id']):r for r in load('bezetting') if r['moment']=='slot'}
worlds=load('spelers43-verdeling')
def players(y,kind):
    return next(t for t in worlds if int(t['opening'])==y and t['groep']==kind)
games=[json.loads((src/f'season-{y}.json').read_text()) for y in range(1,n+1)]
lines=[json.loads(x) for x in (logs/'sim.jsonl').read_text().splitlines() if x.strip()]
start=lines[0]
complete=[r for r in lines if r.get('finished')][:n]
assert len(complete)==n and start['seed']==23901 and start['perHalf']==20
tests=(logs/'fulltest.log').read_text()
nt=re.search(r'ℹ pass (\d+)',tests)
np=re.search(r'Ran (\d+) tests',tests)
hashes={line.split()[1]:line.split()[0] for line in (logs/'sha.txt').read_text().splitlines()}
assert start['build']==hashes['dist/site/world/game-worker.js'] and start['roundBuild']==hashes['dist/site/world/game-round.js']
for f,h in hashes.items():
    if Path(f).is_file():assert hashlib.sha256(Path(f).read_bytes()).hexdigest()==h,f
for i,r in enumerate(complete,1):
    assert r['year']==i and r['nextYear']==i+1 and r['afterValid'] and r['valid']
    assert r['issues']==0 and r['lineups']['missing']==0 and r['unexplained42']==0
    assert games[i-1]['matches']['perHalf']==20 and games[i-1]['matches']['missing']==0
    assert games[i-1]['build']==start['build'] and snap(i+1)['build']==start['build']
    assert r['clubBooks']==r['clubs']
    assert r['lineups']['recorded']+r['lineups']['forfeits']+games[i-1]['matches']['byType'].get('intl',0)==r['games']
    assert not r['cash']['issues'],r['cash']['issues'][:4]
if n==10:
    assert nt and np and 'ℹ fail 0' in tests and 'ℹ skipped 0' in tests
    assert len(complete)==10 and lines[-1]['nextYear']==11
    assert all(f'status=0' in s for s in (logs/'extra.log').read_text().splitlines() if ' status=' in s)
    assert 'OK 2.42' in (logs/'upgrade.log').read_text()
    restored=json.loads((logs/'archive10.log').read_text().splitlines()[0])
    assert restored['summary'][:3]==[11,0,10] and restored['rejected']
    assert 'OK geïmporteerd en tweemaal offline geopend' in (logs/'backup43.log').read_text()
    assert start['build']==snap(1)['build']
register={c:dict(naam=r['club'],land=r['land'],vijf=[num(r['S'+str(y)]) for y in range(1,n+2)],rows=[]) for c,r in clubs.items()}
for t in fin:
    d=depth[t['S'],t['id']]
    item={key:num(value) for key,value in t.items() if key not in ('id','club','land')}
    item['basis']=num(d['basis'])
    item['bank']=num(d['bank2'])
    register[t['id']]['rows'].append(item)
assert all(len(t['rows'])==n for t in register.values())
small=[r for r in clubs.values() if num(r['S1'])<55]
healthy=[r for r in small if r['uitspraken']=='0']
full=[r for r in healthy if int(r['slotbezetting'])>=8]
declined=[r for r in small if (num(r['verschil']) or 0)<0]
failures=[r for r in fin if r['dag']]
without=[r for r in fin if not int(r['duels'])]
fixed=sorted(clubs.values(),key=lambda x:-num(x['S1']))[:10]
best=sorted(clubs.values(),key=lambda x:-(num(x['S'+str(n+1)]) or 0))[:10]
def top(rs):return mean(num(x['S'+str(n+1)]) for x in rs)
def avg(rs):return mean(num(x['verschil']) for x in rs)
def breakdown(rs):
    ds=[num(x['verschil']) for x in rs if x['verschil']]
    return f"{sum(v>0 for v in ds)} omhoog, {ds.count(0)} gelijk, {sum(v<0 for v in ds)} omlaag en {len(rs)-len(ds)} onvolledig"
def plus(rs):
    a=[num(x['verschil']) for x in rs if x['verschil']]
    return f"{sum(d>0 for d in a)} van {len(a)}"
head='Eindoordeel' if n==10 else f'Tussenstand na {n} seizoen(en)'
intro=f"""# {head} over 2.43

**Een oude faillissementsuitspraak blokkeert na een geldige doorstart de scouting en verlengingen niet meer.** Voor de inschrijving zie je nu hoe een vijfde speler de begroting verandert. In deze wereld volgden {len(failures)} uitspraken, waarvan {sum(int(x['vanaf'])>0 for x in failures)} herhalingen. Het financiële risico blijft groot als een club haar programma mist. De startgroep van 39 kleine clubs laat in deze carrière het volgende zien, gemeten aan de beste vijf in eigendom. {breakdown(small).capitalize()}. Bij de tien sterkste clubs van de eerste opening ligt het gemiddelde nu op {nf(top(fixed))}. De actuele top tien komt uit op {nf(top(best))}.

Als eigenaar houd je de eindbeslissing over nieuwe contracten en transfers, behalve waar je daar zelf een geldig mandaat voor geeft. Een speler kan weigeren. Verplichtingen en een actuele maatregel blijven gelden. De geteste menselijke en computerrollen delen de financiële, contractuele en sportieve beslisregels. De zoekwijze en het initiatief verschillen. Volledige gelijkwaardigheid in elke combinatie is niet bewezen.

**Wat je kunt controleren.** Bekijk [de 49 bestaande functies en beslispunten](#behoud), zoek een club in het [clubregister](#register) of ga naar [de 123 controles](#controle). De 19 oudere uitspraken zijn herkenbaar gescheiden van deze meting. De oorspronkelijke AE-beslisbestanden en de twee losse patchvoorstellen ontbraken.
"""
audited=json.loads((data/'uitslagen43.json').read_text())
awards=[(g['year'],f) for g in audited for f in g['forfeits']]
assert len(awards)==sum(g['matches']['forfeits'] for g in games)
measures=[(sum(r['games'] for r in complete)-len(awards),'gespeelde wedstrijden'),(len(fin),'clubseizoenen'),(len(failures),'faillissementen'),(len(without),'zonder gespeeld duel')]
intro+='\n<div class="metrics">'+''.join(f'<div><b>{nf(v)}</b>{label}</div>' for v,label in measures)+'</div>\n'
compare=f"""# Wat verandert er ten opzichte van AE?

De directe referentie is 2.42AE. De oudere cijfers komen uit de overdracht. Het eindpunt ligt bij de opening van seizoen {n+1}. Gelijke startwaarde betekent niet dat dezelfde speler dezelfde offerte ontving nadat een eerder besluit veranderde.

"""+md('Grootheid|AE|2.43',[
    ['Uitspraken',19,len(failures)],['Verschillende clubs met uitspraak',17,len(set(r['id'] for r in failures))],
    ['Herhalingen',2,sum(int(x['vanaf'])>0 for x in failures)],['Geen duel',20,len(without)],
    ['Geen duel en dat jaar failliet',17,sum(bool(x['dag']) for x in without)],
    ['Vaste 39, gemiddelde mutatie',1.81,avg(small)],['Kleine dalers',11,len(declined)],
    ['Kleine dalers met uitspraak',9,sum(int(t['uitspraken'])>0 for t in declined)],
    ['Klein, zonder uitspraak, minstens acht eigen, gestegen','20 van 21',plus(full)],
    ['Oorspronkelijke top tien',89.60,top(fixed)],['Actuele top tien',91.42,top(best)],
    ['Beste vijftig in wereldgroep',92.26,players(n+1,'Wereld')['beste vijftig'] if 'beste vijftig' in players(n+1,'Wereld') else list(players(n+1,'Wereld').values())[-1]],
    ['Extern in dienst',651,players(n+1,'Extern')['aantal']],['Wereldgroep 95+',8,players(n+1,'Wereld')['95+']]])
compare+=f"""
## De kleine clubs zonder uitspraak

Voor alle vergelijkbare clubs zonder uitspraak uit de vaste 39 stijgen er {plus(healthy)}. Gemiddeld is de verandering {nf(avg(healthy))}. Beperkt tot minstens acht eigen spelers bij het einde stijgen er {plus(full)}, met gemiddelde {nf(avg(full))}. De selectie op bezetting achteraf laat juist een deel van het risico weg. Kijk daarom ook naar de volledige groep, de bank zonder huur, de weggevallen vijftallen en de ontwikkeling vóór een eventuele uitspraak. Zonder faillissement is bovendien geen garantie voor financiële gezondheid.

## Oudere onderzoeken

In het onderzoek van 2.41 was de gerapporteerde mutatie van de kleine clubs +10,07. Er waren elf onvolledige oorspronkelijke vijftallen aan het eind, tegen 23 in 2.42A en {sum(not r['S'+str(n+1)] for r in clubs.values())} nu. De oudere rapportage over 2.42A noemde 6.316 afgelopen huurcontracten, 39,1% van de basisplaatsen voor huurspelers en 45,5% bij de oorspronkelijke D4. Van 7.198 vergelijkbare verlengingen daalde 4.033 keer het vaste salaris. De marktbijlage onderscheidt ondertekeningen, terugkeer, inzet en tekengeld.

De drempels hieronder tonen ook de kleinere meetgroep. Die bestaat uit de clubs in de acht landen en de vrije markt. De externe werkgevers staan in de wereldgroep. Door de veranderde startmarkt is de oude verzameling personen niet exact dezelfde. Een overstap naar de acht landen kan het aantal binnen die groep doen toenemen zonder enige verbetering van de speler.

"""+md('Rating|2.42A begin|2.42A eind|2.43 kleiner begin|Kleiner eind|Wereld begin|Wereld eind',[
    [k,a,b,*[players(y,t)[k] for t in ('Acht landen en vrij','Wereld') for y in (1,n+1)]] for k,a,b in
    [('70+',731,1167),('80+',224,339),('85+',83,133),('90+',37,43),('93+',22,16),('95+',11,5)]])
registertext="""# Clubregister

Kies een club en desgewenst één seizoen. Een streepje betekent dat de waarneming ontbreekt of de betreffende toets niet plaatsvond. De grafiek toont altijd de volledige carrière. Alle geldbedragen zijn euro’s.

<div class="filters"><select id="club" aria-label="Kies club"></select><select id="year" aria-label="Kies seizoen"><option value="">Alle seizoenen</option></select></div>
<div id="detail"></div>
<noscript>De interactieve clubkeuze vraagt JavaScript. Alle cijfers staan ook in de CSV-bestanden van de onderzoeksmap.</noscript>
"""
technical=f"""# Versie, meetmethode en controles

De werkmap was `/workspace/Soccer-Stars-Leagues`. De GitHub-bron is Woodman2002/Soccer-Stars-Leagues op main bij `e653bd94fbc897fd7470ec72a15bf99ad95e792a`. De versietekst en VERSION van die commit zijn 2.42. De naam AE komt uit de overdracht. Na ophalen was de lokale uitgangscommit identiek. De opvolger heeft versie 2.43.

## Eén doorlopende carrière

Het onderzoeksprogramma opent PSV als c0 met startwaarde 23901 en laat de kalender zonder handmatige ingrepen doorgaan. Deze bestuurderspositie kan ook perioden zonder eigen transferinitiatief opleveren. De spelcode bepaalt de reacties. De interne stand 20 geeft via `durationFor(20)` 240 seconden reguliere speeltijd, dus 120 per helft en 28.800 stappen van de wedstrijdklok. De vier workers voeren onafhankelijke duels uit. Verlenging en strafschoppen volgen de gewone regels. De eerste kandidaat met ZIP-hash `fdb48c7fb067614bce40f5cbda4992e671368de3eddd033181979911e79cc000` is tijdens S2 gestopt wegens het aangetoonde effect van geschatte startminuten op de wedstrijdkeuze. Alle onderstaande seizoenen gebruiken de herbouwde versie.

"""+md('S|Uitslagen|Gespeeld|Clubduels gespeeld|Reglementair club|Interland gespeeld|Reglementair interland|Zonder score|Boeken|Controleerbaar|Transfernetto €|Buitenland €|Rest €|Geldig voor en na',[
    [r['year'],r['games'],r['games']-g['matches']['forfeits'],r['lineups']['recorded'],r['lineups']['forfeits'],
     g['matches']['byType'].get('intl',0)-g['matches']['forfeits']+r['lineups']['forfeits'],
     g['matches']['forfeits']-r['lineups']['forfeits'],g['matches']['missing'],
     r['clubBooks'],r['cash']['checked'],round(r['transferDifference']*1000),round(r['externalNet42']*1000),round(r['unexplained42']*1000),
     'Ja' if r['afterValid'] and r['valid'] else 'Nee'] for r,g in zip(complete,games)])
technical+=f"""
De tabel telt elke geplande uitslag eenmaal, ook als het reglement de uitslag bepaalt. Een duel met geregistreerde opstellingen bevat beide teams. Verslagen van clubs en interlands hebben een andere dekking. De controle vergelijkt de balans per club met de opening en de geldstromen. Het gezamenlijke verschil na externe betalingen is apart getoetst. Een sluitende totaalsom kan twee tegengestelde boekingsfouten verbergen. Daarom blijven ook transacties, termijnen, dossiers en de gerichte tweezijdige betaalproeven beschikbaar.

## Korte proeven en bediening

De volledige releasecontrole omvat {np[1] if np else 'nog lopende'} Python-tests en {nt[1] if nt else 'nog lopende'} geslaagde speltests. De distributiecontrole leest 535 bestanden waarvan 533 in de offline-installatie. De browserproeven omvatten drie schermgroottes, spelregels, strafschoppen, oefening, carrière, eigen competitie, landentoernooi, export en import, herstart en een subpad. De mobiele en offlineproeven gebruiken Chromium met aanraakemulatie. Zij zeggen niets definitiefs over een specifieke telefoon of iOS.

Bij de eerste kandidaat miste Chromium na een snelle sleepbeweging één toets op Ongedaan. De complete herhaling en tien extra bewegingen op dezelfde kandidaat slaagden. De bediening van de tactiekeditor is niet gewijzigd. De oude installatie is op dezelfde oorsprong in twee vensters naar de opvolger bijgewerkt. Ook PSV en Magdeburg zijn vanuit een oudere opslag offline gecontroleerd op planning, inschrijving en betaaldagen.

## Spelstand van de elfde opening

De bewaarde loopbaan begint op 5 juli van S11 als vrije trainer. Op het beginscherm kies je **Opgeslagen → Back-up importeren** en selecteer je het bestand met de uitgang `.json.gz`. De aparte carrière bevat alle tien seizoenen. In Chromium zijn de oorspronkelijke wereld, de import, het herladen en de nieuwe export per gegevensgroep vergeleken. Ook een ongeldige tweede import met een dubbele speler is geweigerd. Trainerstotalen, seizoensfilters, werkgevers en saldo zijn apart nagegaan. De geleverde back-up is daarna via het gewone bestandsscherm op 390 × 844 pixels zonder netwerk geïmporteerd en tweemaal geopend, met een herstart ertussen.

## SHA-256 van de gecontroleerde bestanden

"""+md('Bestand|SHA-256',[[f.split('/')[-1],'\x60'+h+'\x60'] for f,h in hashes.items()])
technical+="""
Het spelarchief bevat de uit te pakken site met index.html in de hoofdmap. De meetgegevens blijven buiten de mobiele installatie. Het onderzoeksdossier bevat de CSV-tabellen en logboeken. Meetwereld, Beslisgegevens en Herstelpunten zijn afzonderlijke archieven met de jaaropeningen, gebeurtenissen en volledige toestanden. De overdracht in de bron vermeldt de commando’s. Bedragen in de ruwe wereldbestanden staan veelal in duizenden euro’s. De rapporttabellen geven euro’s tenzij anders vermeld.
"""
technical+=f"""
## Controle van de uitslagen

De gecombineerde korte uitslagen en volledige wedstrijdverslagen uit de bewaarde carrière zijn opnieuw geteld. Per seizoen zijn de aantallen per toernooitype en de frequenties van alle scores vergeleken met de laatste wedstrijddag. In totaal waren er {nf(sum(r['games'] for r in complete))} uitslagen. Daaronder waren {len(awards)} reglementaire beslissingen, waarvan {sum(f['type']=='intl' for y,f in awards)} bij landen. Bij ieder afzonderlijk geval klopt de toegewezen score en bleef ten minste één partij onder vijf beschikbare spelers. Een later tekort kan ontstaan na eerdere toelating. De wedstrijdregel levert geen tijdelijke vervanger.
"""
if awards:
    technical+=md('S|Dag|Competitie|Thuis|Uit|Spelers|Besluit',[[y,f['day'],f['code'],
       clubs.get(f['h'],{}).get('club',f['h']),clubs.get(f['a'],{}).get('club',f['a']),
       ' / '.join(map(str,f['forfeit14']['available'])),f['forfeit14']['reason']] for y,f in awards])
def result(file):
    return (data/(file+'43.md')).read_text()
check=fmt('controle')
check=check.replace('## Uitgangspunt en zeggenschap','''<div class="filters"><label for="status">Eindstatus</label><select id="status"><option value="">Alle statussen</option></select><strong id="teller"></strong></div>

## Uitgangspunt en zeggenschap''')
chapters=[
 ('oordeel','Conclusie',intro),('behoud','49 onderdelen',fmt('behoud')),
 ('gelijkheid','Wie beslist?',fmt('gelijkheid')),('vergelijking','Verschil met AE',compare),
 ('register','Clubregister',registertext),('financieel','Financiële bijlage',result('financieel')),
 ('referentie','19 uitspraken van AE',result('ae')),('doorstart','Doorstart',fmt('doorstart')),
 ('budget','Betaaldagen',fmt('budget')),('planning','Contractplanning',fmt('planning')),
 ('inschrijving','Laatste inschrijfdag',fmt('inschrijving')),('indeling','Sanctie en indeling',fmt('indeling')),
 ('clubs','Clubontwikkeling',result('clubs')),('casussen','Clubverhalen',result('casussen')),
 ('spelers','Spelers en talent',result('spelers')),('markt','Transfermarkt',result('markt')),
 ('competities','Landen en Europa',result('competities')),('berekeningen','Rekenregels',fmt('berekeningen')),
 ('vrijheid','Sportieve vrijheid',fmt('vrijheid')),('techniek','Technische controle',technical),
 ('praktijk','Twintig praktijkproeven',fmt('praktijk')),('controle','123 controlepunten',check)]
if n==10:
    chapters.insert(4,('duiding','Wat de cijfers zeggen',fmt('uitkomsten')))
elif (data/'duiding43.md').exists():
    chapters.insert(4,('duiding','Wat de cijfers zeggen',result('duiding')))
parts=[]
links=[]
def render(section,source):
    # Source paths point to the matching checkout in the source bundle.
    # Do not generate offline links to absent sibling pages.
    source=re.sub(r'\[([^\]]+)\]\((?!#)[^\)]+\)',r'\1',source)
    if section=='behoud':
        lines=[]
        for line in source.splitlines():
            if line.startswith('| 1.'):
                title=line.split('|')[1].strip()
                item=title.split()[0]
                # Follow the same numbering as the user's preservation table.
                topics=('spelers clubs spelers spelers spelers spelers berekeningen vrijheid '
                        'spelers spelers planning planning planning gelijkheid markt spelers '
                        'markt markt markt markt budget markt budget budget markt planning '
                        'gelijkheid indeling berekeningen techniek techniek').split()
                dest=topics[int(item[-2:])-1] if item.startswith('1.5.') else f"stap{58+int(item[-2:]):03}"
                line=line.replace(title,f'[{title}](#{dest})',1)
            lines.append(line)
        source='\n'.join(lines)
    value=subprocess.run(['pandoc','-f','gfm','-t','html5','--wrap=none','--no-highlight'],input=source,text=True,check=True,capture_output=True).stdout
    value=re.sub(r'<colgroup>.*?</colgroup>','',value,flags=re.S)
    value=re.sub(r'(<h[1-6]) id="[^"]+"',r'\1',value)
    if section=='controle':
        value=re.sub(r'<tr[^>]*>\s*<td>(\d{3})</td>',r'<tr id="stap\1"><td>\1</td>',value)
    value=value.replace('<table>','<div class="scroll" tabindex="0"><table>').replace('</table>','</table></div>')
    return value
for i,(anchor,title,source) in enumerate(chapters,1):
    label=f'{i:02d}'
    links.append(f'<a href="#{anchor}"><small>{label}</small>{title}</a>')
    parts.append(f'<article id="{anchor}" data-name="{title}"><small>{label} &nbsp; / &nbsp; {title}</small>'+render(anchor,source)+'</article>')
body=Path('tools/verslag43.html').read_text()
body=body.replace('%%NAV%%',''.join(links)).replace('%%MAIN%%','\n'.join(parts))
body=body.replace('%%DATA%%',json.dumps(register,ensure_ascii=False,separators=(',',':')).replace('<','\\u003c'))
assert len(re.findall(r'<td>\d{3}</td>',parts[-1]))==123
ids=set(re.findall(r'id="([^"]+)"',body.split('<script')[0]))
assert all(a in ids for a in re.findall(r'href="#([^"]+)"',body.split('<script')[0]))
assert len([i for i in ids if re.fullmatch('stap[0-9]{3}',i)])==123
out.write_text(body)
print(out,n,len(register),len(fin),len(body))
