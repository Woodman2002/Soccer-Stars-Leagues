"""Controleer per seizoen de huur bij de 272 clubs, de terugkeer en het geheugen van de verhuurder."""
from collections import Counter
import csv
import gzip
import json
from pathlib import Path
import sys


def read(path):
    return json.loads(gzip.decompress(path.read_bytes()))


def archive(out, name, data):
    if not data:
        return
    with (out / (name + '.csv')).open('w', encoding='utf8', newline='') as stream:
        writer = csv.DictWriter(stream, fieldnames=data[0], lineterminator='\n')
        writer.writeheader()
        writer.writerows(data)


def index(clubs):
    result = {t['id']: t for t in clubs}
    assert len(result) == len(clubs) == 272
    return result


def signatures(m):
    return tuple(m[k] for k in ('seed','build','ui','round','node'))+(m.get('ingreep'),)


def run(root, out):
    if not __debug__:
        raise RuntimeError('Draai zonder -O om alle proeven te laten lopen.')
    out.mkdir(parents=True, exist_ok=True)
    source = read(root / '1-0.json.gz')
    annual, examples, details, links, partners = [], [], [], [], []
    y = 0
    while (root / f'{y+2}-0.json.gz').is_file():
        y += 1
        rows = [read(f) for f in (root.glob(f'{y}-*.json.gz'))]
        rows.sort(key=lambda m:(m['day'],m['finished']))
        start = rows[0]
        order = [m['day'] for m in rows]
        assert start['day']==0 and order[:4]==[0,17,19,27] and rows[-1]['finished']
        final = rows[-1]
        new = read(root / f'{y+1}-0.json.gz')
        assert all(signatures(m)==signatures(source) for m in rows+[new])
        assert all(m['year']==y for m in rows) and new['year']==y+1
        assert all(a['games']<=b['games'] for a,b in zip(rows, rows[1:]))
        market = rows[3]
        teams, opening, following = map(lambda m:index(m['clubs']), [market,start,new])
        assert not start['loans'] and not new['loans']
        employee = {i:t['id'] for t in following.values() for i in t['roster']}
        assert len(employee)==sum(t['size'] for t in following.values())
        tx = {(m[2],m[4],m[5]) for m in market['moves']}
        original = {(l['id'],l['owner'],l['club']):l for l in market['loans']}
        assert len(original)==len(market['loans']) and original.keys()<=tx
        amounts = Counter(l['club'] for l in original.values())
        sample = {(l['club'],l['id']):l for l in original.values()}
        assert len(sample)==len(original)
        before = {k for k,p in start['pairs']}
        current = {k for k,p in market['pairs']}
        after = {k:p for k,p in final['pairs']}
        previous = {k:p for k,p in start['pairs']}
        partners.append(dict(jaar=y, begin=len(before), markt=len(current), einde=len(after),
            voortgezet=sum(k in after and after[k]['start']==p['start'] and after[k]['until']>p['until'] for k,p in previous.items()),
            verdwenen=len(before-after.keys()), nieuwe_paren=len(after.keys()-before),
            volgende=len(new['pairs'])))
        ended, recent, state = {}, {}, {}
        for step in rows[3:]:
            live = {(l['club'],l['id']):l for l in step['loans']}
            for i,e in step['settled']:
                k = (e[3] if e[2]=='Koopoptie' else e[5],i)
                if k in sample and e[1]>=sample[k]['start']:
                    ended.setdefault(k,e)
            for k,loan in sample.items():
                if k in ended:
                    e=ended[k]
                    target,minutes,available,change,reason,*extra=e[6]
                    date=e[1]
                    assert target==round(loan['target']*100)
                else:
                    l=live[k]
                    assert l['owner']==loan['owner'] and l['start']==loan['start']
                    target,minutes,available,change,reason,date=round(l['target']*100),l['minutes'],l['available'],l['change'],'seizoenseinde',None
                m,a=recent.get(k,(0,0))
                assert minutes>=m and available>=a and minutes<=available, (y,k,step['day'],minutes,m,available,a)
                recent[k]=(minutes,available)
                state[k]=(target,minutes,available,change,reason,date)
        cases,seen= [],Counter()
        for k,l in sample.items():
            t,i = k
            o = l['owner']
            who = employee.get(i)
            target,minutes,available,change,reason,date = state[k]
            if o in teams and available:
                seen[o,t]+=1
            cases.append(dict(jaar=y,club=t,id=i,speler=l['name'],verhuurder=o,partner_op_dag27=int(l['partner']),
                start=l['start'],huursom=int(round(l['fee']*1000)),doel=target,
                minuten=minutes,inzetbaar=available,gemist=int(target*available>minutes*100) if target and available else None,
                ratingverschil=change,eindreden=reason,afloop=date,
                vervolg='verhuurder' if who==o else 'huurder' if who==t else 'andere club' if who else 'buiten de 272',
                volgende=who))
        details.extend(cases)
        for (o,t),n in seen.items():
            prior=opening[o].get('links',{}).get(t)
            link=following[o].get('links',{}).get(t)
            delta=(link[3] if link else 0)-(prior[3] if prior else 0)
            links.append(dict(jaar=y,verhuurder=o,huurder=t,gemeten=n,verschil_aantal=delta,
                som_voor=prior[1] if prior else 0,som_na=link[1] if link else None,
                gewicht=link[2] if link else None,eerdere_ervaringen=prior[3] if prior else 0))
        for t,club in teams.items():
            assert amounts[t]==club['size']-club['own']
            if amounts[t]>=4 or club['size']<7 or following[t]['size']<7:
                examples.append(dict(jaar=y,id=t,club=club['name'],begin=opening[t]['own'],eigen=club['own'],
                    huur=amounts[t],totaal=club['size'],volgend=following[t]['own'],
                    partnerhuur=sum(c['partner_op_dag27'] for c in cases if c['club']==t),
                    gemist=sum(c['gemist']==1 for c in cases if c['club']==t)))
        summary=root / f'season-{y}.json'
        measured=json.loads(summary.read_text())['matches'] if summary.is_file() else None
        if measured:
            assert measured['games']==final['games']==measured['withStats']+measured['forfeits']
        annual.append(dict(jaar=y,uitslagen=final['games'],duels=measured['withStats'] if measured else None,
            reglementair=measured['forfeits'] if measured else None,huur=len(cases),huurvrij=272-len(amounts),
            een_tot_drie=sum(x<4 for x in amounts.values()),vier_of_meer=sum(x>=4 for x in amounts.values()),
            hoogste=max(amounts.values(),default=0),partners=sum(c['partner_op_dag27'] for c in cases),
            van_buiten=sum(c['verhuurder'] not in teams for c in cases),
            sluit_onder_zeven=sum(c['size']<7 for c in teams.values()),
            volgend_onder_zeven=sum(c['size']<7 for c in following.values()),
            doel_met_kans=sum(c['gemist'] is not None for c in cases),gemist=sum(c['gemist']==1 for c in cases),
            geen_kans=sum(not c['inzetbaar'] for c in cases),nooit_gespeeld=sum(c['inzetbaar']>0 and not c['minuten'] for c in cases),
            verhuurder=sum(c['vervolg']=='verhuurder' for c in cases),huurder=sum(c['vervolg']=='huurder' for c in cases),
            andere=sum(c['vervolg']=='andere club' for c in cases),buiten=sum(c['vervolg']=='buiten de 272' for c in cases)))
    assert y>0
    for name,data in [('jaren',annual),('selecties',examples),('afspraken',details),('ervaring',links),('partners',partners)]:
        archive(out,name,data)
    print(*signatures(source))
    print(y,'seizoenen,',len(details),'huurders,',len(links),'paren,',
          sum(row['gemeten']!=row['verschil_aantal'] for row in links),'te onderzoeken verschillen')


if __name__=='__main__':
    run(*map(Path,sys.argv[1:]))
