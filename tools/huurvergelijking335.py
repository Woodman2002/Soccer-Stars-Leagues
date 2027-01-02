"""Vergelijk eerste twee jaren, laat verschillende startwaarden en versies apart."""
import csv
import json
from collections import Counter
from pathlib import Path
import sys

def read(folder,name,delimiter=';'):
    with (folder/(name+'.csv')).open() as f:
        return list(csv.DictReader(f,delimiter=delimiter))

def compare(main,control,extras=()):
    meta=lambda d:json.loads((d/'bron.json').read_text())
    m=meta(main)
    assert m['seed']==23901 and m['years']>=2 and meta(control)['years']==2
    raw=read(control,'vergelijking')
    assert [r['proef'] for r in raw]==['gewoon']*2+['zonder samenwerking']*2
    assert [int(r['jaar']) for r in raw]==[1,2,1,2]
    assert len(extras) in (0,2)
    result=[]
    for i,folder in enumerate((main,control,*extras)):
        src=meta(folder)
        assert src['build']==m['build'] and src['seed']==[23901,23901,717,8921][i]
        assert i==0 or src['years']==2
        clubs=read(folder,'huurclubs')
        yearly=read(folder,'huurspreiding')
        market=read(folder,'markt')
        pairs=read(folder,'clubbanden')
        deals=read(folder,'afspraken',',')
        for year in (1,2):
            def when(rows):return [r for r in rows if int(r['jaar'])==year]
            a,=when(yearly)
            b,=when(market)
            links,=when(pairs)
            bids=when(deals)
            teams=when(clubs)
            assert len(teams)==len({r['id'] for r in teams})==272
            active=Counter(r['club'] for r in bids)
            assert all(active[t['id']]==int(t['huur']) for t in teams)
            assert len(bids)==int(a['volledige_zomer'])==int(b['huur_dag27'])
            assert int(links['met_huur_dag27'])<=int(a['bij_partner'])
            if i==1:assert int(links['paren'])==int(a['bij_partner'])==0
            if i<2:
                baseline=raw[i*2+year-1]
                assert all(baseline[k]==v for k,v in a.items())
                assert all(baseline[k]==b[k] for k in ['minuten','huurminuten'])
            used=sum(float(r['minuten']) for r in bids)
            available=sum(float(r['inzetbaar']) for r in bids)
            unplayed=[r for r in bids if float(r['inzetbaar']) and not float(r['minuten'])]
            assert len(unplayed)==int(a['ongebruikt'])
            promised=[r for r in bids if float(r['doel'] or 0)>0]
            assert int(a['gemist'])==sum(r['gemist']=='1' for r in promised)
            result.append(dict(
                bron=['Gewoon','Zonder partner','Gewoon','Gewoon'][i],start=src['seed'],jaar=year,
                nul=272-len(active),een=int(a['een']),twee=int(a['twee']),drie=int(a['drie']),
                vier=int(a['vier_plus']),hoogste=max(active.values(),default=0),totaal=len(bids),
                partner=int(a['bij_partner']),gelegenheid=round(available,6),benut=round(used,6),
                minuten=float(b['minuten']),gehuurd=float(b['huurminuten']),beloften=len(promised),
                gemist=int(a['gemist']),geen_beurt=len(unplayed),geen_duel=int(a['nooit_inzetbaar']),
                helft=int(a['minstens_halve_selectie']),krap=int(a['eigen_terug_krap'])))
    return m['build'],result

def write(main,control,extras):
    build,rows=compare(main,control,extras)
    assert all(sum(x[k] for k in ['nul','een','twee','drie','vier'])==272 for x in rows)
    def pct(a,b):
        return (f'{100*a/b:.2f}%'.replace('.',',') if b else '–')
    lines=['# Hoeveel clubs huren spelers?',
        '',f'Beide carrières met startwaarde 23901 gebruiken rekenkern `{build[:8]}`. De beginsituatie is vergeleken met de volledige geëxporteerde spelwereld, de selecties en de markt. Alleen het aangaan van officiële samenwerkingen is in de tweede carrière uitgeschakeld. Gewone gesprekken, wederzijdse ervaringen en huur blijven mogelijk.',
        '','## Na de eerste en tweede zomer','',
        'Elke regel bevat 272 clubs. De kolommen 0 tot en met 4+ tellen clubs. De laatste twee kolommen tellen spelers. Een speler van een partner is op dag 27 gehuurd van een club die op die dag partner is. De samenwerking kan ook na de ondertekening zijn begonnen.',
        '','| Reeks | Start | Jaar | 0 | 1 | 2 | 3 | 4+ | Meeste | Gehuurd | Van partner |',
        '|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|']
    for x in rows:lines.append('| {bron} | {start} | {jaar} | {nul} | {een} | {twee} | {drie} | {vier} | {hoogste} | {totaal} | {partner} |'.format(**x))
    lines+=['','## Speeltijd en terugkeer','',
        'Het aandeel betreft alle gespeelde minuten in het hele seizoen. Benut geeft voor de spelers van dag 27 aan welk deel van hun beschikbare minuten ze speelden. Nul minuten telt alleen inzetbare huurlingen. Bij gemiste doelen staat ook het aantal afspraken met een speeldoel. Krap telt huurclubs die bij de volgende opening vóór de eerste marktdag minder dan zeven spelers overhielden.',
        '','| Reeks | Start | Jaar | Aandeel | Benut | Nul minuten | Gemiste doelen | Minstens de helft gehuurd | Krap |',
        '|---|---:|---:|---:|---:|---:|---:|---:|---:|']
    for x in rows:
        lines.append('| {bron} | {start} | {jaar} | {deel} | {gebruik} | {geen_beurt} | {gemist}/{beloften} | {helft} | {krap} |'.format(
            **x,deel=pct(x['gehuurd'],x['minuten']),gebruik=pct(x['benut'],x['gelegenheid'])))
    lines+=['','## Wat zegt deze vergelijking?','']
    for a,b in zip(rows[:2],rows[2:4]):
        lines.append(f"In seizoen {a['jaar']} telde de gewone wereld {a['totaal']} spelers na de zomer, de wereld zonder partnerschappen {b['totaal']}. Het aandeel in de speelminuten was respectievelijk {pct(a['gehuurd'],a['minuten'])} en {pct(b['gehuurd'],b['minuten'])}.")
        lines.append('')
    lines+=['Vanaf het eerste afwijkende besluit kunnen ook de speelminuten, kas, opstellingen en resultaten veranderen. Het verschil tussen deze twee werelden zegt daardoor weinig over het gevolg van één afzonderlijk aanbod. Een huurling met weinig minuten kan nuttig zijn als reserve. Om een specifieke overeenkomst te beoordelen moeten ook de kosten, alternatieven en afspraken worden meegewogen.']
    if extras:lines+=['','De twee aanvullende startwaarden laten zien hoe de gewone carrière bij een andere beginwereld verloopt. Ze zijn geen herhaling van de proef zonder partnerschappen.']
    (control/'README.md').write_text('\n'.join(lines)+'\n')
    with (control/'twee-zomers.csv').open('w') as f:
        csvout=csv.DictWriter(f,rows[0],delimiter=';',lineterminator='\n')
        csvout.writeheader()
        csvout.writerows(rows)
    print(build[:8],len(rows),'clubjaren',272*len(rows))

if __name__=='__main__':
    main,control,*extras=map(Path,sys.argv[1:])
    write(main,control,extras)
