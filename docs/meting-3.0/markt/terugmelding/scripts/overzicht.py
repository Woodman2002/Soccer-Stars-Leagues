"""Publiceer alleen onafhankelijk getoetste reeksen. De eerste twee zomers uit 2.41 hebben transactievergelijking."""
import json,gzip,sys,csv
from pathlib import Path
src=Path('bewijs')
def read(kind):
    return [json.loads(line)for line in (src/(kind+'.jsonl')).read_text().splitlines()if line.strip()]
def compact(v):return json.loads(gzip.decompress((src/(v+'-detail.json.gz')).read_bytes()))
a241=read('uitslag241');other=json.loads((src/'uitslag.json').read_text())
names={'v241s1':'2.41 · jaar 1','v241s2':'2.41 · jaar 2','6ec28b8':'2.42 · eerste proef','a654648':'2.42 · hertest','2b79a90':'2.42H','3715973':'2.42O','e653bd9':'2.42AE'}
rows={r['v']:r for r in a241[:-1]+other}
def parse(name):
    fields={}
    for line in (src/name).read_text().splitlines():
        p=line.split(' ',1)
        fields[p[0]]=json.loads(p[1])
    return fields
upper=parse('definities.txt')
fields=['openingsgroep','getekend','volger','eerderDanKeuze','uitgenodigdLater','naUitnodigingOnderzocht','anderBod','geldig','snel']
report=['# Van belangstelling naar een bod','',
'In opdracht 12-29 gaat het om 69 van 76 spelers met andere belangstelling en 58 ondertekeningen op dezelfde dag zonder tweede bod. De afzonderlijke namen en het onderzochte tijdvak bij die 76 ontbreken. We kunnen daarom de oorspronkelijke uitspraken nog niet op persoonsniveau bevestigen.','',
'Voor elke vergelijking hieronder volgen we iedereen die bij de jaaropening vrij is tot het eerste contract uiterlijk op dag 26. De vaste startwaarde is 23901 met twintig beurten per helft. De uiteindelijke werkgever telt nooit mee als andere club. Dezelfde speler kan terugkomen bij verschillende spelversies. Tel de rijen daarom niet bij elkaar op.','',
'| Proef | Vrij | Getekend | Andere volger | Al vóór tekendag | Uitnodiging later | Daarna voorwaarden bekeken | Ander bod | Ander bod geldig | Snel |',
'| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |']
for v in ('v241s1','v241s2'):
    source={r['id']:r for r in json.loads((src/(v+'.json')).read_text())['players']if 'signed'in r}
    decisions=read('geduld241'+(''if v.endswith('1')else's2'))
    assert len(source)==len(decisions) and set(source)=={p['id']for p in decisions}
    for p in decisions:
        trace=source[p['id']]
        first=next(e for e in trace['events']if e['k']=='b')
        assert [p['first'],p['club'],p['hold']]==[first['d'],first['c'],first['held']]
        assert p['live']==len(set(first['live'])-{first['c']})
        assert p['wait']==(p['patience']*p['ambition']*(p['live']+1)>=.55)
        assert p['hold']==(p['wait']and p['first']!=26)
assert sum(row['deals']for row in read('meet241'))==994
assert len([x for x in (src/'afwijkingen.txt').read_text().splitlines()if x.endswith(' afgewezen')])==8
pending=[]
allSigner=[]
for v,n in names.items():
    r=rows[v]
    if not r.get('vergelijking',True):
        pending.append(n)
        continue
    report.append('| '+n+' | '+' | '.join(str(r[k])for k in fields)+' |')
    assert upper[v]['getekend']==r['getekend'] and upper[v]['eersteBodZonderAndereIndiener']==r['snel']
    people=compact(v)if not v.startswith('v241')else [d for d in compact('v241')if d['seizoen']==int(v[-1])]
    assert len(people)==r['getekend']
    for k in fields[2:-1]:assert sum(bool(p['links'][k])for p in people)==r[k]
    for p in people:
        allSigner.append([n,v,p['id'],p['naam'],p['club'],p['ploeg'],p['eerste'],p['tekendag'],*[len(p['links'][k])for k in fields[2:-1]],int(p['snelleKeuze'])])
report+=['',
'Een uitnodiging is een vermelding in de lijst voor heroverweging op een latere dag dan het eerste voorstel. Een uitnodiging bevat geen geheim loonbod. Een losse contractberekening is nog geen ingediend bod. Een ingediend bod kan voor de keuze afvallen. Snel betekent hier dat de speler op de eerste bieddag tekende zonder dat een tweede club een voorstel had ingediend. In de eerste twee jaren van 2.41 en de eerste 2.42-proef bestond de extra terugmelding aan volgers nog niet.','',
'## Wat verandert bij een ruimere definitie?','',
'Als we de dag van het winnende voorstel nemen en alleen nog een tweede geldig bod als concurrentie tellen, komen er in 2.41 samen '+str(upper['v241s1']['winnendBodZonderAndereGeldige']+upper['v241s2']['winnendBodZonderAndereGeldige'])+' snelle ondertekeningen uit. De strikte telling is '+str(a241[-1]['snel'])+'. Dit zijn twee metingen van dezelfde 77 personen. Beide blijven onder de gevraagde 58.']
if pending:report+=['','De onafhankelijke vergelijking voor '+', '.join(pending)+' loopt nog. Deze resultaten staan daarom nog niet in de tabel.']
else:
    m=max(upper[k]['winnendBodZonderAndereGeldige']for k in names if not k.startswith('v241'))
    assert m<58
    report+=['','In de vijf afzonderlijke 2.42-versies blijft ook de ruimere telling per eerste zomer onder de gevraagde 58. Het hoogste aantal is '+str(m)+'. Zelfs een kleinere selectie uit zo’n venster kan de 58 onder dezelfde tijdsdefinitie dus niet verklaren. Dat sluit een andere periode of andere proef niet uit.']
report+=['','## Hoe deze cijfers zijn gecontroleerd','',
'Voor 2.41 zijn alle 994 transactieregels van beide zomers in de oorspronkelijke volgorde vergeleken met de seizoenregisters. Daarnaast zijn alle 77 beslissingen over wachten doorgerekend met de toenmalige persoonlijke afweging. Bij elke getoonde 2.42-versie zijn de volledige werelden met en zonder meelezen gelijk bij aanvang, op dag 14 en op dag 27. De aparte bestandstoets wijst acht opzettelijk veranderde kopieën af, waaronder een verzonnen bieder en een verwisselde werkgever.','',
'Het bestand [personen.csv](tabellen/personen.csv) noemt de individuele uitkomsten. De kolommen vanaf Volgers tot en met Geldige andere bieders tellen per speler hoeveel verschillende andere clubs de desbetreffende stap bereikten. De laatste kolom is 1 bij een snelle ondertekening en anders 0. De volledige dossiers, meetwijze en scripts blijven apart beschikbaar.']
(src/'controle.md').write_text('\n'.join(report)+'\n')
with (src/'personen.csv').open('w',encoding='utf-8-sig',newline='')as f:
    writer=csv.writer(f,delimiter=';',lineterminator='\n')
    writer.writerow(['Proef','Bron','Speler-ID','Speler','Club-ID','Nieuwe club','Eerste bieddag','Tekendag','Volgers','Vóór tekendag','Uitgenodigd na eerste bieddag','Daarna voorwaarden bekeken','Andere bieders','Geldige andere bieders','Snel'])
    writer.writerows(allSigner)
print(len(allSigner),'dossiers',len(pending),'niet opgenomen reeksen')
