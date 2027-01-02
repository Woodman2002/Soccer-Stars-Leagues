"""Verbind de laatste beoordelingen van vertrekkers aan de speler, club en afloop."""
from collections import Counter
import csv
from pathlib import Path
import gzip
import json
import sys
import re
from krimp49 import census, content


def index(src,ledger):
    snaps=list(map(json.loads, (ledger/'register121.jsonl').read_text().splitlines()))
    retired=set()
    rows={}
    assert len(snaps)==21 and all(q['valid'] for q in snaps)
    for y in range(1,11):
        a,b=snaps[2*y-1:2*y+1]
        assert [a['year'],a['day'],b['year'],b['day']]==[y,172,y+1,0]
        report=content(src,y,'players')
        last=census(report,a,retired)
        opening=content(src,y+1,'opening')
        then=census(opening,b,retired)
        active={p['id']:p for p in report['rows'] if p['status']=='active'}
        for f in opening['freeRegistration42']:
            pid=f['id']
            if pid not in active:
                continue
            p=active[pid]
            _,_,t,owner,term=last[pid]
            employer=owner or t
            q=f['previous']
            assert q['club']==employer and f['since']==y==q['year'] and then[pid][1]=='vrij'
            key=(y,employer,pid)
            assert key not in rows
            rows[key]=dict(S=y,id=employer,club=report['teams'][employer]['name'],speler=pid,naam=p['name'],
                 registratie=t,slotduur=term,slotverzoek=p.get('request'),afloop=q['exit42'])
        assert sum(yr==y for yr,_,_ in rows)==sum(then[pid][1]=='vrij' for pid in active)
        print(y,len(rows),flush=True)
    with (ledger/'registraties.csv').open(encoding='utf-8-sig',newline='') as f:
        scopes={(int(q['S']),q['id'],q['speler']):q['groep'] for q in csv.DictReader(f,delimiter=';')
                if q['overgang'] in ('vrij','vrij_lopend')}
    assert scopes.keys()<=rows.keys()
    for key,q in rows.items():
        q['groep']=scopes.get(key,'')
    return rows


def captures(src,rows):
    assigned=set()
    for y in range(1,11):
        with gzip.open(src/f'continuity-{y}.jsonl.gz','rb') as f:
            clubs=set()
            for line in f:
                if b'"before-close"' not in line[:55]:
                    continue
                yr,day,stage,t,*_=r=json.loads(line)
                if yr!=y or stage!='before-close':
                    continue
                assert day==172 and t not in clubs
                clubs.add(t)
                for pid,rating,term,week,owner,fit,cause,status,state in r[21]:
                    key=(yr,owner or t,pid)
                    if key not in rows:
                        continue
                    assert key not in assigned
                    assigned.add(key)
                    q=rows[key]
                    assert q['registratie']==t and q['slotduur']==term
                    q.update(slotstatus=status,slotreden=cause,stemming=state)
            assert len(clubs)==272
    assert assigned==rows.keys()


def read(src,rows):
    ids={pid.encode() for _,_,pid in rows}
    keys=re.compile(rb'^\{"year":(\d+),"day":(\d+),"event":"(retention|renewal|signed)","club":"([^"]+)","player":"([^"]+)"')
    for s in range(1,12):
        with gzip.open(src/f'season-{s}-events.jsonl.gz','rb') as f:
            for line in f:
                title=line[:70]
                if not any(x in title for x in (b'"retention"',b'"renewal"',b'"signed"')):
                    continue
                m=keys.match(line)
                assert m,line[:150]
                if m[5] not in ids:
                    continue
                key=(int(m[1]),m[4].decode(),m[5].decode())
                if key not in rows:
                    continue
                q=rows[key]
                e=json.loads(line)
                name=e['event']
                day=e['day']
                if name=='signed':
                    q['tekening']=day
                    q['contract']=e['years']
                elif name=='retention':
                    q['wegingen']=q.get('wegingen',0)+1
                    q['behoud']=q.get('behoud',0)+int(bool(e['retain']))
                    q.update(weging=day,verzoek=e.get('request'),reden=e.get('cause'),status=e.get('status'),
                             exit=e['exit'],behouden=e['retain'],alternatief=e['bridge'],belofte=e.get('promise'))
                else:
                    q['ronden']=q.get('ronden',0)+1
                    q['mogelijk']=q.get('mogelijk',0)+int(e['accepted'])
                    q.update(overleg=day,plan=e['accepted'],review={k:v for k,v in e['review'].items() if k!='variants44'})
        print('gebeurtenissen',s,flush=True)


def final_activity(row):
    """Bewaar een nieuw verzoek, een andere grond en werkelijk herstel afzonderlijk."""
    outcome,reason,close='','',False
    for kind,text in row['berichten']:
        if kind=='Prijs':
            continue
        if kind=='Vertrekwens afgerond' and text=='Vertrokken bij de club':
            assert not close
            close=True
            continue
        # Nieuwe of onbekende overgangen vragen opnieuw lezing van het dossier.
        assert not outcome and not close
        outcome={'Vertrekwens':'nieuw','Afspraak gemist':'gewijzigd',
                 'Vertrekwens afgerond':'opgelost'}[kind]
        reason=text
    return outcome,reason,int(close)


def decision(q):
    if 'weging' not in q:
        return None
    if q['behouden']:
        assert not q['exit'] and not q['alternatief']
        return 'behoud'
    if q['alternatief']:
        assert q['exit']
        return 'voorwaardelijk'
    return 'vertrek' if q['exit'] else 'vrijgeven'


def combine(rows,messages):
    data=[]
    for z in messages:
        key=(z['S'],z['club'],z['speler'])
        q=rows.pop(key)
        for a,b in (('naam','naam'),('afloop','afloop'),('t','registratie'),
                    ('status','slotstatus'),('reden','slotreden'),('verzoek','slotverzoek')):
            assert q[b]==z.get(a),(key,a,b)
        assert q['slotduur']==1 or q['afloop']=='insolvent'
        assert (q.get('weging')==172)==(q['slotduur']==1)
        assert (q.get('overleg')==172)==(q['slotduur']==1 and decision(q) in ('behoud','voorwaardelijk'))
        assert q.get('overleg')!=172 or q['plan'] is False
        change,cause,closed=final_activity(z)
        audit=q.get('review',{})
        candidate=audit.get('cheapest',{})
        events=('exit','refused','negotiation','signing','policy','funding')
        assert audit.keys()<={'offers','cheapest',*events,*(k+'Reason' for k in events)}
        offered=sum(audit.get(k,0) for k in events[2:])
        if q.get('overleg')==172:
            assert offered==audit.get('offers',0)
        data.append({
            **{k:q[k] for k in ('S','id','club','speler','naam','groep','slotduur','afloop')},
            'tekendag':q.get('tekening'),'tekenduur':q.get('contract'),
            'wegingen':q.get('wegingen',0),'keer_behoud':q.get('behoud',0),'laatste_dag':q.get('weging'),
            'afweging':decision(q),'verzoek':q.get('verzoek'),'status':q.get('status'),
            'reden':q.get('reden'),'belofte':q.get('belofte'),'planronden':q.get('ronden',0),
            'plannen':q.get('mogelijk',0),'laatste_ronde':q.get('overleg'),'plan':q.get('plan'),
            'bereid':audit.get('offers',0) if 'overleg' in q else None,
            **{k:audit.get(k,0) if 'overleg' in q else None for k in events},
            **{k+'_grond':audit.get(k+'Reason') for k in ('exit','refused','funding')},
            'looptijd':candidate.get('years'),'rol':candidate.get('role'),
            'week_euro':round(candidate['weekly']*1000) if candidate else None,
            'eenmalig_euro':round(candidate['fee']*1000) if candidate else None,
            **{k:q[k] for k in ('slotverzoek','slotstatus','slotreden')},
            'geen_verlenging':z.get('zonder'),'gesteld_S':(z.get('gesteld') or [None,None])[0],
            'gesteld_dag':(z.get('gesteld') or [None,None])[1],
            'afgesloten_S':(z.get('gesloten') or [None,None])[0],
            'afgesloten_dag':(z.get('gesloten') or [None,None])[1],
            'bij_afrekening':change,'melding':cause,'afgesloten_bij_vertrek':closed
        })
    assert not rows,'Niet alle spelers hebben een tweede waarneming'
    return sorted(data,key=lambda q:(q['S'],int(q['id'][1:]),q['speler']))


def main():
    src,events,out=map(Path,sys.argv[1:])
    ledger=Path(__file__).resolve().parents[1]/'docs/meting-3.0/overgang'
    rows=index(src,ledger)
    captures(src,rows)
    read(src,rows)
    with events.open(encoding='utf-8') as f:
        summary=combine(rows,map(json.loads,f))
    with out.open('x',encoding='utf-8-sig',newline='') as f:
        csvfile=csv.DictWriter(f,fieldnames=list(summary[0]),delimiter=';',lineterminator='\n')
        csvfile.writeheader()
        csvfile.writerows(summary)
    print(Counter(q['afloop'] for q in summary))


if __name__=='__main__':
    main()
