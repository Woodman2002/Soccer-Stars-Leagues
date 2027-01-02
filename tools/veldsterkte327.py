"""Controleer de geregistreerde vijf en het werkelijke gebruik. Reglementaire uitslagen blijven apart."""
from collections import defaultdict, Counter
import gzip
from pathlib import Path
from statistics import mean
import sys
import json
from clubroutes327 import readings, save

def avg(xs):
    return round(mean(xs),5)

def team(t):
    players=t['entries']
    stars=[p for p in players if p['start']]
    assert len(stars)==5 and len(players)==5+t['bench']
    assert len(players)+len(t['unavailable'])==t['registered']
    total=sum(p['minutes'] for p in players)
    assert total>0 and all(p['minutes']>=0 for p in players)
    assert avg(p['rating'] for p in stars)==t['starting']
    assert avg(p['effective'] for p in stars)==t['effective']
    def highest(x):
        return sum(sorted([q['rating'] for q in x],reverse=True)[:5])/5
    assert highest(players)==t['available'] and highest(players+t['unavailable'])==t['top']
    return dict(sterkste=t['top'],beschikbaar=t['available'],basis=t['starting'],actueel=t['effective'],
        trainer=t['manager'],fit=t['fit'],bank=t['bench'],niet_beschikbaar=len(t['unavailable']),
        wissels=sum(not p['start'] and p['minutes']>0 for p in players),
        minuten_bank=sum(p['minutes'] for p in players if not p['start']),
        huurminuten=sum(p['minutes'] for p in players if p['owner']!=t['club']),
        gewogen=round(sum(p['minutes']*p['rating'] for p in players)/total,8),
        gewogen_fit=round(sum(p['minutes']*p['effective'] for p in players)/total,8),
        speeltijd=total)

def run(root, hist, out):
    if not __debug__:
        raise RuntimeError('Geen -O bij de controles.')
    out.mkdir(exist_ok=True,parents=True)
    data=json.loads(hist.read_text())
    wins=defaultdict(Counter)
    clubs=defaultdict(list)
    totals=[]
    shortage=[]
    def bucket(q):
        if q==0:
            return '0'
        for lower in range(0,30,5):
            if q<lower+5:
                return f'{lower} tot {lower+5}'
        return '30 of meer'
    def add(key,sc,a,b):
        obs=wins[key]
        diff=sc[0]-sc[1]
        obs.update(duels=1,winst=int(diff>0),gelijk=int(diff==0),verlies=int(diff<0),saldo=diff)
        for k in a:
            obs[k]+=a[k]-b[k]
    for y in range(1,11):
        matches=readings(root,y,'lineups',data['build'])
        finished=json.loads((root/f'season-{y}.json').read_text())['matches']
        assert matches['perHalf']==20 and matches['missing']==0 and matches['forfeits']==finished['forfeits']
        assert matches['recorded']==len(matches['games'])==finished['games']-finished['forfeits']-finished['byType'].get('intl',0)
        with gzip.open(root/f'duels-{y}.json.gz') as f:
            raw=json.load(f)
        assert raw['build']==data['build'] and raw['year']==y
        events={e['id']:e for e in raw['results']}
        assert len(events)==finished['games']
        seen=set()
        for g in matches['games']:
            assert not g['quick'] and g['id'] not in seen
            seen.add(g['id'])
            x,z=map(team,g['teams'])
            info=events[g['id']]
            assert [t['club'] for t in g['teams']]==[info['h'],info['a']] and g['score']==info['sc']
            for side,q in enumerate([x,z]):
                injuries=[j for j in info.get('injuries',[]) if j['s']==side and 'verder met' in j.get('text','')]
                if injuries:
                    shortage.append(dict(jaar=y,id=g['id'],club=g['teams'][side]['club'],minuten=q['speeltijd'],
                        melding=' / '.join(j['text'] for j in injuries)))
                q['uitgevallen']=len(injuries)
            if abs(x['speeltijd']-z['speeltijd'])>1e-5:
                lower=x if x['speeltijd']<z['speeltijd'] else z
                assert lower['uitgevallen'],(y,g['id'],x['speeltijd'],z['speeltijd'],info.get('injuries'))
            if g['type']=='league':
                for q in (x,z):
                    assert abs(q['speeltijd']-450)<1e-5 or (q['uitgevallen'] and 0<q['speeltijd']<450), (y,g['id'],q)
            score=g['score']
            for metric in ('sterkste','beschikbaar','basis','actueel','gewogen','gewogen_fit','trainer'):
                gap=round(x[metric]-z[metric],7)
                a,b,sc=(x,z,score) if gap>=0 else (z,x,score[::-1])
                for competition in ['alle',g['type']]:
                    add((competition,metric,bucket(abs(gap)),'iedereen'),sc,a,b)
                    if metric in ('sterkste','actueel') and gap:
                        lead=a['trainer']-b['trainer']
                        add((competition,metric,bucket(abs(gap)),'trainer '+('lager' if lead<0 else 'hoger' if lead else 'gelijk')),sc,a,b)
                        if a['sterkste']==a['actueel']:
                            add((competition,metric,bucket(abs(gap)),'intact'),sc,a,b)
            for s,(a,b) in enumerate(((x,z),(z,x))):
                club=g['teams'][s]['club']
                margin=score[s]-score[1-s]
                clubs[(y,club)].append(dict(**a,competitie=g['type']=='league',
                    tegen=b['sterkste'],tegen_basis=b['actueel'],tegen_trainer=b['trainer'],
                    tegen_gebruikt=b['gewogen'],voor=score[s],tegen_goals=score[1-s],saldo=margin,
                    winst=int(margin>0),gelijk=int(margin==0),verlies=int(margin<0),
                    intact=a['sterkste']==a['actueel'],tegen_id=g['teams'][1-s]['club']))
        totals.append(dict(jaar=y,duels=len(seen),verstek=matches['forfeits']))
    panel=[]
    for y, h in enumerate(data['years'],1):
        for k,t in readings(root,y,'opening',data['build'])['clubs'].items():
            games=[g for g in clubs[y,k] if g['competitie']]
            record=h['clubs'].get(k,{})
            def calc(q):
                z=[v[q] for v in games]
                return avg(z) if z else None
            stronger=[g for g in games if g['sterkste']>g['tegen']]
            core=[g for g in stronger if g['intact']]
            panel.append(dict(jaar=y,id=k,club=t['name'],klasse=record.get('d'),positie=record.get('p'),
                  failliet=int(any(e[0]==k for e in h['estates'])),gespeeld=len(games),alle=len(clubs[y,k]),
                  **{q:calc(q) for q in ('sterkste','beschikbaar','basis','actueel','fit','niet_beschikbaar','bank',
                        'wissels','minuten_bank','huurminuten','gewogen','trainer','tegen','tegen_basis','tegen_gebruikt','tegen_trainer')},
                  **{q:sum(v[q] for v in games) for q in ['voor','tegen_goals','saldo','winst','gelijk','verlies']},
                  ongewijzigd=sum(v['intact'] for v in games),uitval=sum(v['uitgevallen'] for v in games),
                  sterker=len(stronger),saldo_sterker=sum(v['saldo'] for v in stronger),
                  intact=len(core),winst_intact=sum(v['winst'] for v in core),verlies_intact=sum(v['verlies'] for v in core),
                  saldo_intact=sum(v['saldo'] for v in core)))
    assert len(panel)==2720
    assert sum(r['alle'] for r in panel)==2*sum(t['duels'] for t in totals)
    group=[]
    counts=['duels','winst','gelijk','verlies','saldo']
    for (kind,metric,diff,sub),c in sorted(wins.items()):
        group.append(dict(soort=kind,maat=metric,verschil=diff,groep=sub,
                          **{k:c[k] for k in counts},**{k:round(c[k]/c['duels'],5) for k in c if k not in counts}))
    for metric in ['sterkste','actueel','trainer','gewogen']:
        assert sum(r['duels'] for r in group if r['soort']=='alle' and r['maat']==metric and r['groep']=='iedereen')==sum(t['duels'] for t in totals)
    save(out/'tegenstanders.csv.gz',group)
    save(out/'veld.csv.gz',panel)
    save(out/'aftrap.csv',totals)
    if shortage:
        save(out/'uitval.csv',shortage)
    print(data['build'][:8],sum(t['duels'] for t in totals),sum(t['verstek'] for t in totals))


if __name__=='__main__':
    run(*map(Path,sys.argv[1:]))
