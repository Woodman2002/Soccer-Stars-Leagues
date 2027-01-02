"""Controleer uitslagen en werkgevers opnieuw uit de geschiedenis en de meetreeksen per kalenderjaar."""
from collections import Counter
import gzip
import json
from pathlib import Path
import sys
from clubroutes327 import readings, save
from huurjaren49 import run as loans


def load(path):
    return json.loads(path.read_text())


def check_results(h, stats, clubs, penalty):
    """Eén uitslag per team/dag. Een terugtrekking schrapt alleen de stand."""
    y, allteams, games = h['year'], h['clubs'], h['results']
    assert len(games)==stats['games'] and Counter(g[5] for g in games)==stats['byType']
    assert Counter(f'{g[2]}-{g[3]}' for g in games)==stats['scores']
    assert sum(g[2]+g[3] for g in games)==stats['recordedGoals']+stats['awardedGoals']
    withdrawn={k:t['withdrawn'] for k,t in allteams.items() if t.get('withdrawn') is not None}
    decisions,points,pairs=Counter(),Counter(),Counter()
    occupied=set()
    goals=void=0
    for a,b,x,z,d,kind,code,stage,*extra in games:
        assert a!=b and type(d)==int and 0<=d<=172
        assert all(type(v)==int and v>=0 for v in (x,z))
        for k in (a,b):
            assert (k,d) not in occupied,(y,k,d,'dubbel geboekt')
            occupied.add((k,d))
            if kind=='intl':
                assert k not in clubs
            else:
                assert k in clubs
                if kind!='friendly':
                    assert k in allteams and not allteams[k].get('unregistered'),(y,k,d)
                    if k in withdrawn:
                        assert d<=withdrawn[k]
        f=extra[2] if len(extra)>2 else None
        if f is not None:
            decisions[kind]+=1
            goals+=x+z
            available=f['available']
            assert len(available)==2 and all(type(v)==int and v>=0 for v in available)
            absent=[v<5 for v in available]
            assert any(absent) and absent==f['absent'] and f['double'] is all(absent)
            assert not extra[1] and [x,z]==f['score'] and f['reason'] and kind!='friendly'
            if all(absent):
                assert [x,z]==[0,0] and f['winner'] in [None,0,1]
                if kind=='league':
                    assert f['winner'] is None
            else:
                assert [x,z]==([0,3] if absent[0] else [3,0])
                assert f['winner']==int(absent[0])
            penalty.append(dict(jaar=y,dag=d,type=kind,thuis=a,uit=b,score=f'{x}-{z}',
                inzetbaar_thuis=available[0],inzetbaar_uit=available[1],dubbel=int(f['double']),reden=f['reason']))
        if kind!='league':
            continue
        if a in withdrawn or b in withdrawn:
            # licence.js markeert oude duels withdrawn22. Die vlag zit niet
            # in compactResult. Herleid de schrapping via het jaarboek.
            void+=1
            continue
        for k in (a,b):
            assert code==clubs[k]['country']+'/'+str(allteams[k]['d']-1)
        pairs[a,b]+=1
        if not (f and f['double']):
            points[a]+=3 if x>z else int(x==z)
            points[b]+=3 if z>x else int(x==z)
    counts=sum(decisions.values())
    assert counts==stats['forfeits'] and goals==stats['awardedGoals']
    assert stats['withStats']==len(games)-counts
    if 'motor' in h:
        assert h['motor']==stats['withStats']
    places={}
    for k,t in allteams.items():
        if not t.get('p'):
            assert t.get('unregistered') or k in withdrawn
            continue
        assert k not in withdrawn and not t.get('unregistered')
        assert 1<=t['d']<=5 and t['staff']==4
        key=(clubs[k]['country'],t['d'])
        places.setdefault(key,{})[k]=t['p']
        if t['d']<=4:
            p=t['points']
            assert p['earned']==points[k] and p['total']==p['earned']-p['deducted'],(y,k,p,points[k])
    assert len({c for c,d in places if d==1})==len({v['country'] for v in clubs.values()})
    for (country,d),group in places.items():
        assert sorted(group.values())==list(range(1,1+len(group))), (y,country,d)
        if d<=4:
            for a in group:
                for b in group:
                    if a!=b:
                        assert pairs[a,b]==1,(y,a,b,pairs[a,b])
    intl=stats['byType'].get('intl',0)-decisions['intl']
    return dict(internationaal=intl,reglementair=counts,clubduels=len(games)-intl-counts,
                reglementair_interland=decisions['intl'],geschrapt_voor_stand=void,
                met_statistieken=stats['withStats'])


def check_books(h, books):
    """Koppel elke historische geldregel afzonderlijk, ook bij uitval."""
    assert not h['clubs'].keys() & h['other'].keys()
    for k,book in books.items():
        ledger=book['ledger']
        memo=h['other'][k] if k in h['other'] else h['clubs'][k]['money']
        assert not book['difference'] and not ledger['other'] and ledger['year']==h['year']
        assert abs(book['opening']-ledger['closing'])<0.00051
        fields=['closing','payroll','europe','sales','signings','rescue','investor']
        assert len(memo)==len(fields)
        for key,value in zip(fields,memo):
            assert abs((ledger.get(key) or 0)-(value or 0))<0.00051, (h['year'],k,key,value,ledger.get(key))


def check_external(year, start, following, books):
    """Het kassaldo na de eerste verlengingen kan al van het eindsaldo afwijken."""
    euros=lambda n:round(1000*n)
    previous={t['id']:t for t in start}
    assert len(previous)==len(start)==len(following)==87
    assert previous.keys()=={t['id'] for t in following}
    total=renewals=0
    for t in following:
        k=t['id']
        r=t['last']
        old=previous[k]
        assert r['year']==year and r['opening']==(old['cash'] if year==1 else old['last']['closing'])
        gross=sum(euros(r[a]) for a in ('opening','receipts','proceeds'))
        costs=sum(euros(r[a]) for a in ('fees','payroll','teaching','scouts'))
        assert gross-costs==euros(r['closing']),(year,k,gross,costs,r['closing'])
        total+=euros(r['proceeds'])
        renewals+=t['cash']!=r['closing']
    domestic=sum(euros(r['ledger'].get('sales',0))-euros(r['ledger'].get('signings',0))
                 for r in books.values())
    assert domestic+total==0,(year,'externe handel',domestic,total)
    return dict(externe_boeken=len(following),extern_tegenboek_euro=total,
                extern_gewijzigd_bij_opening=renewals)


def check_coaches(snapshot):
    """Een trainer kan op één peildag niet twee werkgevers of ook de vrije markt hebben."""
    active=[t['coach'] for t in snapshot['clubs'].values() if t.get('coach')]
    free=[t['id'] for t in snapshot['coaches']]
    assert all(active+free) and len(active)+len(free)==len(set(active+free))
    return len(active)


def run(root, hist, out):
    if not __debug__:
        raise RuntimeError('Geen -O bij de controles.')
    out.mkdir(exist_ok=True,parents=True)
    data = load(hist)
    assert type(data['seed']) is int and data.get('ingreep') in (None,'zonder-tips','zonder-partners')
    build=data['build']
    assert [h['year'] for h in data['years']]==list(range(1,data['year']))
    assert data['year']<=11
    rows=[]
    dates=[]
    penalty=[]
    roster=[]
    def read(y,tag):
        return readings(root,y,tag,build,data['seed'])
    def opening(y):
        o=read(y,'opening')
        people=set()
        def add(i):
            assert i and i not in people
            people.add(i)
        clubs=o['clubs']
        assert len(clubs)==272
        assert set(Counter(t['country'] for t in clubs.values()).values())=={34}
        head=check_coaches(o)
        for t in clubs.values():
            for p in t['roster']:
                assert not p.get('owner')
                add(p['id'])
        for k in ('academy42','freeRegistration42','external42'):
            for p in o[k]:
                add(p['id'])
        employers={p['id'] for p in o['externalEconomy42']}
        assert len(employers)==len(o['externalEconomy42'])==87
        assert all(p['club'] in employers and not p.get('owner') for p in o['external42'])
        assert all(p['club'] in clubs for p in o['academy42'])
        assert Counter(p['id'] for p in o['freeRegistration42'])==Counter(p[0] for p in o['free'])
        roster.append(dict(jaar=y,clubs=len(clubs),prof=sum(len(t['roster']) for t in clubs.values()),
            clubtrainers=head,
            interim=sum(t['interim'] for t in clubs.values()),vrije_trainers=len(o['coaches']),
            jeugd=len(o['academy42']),vrij=len(o['freeRegistration42']),extern=len(o['external42']),werkgevers=len(employers),
            spelers=len(people),bytes=load(root/f'{y}-0-opslag.json')['bytes']))
        return clubs,employers,o['externalEconomy42']
    clubs,ext,start=opening(1)
    for h in data['years']:
        y=h['year']
        summary=load(root/f'season-{y}.json')
        stats=summary['matches']
        tech=summary['technical']
        assert tech['valid'] and not tech['nonfinite'] and not tech['problems'] and not tech['clock']['errors']
        assert stats['perHalf']==20 and summary['seed']==data['seed'] and summary['build']==build
        assert summary['day']==172 and summary['finished'] and not stats['missing']
        control=load(root/f'{y}-controle.json')
        assert control['seed']==data['seed'] and control.get('ingreep')==data.get('ingreep')
        assert control['year']==y and control['build']==build and control['net']==control['outside'] and not control['difference']
        assert not control['issues'] and control['books']==control['checked']==272
        assert control['estates']==len(h['estates'])
        money=read(y,'cash')
        assert money['checked']==272 and not money['issues']
        before=read(y,'players')
        ids=set()
        for p in before['rows']+before['external42']:
            assert p['id'] not in ids
            ids.add(p['id'])
            if p['status']=='free':
                assert not p.get('team')
            elif p['status'] in ['external','externalAcademy']:
                assert p['team'] in ext
            else:
                assert p['status'] in ['active','academy'] and p['team'] in clubs
            if p.get('owner'):
                assert p['status'] in ['external','active'] and p['owner']!=p['team']
                assert p['owner'] in clubs or p['owner'] in ext
        allteams=h['clubs']
        nextclubs,follow,following=opening(y+1)
        assert follow==ext and clubs.keys()==nextclubs.keys()==money['clubs'].keys()==allteams.keys()|h['other'].keys()
        check_books(h,money['clubs'])
        accounts=check_external(y,start,following,money['clubs'])
        totals=check_results(h,stats,clubs,penalty)
        games=h['results']
        ranked=sum(bool(t.get('p')) for t in allteams.values())
        checkpoints=[read(y,tag) for tag in ('deadline','after-window','last-match')]
        assert [x['day'] for x in checkpoints]==[17,27,172]
        staff=[check_coaches(x) for x in checkpoints]
        after=checkpoints[1]['clubs']
        assert after.keys()==clubs.keys()
        for k,t in allteams.items():
            if t.get('p'):
                assert t['d']==after[k]['division'],(y,k,t['d'],after[k]['division'])
        if y>1:
            prior=data['years'][y-2]['clubs']
            for k,t in prior.items():
                assert t['n']==after[k]['division'],(y,k,t['n'],after[k]['division'])
        checks=sorted([load(f) for f in root.glob(f'{y}-*-opslag.json')], key=lambda v:v['day'])
        assert [x['day'] for x in checks]==[0,17,19,27,41,55,69,83,97,111,125,139,153,164,172]
        assert checks[0]['day']==0 and checks[-1]['finished'] and checks[-1]['games']==len(games)
        for t in checks:
            assert all(t[k]==control[k] for k in ('seed','build','ui','round','node'))
            assert t.get('ingreep')==control.get('ingreep')
            assert t['year']==y and t['bytes']>0 and len(t['gameHash'])==64
            dates.append(dict(jaar=y,dag=t['day'],uitslagen=t['games'],bytes=t['bytes'],sha256=t['gameHash']))
        rows.append(dict(jaar=y,clubs=ranked,zonder_klassering=272-ranked,uitslagen=len(games),
           **totals,**accounts,trainers_dag17=staff[0],trainers_dag27=staff[1],trainers_slot=staff[2],
           failliet=len(h['estates']),boeken=control['books'],geldverschil=control['difference'],
           extern_euro=control['outside'],klok=tech['clock']['compared'],bytes_slot=checks[-1]['bytes'],
           bytes_opening=roster[-1]['bytes']))
        clubs,start=nextclubs,following
    if not rows:
        raise ValueError('Er is nog geen afgesloten jaar.')
    save(out/'seizoenen.csv',rows)
    save(out/'openingen.csv',roster)
    save(out/'omvang.csv',dates)
    if penalty:
        save(out/'verstek.csv',penalty)
    loans(root,out)
    print(rows[-1])


if __name__=='__main__':
    run(*map(Path,sys.argv[1:]))
