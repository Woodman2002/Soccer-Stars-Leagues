"""Controleer alle op dag 27 actieve huurspelers. Leest alleen bestaande metingen.
python3 vervolg339.py ../slot337 ../slot339 [--csv]
Optioneel per reeks @jaar-dag om een tussentijdse meting te herhalen.
"""
import csv, gzip, json, sys
from collections import Counter, defaultdict
from decimal import Decimal
from pathlib import Path
from math import isclose

sys.dont_write_bytecode=True
# Hergebruik uitsluitend de bestaande bepaling van inzetbaarheid bij uitval.
for parent in (Path.cwd(),*Path(__file__).resolve().parents):
    root=parent/'Soccer-Stars-Leagues' if (parent/'Soccer-Stars-Leagues').is_dir() else parent
    if (root/'tools/huurbezetting333.py').is_file():
        sys.path.insert(0,str(root/'tools'))
        break
from huurbezetting333 import chance

def read(f):
    with gzip.open(f) as stream:return json.load(stream)

def close(x,y):
    return isclose(float(x),float(y),abs_tol=1e-6,rel_tol=0)

def decimal(n):return Decimal(str(n))
def pct(m,a):return round(100*float(m)/float(a),3) if a else None

def result(m,a,goal,complete):
    if not goal:return 'geen'
    if m is None or a is None:return 'onbekend'
    if not complete:return 'open'
    if not a:return 'geen kans'
    return 'gemist' if decimal(m)*100<decimal(a)*goal else 'gehaald'

def follow(event,live,history,goal,m,a,done):
    # De bevestiging vóór de eerste kans is geen tweede toezegging.
    pledge=history[-1][1].get('promise')
    promised=event[6][5] if event else pledge[2] if pledge else 0
    rounded=event[6][6] if event else None
    d=dict(vervolgdoel=promised or None,eerst_gezien=None,oud_gespeeld=None,oud_inzetbaar=None,
           na_gespeeld=None,na_inzetbaar=None,na_pct=None,afgerond_in_log=rounded,vervolg='geen')
    if pledge and pledge[2]==promised:
        old,base,number=pledge
        d.update(eerst_gezien=next(day for day,r in history if r.get('promise')==pledge),
                 oud_gespeeld=old,oud_inzetbaar=base)
    if not event and not live:return dict(d,vervolg='onbekende afloop')
    if not promised:return d
    if not pledge or pledge[2]!=promised:
        d['vervolg']='alleen afgerond' if rounded is not None else 'niet waargenomen'
        return d
    played,eligible=decimal(m)-decimal(old),decimal(a)-decimal(base)
    assert 0<=played<=eligible
    if rounded is not None:assert eligible and abs(float(played/eligible)*100-rounded)<=.500001
    if live and live.get('follow') is not None:assert eligible and close(live['follow'],played/eligible)
    verdict='bevestigd' if base==0 and number==goal else result(played,eligible,number,done)
    return dict(d,na_gespeeld=played,na_inzetbaar=eligible,
                na_pct=pct(played,eligible),vervolg=verdict)

def field(root,y,src,rows):
    # Bij een lopende meting kan het slot al op schijf staan vóór het wedstrijdarchief.
    files=[root/f'{stem}.json.gz' for stem in (f'season-{y}-lineups',f'duels-{y}')]
    if not all(f.is_file() for f in files):return
    log,duels=map(read,files)
    assert all(v['build']==src['build'] and v['year']==y for v in (log,duels))
    assert log['seed']==src['seed'] and log['missing']==0 and len(log['games'])==log['recorded']
    lookup={g['id']:g for g in duels['results']}
    indexed={(r['id'],r['huurder_id'],r['eigenaar_id']):r for r in rows}
    recalls={(r['id'],r['eigenaar_id']):r for r in rows if r['reden']=='recall'}
    for r in rows:
        r.update(veld_min=0,veld_kans=0,ongebruikt=0,sterker5_bank=0)
        if r['reden']=='recall':r.update(bank_bij_terugkeer=0,min_na_terugkeer=0)
        if r['oud_inzetbaar']==0:r['stand_gelijk']=r['oud_gespeeld']==0
    for game in sorted(log['games'],key=lambda x:x['day']):
        day=game['day'];details=lookup[game['id']]
        assert [details['h'],details['a']]==[t['club'] for t in game['teams']]
        duration=120 if max(sum(q['minutes'] for q in t['entries']) for t in game['teams'])>450.0001 else 90
        for side,t in enumerate(game['teams']):
            for p in t['entries']:
                own=recalls.get((p['id'],t['club']))
                if own and day>=own['einddag'] and p['owner']==t['club']:
                    own['bank_bij_terugkeer']+=p['minutes']==0
                    own['min_na_terugkeer']+=p['minutes']
                r=indexed.get((p['id'],t['club'],p['owner']))
                if not r or day<r['start'] or r['einddag'] is not None and day>r['einddag']:continue
                eligible=chance(p,t['entries'],details,side,duration)
                r['veld_min']+=p['minutes'];r['veld_kans']+=eligible
                # Een latere belofte volgt een al geregistreerde reeks duels.
                if r['oud_inzetbaar'] is not None and close(r['veld_kans'],r['oud_inzetbaar']) and close(r['veld_min'],r['oud_gespeeld']):
                    r['stand_gelijk']=True
                if p['minutes']==0 and eligible:
                    more=sum(q['effective']>p['effective'] for q in t['entries'])
                    r['ongebruikt']+=1;r['sterker5_bank']+=more>=5
                    if r['minuten']==0:r['bankduels']+=f"{game['id']}@{day}({more}) "
    for r in rows:
        if r['beslist']:
            assert close(r['veld_min'],r['minuten']) and close(r['veld_kans'],r['inzetbaar']),r
            r['veldcontrole']='gelijk'
            if r['oud_inzetbaar'] is not None:assert r['stand_gelijk'],r
    # De latere verkoop en alle clubminuten alleen bij nul minuten onderzoeken.
    path=root/f'season-{y}-players.json.gz'
    empty={r['id']:r for r in rows if r['nul']=='ongebruikt'}
    if empty and path.is_file():
        data=read(path)
        assert (data['year'],data['seed'],data['build'])==(y,src['seed'],src['build'])
        for p in data['rows']:
            if p['id'] in empty:empty[p['id']]['alle_clubminuten']=p.get('actualClubMinutes')
        for move in data['market']:
            r=empty.get(move[2])
            if r and move[0]==y and move[1]>=r['start'] and move[7]=='Transfer':
                r['overstap']+=f"{move[4]}→{move[5]}@{move[1]} €{round(1000*move[6])} "

def season(root,steps):
    market=next(s for s in steps if s['day']==27)
    teams={t['id']:t['name'] for t in market['clubs']}
    last=steps[-1];y=market['year'];hist=defaultdict(list);closed={}
    for s in steps:
        for p in s['loans']:
            hist[p['id'],p['club'],p['owner'],p['start']].append((s['day'],p))
        for pid,e in s['settled']:
            assert e[0]==y
            to,owner=(e[3],e[5]) if e[2]=='Koopoptie' else (e[5],e[3])
            closed.setdefault((pid,to,owner,e[1]),e)
    rows=[]
    for p in market['loans']:
        pid,t,o,start=p['id'],p['club'],p['owner'],p['start']
        history=hist[pid,t,o,start]
        seen,latest=history[-1]
        event=next((v for (k,c,u,d),v in closed.items() if (k,c,u)==(pid,t,o) and d>=max(start,seen)),None)
        live=latest if not event and seen==last['day'] else None
        done=bool(event or live and last['finished'])
        if event:
            goal,m,a,change,reason=event[6][:5]
            assert m+1e-6>=latest['minutes'] and a+1e-6>=latest['available']
        else:
            goal=round(p['target']*100)
            m,a,change=(live['minutes'],live['available'],live['change']) if live else (None,None,None)
            reason='slot' if done else 'lopend' if live else 'ontbreekt'
        assert goal==round(p['target']*100)
        if live or event:assert 0<=m<=a+1e-6
        verdict=result(m,a,goal,done)
        zero=('onbekend' if not done else 'geen kans' if not a else 'ongebruikt' if not m else 'gespeeld')
        row=dict(reeks=root.name,build=market['build'],seed=market['seed'],jaar=y,peildag=last['day'],
                 id=pid,speler=p['name'],huurder_id=t,huurder=teams[t],eigenaar_id=o,eigenaar=teams.get(o,o),
                 start=start,partner_d27=p['partner'],huursom=round(p['fee']*1000),doel=goal or None,
                 beslist=done,einddag=event[1] if event else None,reden=reason,minuten=m,inzetbaar=a,pct=pct(m,a),
                 oordeel=verdict,nul=zero,groei=change,verrekening=None,boete=None,veldcontrole='ontbreekt',stand_gelijk=None,
                 veld_min=None,veld_kans=None,ongebruikt=None,sterker5_bank=None,bankduels='',
                 bank_bij_terugkeer=None,min_na_terugkeer=None,alle_clubminuten=None,overstap='')
        if event and len(event[6])>8:
            row.update(verrekening=round(1000*event[6][7]),boete=round(1000*event[6][8]))
        row.update(follow(event,live,history,goal,m,a,done))
        rows.append(row)
    if last['finished']:field(root,y,market,rows)
    return rows

def run(arg):
    name,_,stop=arg.partition('@');root=Path(name)
    cutoff=tuple(map(int,stop.split('-'))) if stop else (10**6,320)
    signature=None
    for f in sorted(root.glob('*-27.json.gz'),key=lambda f:int(f.name.split('-')[0])):
        y=int(f.name.split('-')[0])
        if (y,27)>cutoff:continue
        steps=sorted((read(g) for g in root.glob(f'{y}-*.json.gz')
                      if (y,int(g.name.split('-')[1].split('.')[0]))<=cutoff),key=lambda s:(s['day'],s['finished']))
        for step in steps:
            current=tuple(step.get(k) for k in ('seed','build','ui','round','node','ingreep'))
            signature=signature or current
            assert current==signature and step['year']==y
        last=steps[-1]
        teams={t['id'] for t in last['clubs']}
        deals={(m[2],m[5],m[4],m[1]) for step in steps for m in step['moves'] if m[5] in teams}
        rows=season(root,steps)
        cohort={(r['id'],r['huurder_id'],r['eigenaar_id'],r['start']) for r in rows}
        assert len(rows)==len(cohort) and cohort<=deals
        yield y,last,rows,len(deals-cohort)

if __name__=='__main__':
    if not __debug__:raise SystemExit('Geen -O gebruiken.')
    args=[a for a in sys.argv[1:] if a!='--csv']
    default=Path(__file__).resolve().parents[1]
    writer=None
    for arg in args or [str(default/s) for s in ('slot337','zonder337','slot339') if (default/s).is_dir()]:
        for y,last,rows,other in run(arg):
            if '--csv' in sys.argv:
                if rows and writer is None:
                    writer=csv.DictWriter(sys.stdout,rows[0].keys(),delimiter=';',lineterminator='\n');writer.writeheader()
                if writer:writer.writerows(rows)
                continue
            print(arg,last['build'][:8],last['seed'],'S',y,'dag',last['day'],'slot' if last['finished'] else 'tussenstand',
                  'huur',len(rows),'overige bewegingen',other)
            for k in ('oordeel','nul','vervolg','veldcontrole'):print(k,dict(Counter(r[k] for r in rows)))
            missed=[r for r in rows if r['oordeel']=='gemist' and r['veldcontrole']=='gelijk']
            if missed:
                print('gemist ondanks elke keer speeltijd',sum(r['ongebruikt']==0 for r in missed),
                      'ongebruikte beurten',sum(r['ongebruikt'] for r in missed),
                      'waarvan 5 sterkere',sum(r['sterker5_bank'] for r in missed))
            for r in rows:
                if r['vervolg']!='geen':
                    print(r['speler'],r['huurder'],r['reden'],'doel',r['doel'],'→',r['vervolgdoel'],
                          'voor',r['oud_gespeeld'],'/',r['oud_inzetbaar'],'na',r['na_gespeeld'],'/',r['na_inzetbaar'],
                          'log%',r['afgerond_in_log'],r['vervolg'])
                if r['nul'] in ('ongebruikt','geen kans'):
                    print(r['speler'],r['huurder'],r['reden'],r['minuten'],'/',r['inzetbaar'],'doel',r['doel'],
                          'huursom',r['huursom'],'verrekening',r['verrekening'],'boete',r['boete'],r['bankduels'],
                          'bank bij terugkeer',r['bank_bij_terugkeer'],'minuten',r['min_na_terugkeer'],r['overstap'])
