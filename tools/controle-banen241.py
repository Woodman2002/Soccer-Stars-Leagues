"""Vergelijk de tien afgesloten jaren van 2.41 met de oude meting en de opgeslagen registers."""
from argparse import ArgumentParser
from collections import Counter, defaultdict
from hashlib import sha256
from pathlib import Path
from subprocess import check_output
import csv
import gzip
import json

from banen241 import inspect, opening, season, totals, FIELDS

DIR=Path(__file__).resolve().parents[1]/'docs/meting-3.0/trainers/241'
REPORT='aee800d06f4dd5e24cfd02a895ad2a56fb9ed0c38d37cd1699a762dd8dfadbde'
SAMPLE=DIR/'opening11.json.gz'
if not __debug__:raise SystemExit('Voer de controle zonder -O uit.')


def read(path):
    with gzip.open(path,'rt',encoding='utf-8') as f:
        return json.load(f)


def digest(path):
    with path.open('rb') as f:
        h=sha256()
        for chunk in iter(lambda:f.read(65536),b''):h.update(chunk)
    return h.hexdigest()


def extract(raw,folder,report):
    # Parse the embedded JSON without executing JavaScript from the report.
    assert digest(report)==REPORT
    text=report.read_text(encoding='utf-8')
    assert '416 ontslagen, 184 directe overstappen en 637 tijdelijke aanstellingen' in text
    original=json.JSONDecoder().raw_decode(text.split('const data=',1)[1])[0]
    assert set(raw['clubs'])==set(original['clubs'])
    border=Path(__file__).with_name('banen241-grens.mjs')
    turn=json.loads(check_output(['node',border,folder,SAMPLE]))
    sources={'Onderzoek-2.41.html':REPORT,**turn.pop('sources')}

    def snapshot(year,what):
        name=f'season-{year}-{what}.json.gz'
        sources[name]=digest(folder/name)
        s=read(folder/name)
        assert [s['build'],s['seed'],s['year']]==[raw['version'],23901,year]
        return s

    frames=[]
    leagues=[]
    for year in range(1,12):
        for day in ([0,28] if year<=10 else [0]):
            s=snapshot(year,'after-window' if day else 'opening')
            assert s['day']==day and set(s['clubs'])==set(raw['clubs'])
            free=[c['id'] for c in s['coaches']]
            if day==0:assert len(free)==original['years'][year-1]['freeC']
            seats=[]
            for cid,t in s['clubs'].items():
                club=original['clubs'][cid]
                o=club['window' if day else 'open'][year-1]
                assert [t['name'],t['country']]==[club['name'],club['country']]
                assert [t['division'],t['coachLevel'],t['cash'],t['quality'],len(t['roster']),t['interim']]==[
                    o[k] for k in ('d','manager','cash','q','size','interim')],(year,day,cid)
                seats.append([cid,t['coach'],t['interim']])
            frames.append(dict(year=year,day=day,free=free,seats=seats))
        if year==11:break
        s=snapshot(year,'lineups')
        assert s['perHalf']==20 and s['missing']==s['forfeits']==0
        sides=[]
        for game in s['games']:
            if game['type']!='league':continue
            assert len(game['teams'])==2
            for t in game['teams']:
                assert raw['names'][t['coach']]==t['coachName']
                sides.append([game['day'],t['club'],t['coach']])
        published={cid:t['years'][year-1].get('trainers',{}) for cid,t in original['clubs'].items()}
        leagues.append(dict(year=year,sides=sides,published=published))
    return dict(sources=sources,turn=turn,frames=frames,leagues=leagues)


def verify(raw,evidence):
    assert raw['year']==10 and raw['round']=='fe68fb8fc7d97fc31bd1d31f15dd21b9670b09c715d425948c3a31f760e63b3a'
    assert digest(DIR/'opening8.json.gz')=='67095d0f7e8b3b959054212f62655de23aed7e02a4b281ac34e2845247d01b81'
    assert digest(DIR/'zeven.csv')=='ee1367a781969c1786a6195d9690afcc875781ecc43ef53ac7fa8da3e00046b3'
    old=read(DIR/'opening8.json.gz')
    assert raw['starts'][:8]==old['starts']
    assert [r for r in raw['cover'] if r[1]<=8 and (r[1]<8 or r[2]==0)]==old['cover']
    assert len(old['spells'])==1464 and len(raw['spells'])==1967
    for i,job in enumerate(old['spells']):
        assert job.items()<=raw['spells'][i].items()
    rows=inspect(raw)
    table=list(totals(raw,rows))
    for years,name in [(7,'zeven.csv'),(10,'tien.csv')]:
        with (DIR/name).open(encoding='utf-8') as f:
            data=csv.reader(f)
            assert next(data)==['jaar',*FIELDS]
            assert table[:years]==[list(map(int,r)) for r in data]

    sources=evidence['sources']
    assert sources['Onderzoek-2.41.html']==REPORT
    assert sources['voor-10-172.v8.gz']==raw['source']
    expected={f'season-{y}-{kind}.json.gz' for y in range(1,11)
              for kind in ('opening','after-window','lineups')}
    assert set(sources)==expected|{'season-11-opening.json.gz','Onderzoek-2.41.html','voor-10-172.v8.gz','after-10.v8'}
    for s in raw['starts']:
        assert s['source']==sources[f"season-{s['year']}-opening.json.gz"]

    clubs=[r for r in rows if r['type']!='bond']
    indexed=defaultdict(list)
    for r in clubs:indexed[r['c']].append(r)
    frames=evidence['frames']
    assert [(s['year'],s['day'])for s in frames]==[(y,d)for y in range(1,11)for d in [0,28]]+[(11,0)]
    markets=[]
    day28=0
    for s in frames:
        y,d=s['year'],s['day']
        # The window file is a morning snapshot, before processing day 28.
        at=opening(y)+d-(.5 if d else 0)
        if not d:assert s['seats']==raw['starts'][y-1]['open']
        assert len(s['seats'])==272 and {c for c,_,_ in s['seats']}==set(raw['clubs'])
        active={r['id'] for r in rows if r['start']<=at<r.get('end',10**6)}
        free=set(s['free'])
        assert len(free)==len(s['free']) and free.isdisjoint(active)
        for cid,coach,tmp in s['seats']:
            current=[r for r in indexed[cid] if r['start']<=at<r.get('end',10**6)]
            assert len(current)==1 and current[0]['id']==coach
            assert tmp==(current[0]['type']!='club')
            if d and current[0].get('end')==opening(y)+d:day28+=1
        markets.append((at,[y,d],free))
    assert markets[-1][2]==set(raw['free'])

    assert [s['year'] for s in evidence['leagues']]==list(range(1,11))
    for item in evidence['leagues']:
        annual=defaultdict(Counter)
        assert len(item['sides'])==3584 and set(item['published'])==set(indexed)
        for day,cid,coach in item['sides']:
            at=opening(item['year'])+day
            assert any(r['id']==coach and r['start']<=at<r.get('end',10**6) for r in indexed[cid])
            annual[cid][raw['names'][coach]]+=1
        for cid,tot in item['published'].items():assert annual[cid]==tot

    limit=evidence['turn']['periods']
    extra=set(evidence['turn']['closedAtTurn'])
    assert len(extra)==len(evidence['turn']['closedAtTurn'])
    assert extra=={r['n'] for r in rows if r.get('end')==opening(10)+172}
    assert [r['n']for r in rows if r['start']==raw['stamp']]==list(range(limit+1,len(rows)+1))
    fired=[r for r in clubs if r.get('why')=='Ontslag']
    immediate=[r for r in fired if r['club_wanneer']=='die dag']
    switches=[r for r in clubs if r.get('why')=='Overstap']
    assistants=[r for r in clubs if r['type']=='assistent' and season(r['start'])<=10]
    assert all(rows[r['club_volgt']-1]['type']=='assistent' for r in immediate+switches)
    assert all(rows[r['trainer_volgt']-1]['type']=='club' for r in switches)
    assert (len(immediate),len(switches),len(assistants))==(416,184,637)
    temporary=[r for r in clubs if r['type']!='club']
    assert all(r.get('why')!='Ontslag' for r in temporary)
    assert sum(r.get('why')=='Pensioen' for r in clubs)==23
    appointed={r['n'] for r in assistants}
    ended={r['n'] for r in temporary if r.get('why')=='Einde interim' and r['n'] not in extra}
    assert len(ended)==637 and len(appointed&ended)==631
    routes=Counter()
    for r in fired:
        nxt=rows[r['trainer_volgt']-1] if 'trainer_volgt' in r else None
        until=nxt['start'] if nxt else raw['stamp']+1
        r['vrij_op']=[key for day,key,ids in markets if r['end']<=day<until and r['id'] in ids]
        r['volgende_baan']=nxt['type'] if nxt else 'geen'
        routes[('vrij gezien' if r['vrij_op'] else 'onbekend')+' / '+r['volgende_baan']]+=1
    def why(group):return Counter(r.get('why','loopt') for r in group)
    summary={
        'perioden':len(rows),'clubbanen':len(clubs),'clubpeilingen':len(frames)*272,
        'wissels_op_dag_28_na_peiling':day28,
        'ploegen_in_competitieduels':sum(len(s['sides']) for s in evidence['leagues']),
        'tot_slotdag_10':why(r for r in clubs if r['n']<=limit and r['n'] not in extra and 'end'in r),
        'bij_jaarwisseling_10':why(r for r in clubs if r['n'] in extra),
        'tot_en_met_opening_11':why(clubs),'ontslagen_personen':len({r['id']for r in fired}),
        'direct_vervangen':len(immediate),'vervolg_na_ontslag':routes,
        'volgende_baan_wanneer':Counter(r.get('trainer_wanneer','geen') for r in fired),
        'volgende_baan_zelfde_club':sum('trainer_volgt'in r and rows[r['trainer_volgt']-1]['c']==r['c'] for r in fired),
        'assistent_begonnen_1_10_na':why(rows[r['club_vorige']-1] for r in assistants),
        'assistent_begonnen_1_10_einde':why(assistants),
        '637_gemeenschappelijk':len(appointed&ended),
        '637_alleen_start':sorted(appointed-ended),'637_alleen_einde':sorted(ended-appointed),
        'tijdelijk_gestart_1_10':sum(season(r['start'])<=10 for r in temporary),
        'tijdelijk_inclusief_opening_11':why(temporary),
        'tijdelijk_zonder_assistentmelding':why(r for r in temporary if r['type']=='waarnemer'),
    }
    return rows,summary


if __name__=='__main__':
    args=ArgumentParser(description=__doc__)
    args.add_argument('--bron',type=Path,help='Map met de oorspronkelijke simulatiebestanden')
    args.add_argument('--verslag',type=Path,help='Oorspronkelijk onderzoek in HTML')
    args.add_argument('--ketens',action='store_true',help='Geef alle gekoppelde regels terug in JSONL')
    opt=args.parse_args()
    raw=read(SAMPLE)
    if opt.bron or opt.verslag:
        if not (opt.bron and opt.verslag) or opt.ketens:args.error('Geef --bron en --verslag samen op zonder --ketens.')
        evidence=extract(raw,opt.bron,opt.verslag)
        verify(raw,evidence)
        print(json.dumps(evidence,ensure_ascii=False,separators=(',',':')))
    else:
        rows,summary=verify(raw,read(DIR/'peilingen.json.gz'))
        if opt.ketens:
            for r in rows:print(json.dumps(r,ensure_ascii=False,separators=(',',':')))
        else:print(json.dumps(summary,ensure_ascii=False,indent=2,sort_keys=True))
