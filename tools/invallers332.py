"""Controleer daadwerkelijke invallers en inzet tegenover de gerangschikte bank."""
import csv
import gzip
import json
import sys
from collections import Counter, defaultdict
from itertools import permutations
from pathlib import Path


def read(path):
    with (gzip.open(path, 'rt') if path.suffix == '.gz' else path.open()) as f:
        return json.load(f)


def save(path, records):
    with path.open('w', newline='', encoding='utf8') as f:
        writer=csv.DictWriter(f, fieldnames=records[0], delimiter=';', lineterminator='\n')
        writer.writeheader()
        writer.writerows(records)


def change(t, f, side, total):
    """Namen en gespeelde minuten zijn zelfstandig vastgelegd. Houd dezelfde minuut samen."""
    rows = []
    for c in f.get('changes') or []:
        if c['side'] != side:
            continue
        for name in c.get('into') or []:
            if '+' in c['time']:
                minute, second = int(c['time'].split('+')[0]),0
            else:
                minute, second = map(int, c['time'].split(':'))
            rows.append((c['half'], minute*60+second, name))
    assert len(rows)<=2 and rows == sorted(rows, key=lambda x:x[:2]), (f['id'],rows)
    bench = sorted((p for p in t['entries'] if not p['start']),key=lambda p:(-p['effective'],-p['rating'],p['id']))
    used = {p['id'] for p in bench if p['minutes'] > 0}
    assert len(used) <= len(rows)
    # Een invaller kan in de laatste seconde meedoen en afgerond nul minuten hebben.
    # Gebruik de nog mogelijke minuten alleen bij dubbele namen. Bij een vroege
    # uitval kan de werkelijk gemaakte tijd korter zijn, nooit langer.
    possible = [order for order in permutations(bench,len(rows))
                if all(p['name']==r[2] for p,r in zip(order,rows)) and used<={p['id'] for p in order}]
    assert possible, (f['id'],t['club'],rows,used)
    ambiguity=len(possible)>1
    if ambiguity:
        filtered = [order for order in possible if all(p['minutes']<=total-r[1]/60+.05 for p,r in zip(order,rows))]
        if filtered:
            possible=filtered
    simultaneous = len(rows)==2 and rows[0][:2]==rows[1][:2]
    ranked = [p for p in bench if p['minutes']>0]
    observed=[] if simultaneous or len(possible)!=1 else [bench.index(p)+1 for p in possible[0]]
    return rows, observed, bench, ranked, simultaneous, ambiguity


def summary(y, k, v):
    result = dict(jaar=y,id=k)
    for name in ('ploegduels','reglementair','bank_huur_geen_van_allen','bank_huur_een_of_meer',
                 'bank_huur_zonder_minuten_spelers','een_inval','tweede_inval','gelijktijdig','gelijke_namen',
                 'volgorde_onbekend','inval_zonder_minuten','uitval_vooraf','onverklaard_vooraf','verder_met_vier','uitval_tijdens_duel','wachtduels',
                 'geen_wissels','een_wissel','twee_of_meer_wissels'):
        result[name]=v[name]
    for i in [1,2]:
        seen = v[i,'aantal']
        result[f'inval{i}_bekend']=seen
        result[f'inval{i}_fit']=round(v[i,'som']/seen,4) if seen else None
        for j in [1,2,3]:
            result[f'inval{i}_bank{j}' if j<3 else f'inval{i}_restbank']=v[i,j]
    return result


def season(root, h, mark, build, seed):
    y=h['year']
    raw=read(root/f'duels-{y}.json.gz')
    data=read(root/f'season-{y}-lineups.json.gz')
    assert raw['build']==data['build']==build and data['year']==raw['year']==y and data['seed']==seed
    assert data['missing']==0 and data['perHalf']==20
    # Controleer ook individuele tegenstanders en data bij gelijke totaalaantallen.
    games=raw['results']
    assert len({g['id'] for g in games})==len(games)
    seen=Counter((g['h'],g['a'],*g['sc'],g['day'],g['type'],g.get('code'),g.get('stage')) for g in games)
    assert seen==Counter(tuple(r[:8]) for r in h['results'])
    assert all(bool(g['stats']) != bool(g.get('forfeit')) for g in games)
    remaining={g['id']:g for g in games if g['type']!='intl'}
    opening=read(root/f'season-{y}-opening.json.gz')['clubs']
    teams={k:Counter() for k in opening}
    # De gewone meting heeft maximaal 34 clubs per land. In een volledig
    # eigen competitie met tientallen extra clubs kan een halve reeks gelden.
    waiting=defaultdict(set)
    for k,t in h['clubs'].items():
        if t.get('p') and t['d']==5:
            waiting[opening[k]['country']].add(k)
    pairs=Counter()
    for f in games:
        if f['type']=='wait':
            a,b,c=f['h'],f['a'],f['code']
            assert opening[a]['country']==opening[b]['country']==c
            if a in waiting[c] and b in waiting[c]:
                pairs[a,b]+=1
    assert pairs==Counter(pair for group in waiting.values() for pair in permutations(group,2))
    desks=set()
    expected={}
    present={}

    registered=defaultdict(set)
    for g in data['games']:
        f=remaining.pop(g['id'])
        assert not g['quick'] and not f.get('forfeit') and (g['day'],g['type'],g['score'])==(f['day'],f['type'],f['sc'])
        assert [f['h'],f['a']]==[t['club'] for t in g['teams']]
        sums=[sum(p['minutes'] for p in t['entries']) for t in g['teams']]
        minutes=120 if max(sums)>450.0001 else 90
        for side,t in enumerate(g['teams']):
            own=t['club']
            q=teams[own]
            desks.add((g['day'],own))
            q['wachtduels']+=int(f['type']=='wait')
            for p in t['entries']+t['unavailable']:
                if p['owner']!=own:
                    present[g['day'],p['owner'],p['id']]=own
            for p in t['away']:
                expected[g['day'],own,p['id']]=p['at']
            ids={p['id'] for p in t['entries']+t['unavailable']}
            assert len(ids)==t['registered'] and len(t['entries'])==t['bench']+5
            assert not ids & registered[g['day']], (y,own,g['id'],'dubbele speler op dezelfde dag')
            registered[g['day']].update(ids)
            assert sum(p['start'] for p in t['entries'])==5
            assert all(-1e-8<=p['minutes']<=minutes+1e-6 for p in t['entries'])
            # Twee verschillende spelers met dezelfde naam mogen allebei invallen.
            changes,order,bench,played,together,ambiguous=change(t,f,side,minutes)
            q['ploegduels']+=1
            q['geen_wissels' if not bench else 'een_wissel' if len(bench)==1 else 'twee_of_meer_wissels']+=1
            q['een_inval']+=int(len(changes)>=1)
            q['tweede_inval']+=int(len(changes)>1)
            q['gelijktijdig']+=int(together)
            q['gelijke_namen']+=int(ambiguous)
            q['volgorde_onbekend']+=int(not together and len(order)!=len(changes))
            q['inval_zonder_minuten']+=len(changes)-len(played)
            q['uitval_vooraf']+=len(t['unavailable'])
            q['onverklaard_vooraf']+=sum(not (a['injured'] or a['suspended'] or a['duty']) for a in t['unavailable'])
            q['uitval_tijdens_duel']+=sum(x['s']==side and 'moet eruit' in x.get('text','') for x in f.get('injuries',[]))
            lost=5*minutes-sums[side]
            if abs(lost)>1e-6:
                q['verder_met_vier']+=1
                assert lost>0 and any(x['s']==side and 'verder met' in x.get('text','') for x in f.get('injuries',[]))
            idle=[p for p in bench if p['owner']!=own and p['minutes']==0]
            no_rent=bool(idle) and not any(p['owner']!=own and p['minutes'] for p in t['entries'])
            q['bank_huur_geen_van_allen']+=int(no_rent)
            q['bank_huur_een_of_meer']+=int(bool(idle))
            q['bank_huur_zonder_minuten_spelers']+=len(idle)
            for i,j in enumerate(order,1):
                q[i,'aantal']+=1
                q[i,'som']+=bench[j-1]['effective']
                q[i,min(j,3)]+=1
            if together or ambiguous or abs(lost)>1e-6 or (idle and not no_rent):
                mark.append(dict(jaar=y,dag=g['day'],duel=f['id'],club=own,gelijke_naam=int(ambiguous),tegelijk=int(together),
                    bankvolgorde=','.join(map(str,order)),minuten_minder=round(lost,6),
                    ongebruikte_huur=','.join(p['id'] for p in idle),geen_huurminuten=int(no_rent)))
    # Vergelijk uitgeleende spelers alleen wanneer beide clubs op de
    # bewuste dag een daadwerkelijke aftrap hebben.
    for key,borrower in present.items():
        if key[:2] in desks:
            assert expected.get(key)==borrower,(y,key,borrower)
    for key,borrower in expected.items():
        if (key[0],borrower) in desks:
            assert present.get(key)==borrower,(y,key,borrower)
    assert len(remaining)==data['forfeits']
    for f in remaining.values():
        assert not f.get('attendance') and not f.get('sales') and not f.get('gate')
        assert f['forfeit'] and [t['id'] for t in f['absence']]==[f['h'],f['a']]
        assert [sum(p['available'] for p in t['roster']) for t in f['absence']]==f['forfeit']['available']
        for k in (f['h'],f['a']):
            teams[k]['reglementair']+=1
    total=Counter()
    for v in teams.values():total.update(v)
    assert total['ploegduels']==2*data['recorded']
    assert total[1,'aantal']+total['gelijktijdig']+total['volgorde_onbekend']==total['een_inval']
    return [summary(y,k,v) for k,v in teams.items()], summary(y,'alle',total)


def run(root,out):
    if not __debug__: raise RuntimeError('Geen -O bij de controles.')
    out.mkdir(exist_ok=True,parents=True)
    state=read(root/'jaren.json')
    assert state['day']==0 and not state.get('ingreep') and state['year']==len(state['years'])+1
    details=[];annual=[];exceptions=[]
    for h in state['years']:
        rows,total=season(root,h,exceptions,state['build'],state['seed'])
        assert len(rows)==272
        details.extend(rows);annual.append(total)
    save(out/'invallers.csv',annual)
    save(out/'invallers-ploegen.csv',details)
    if exceptions:save(out/'invalgevallen.csv',exceptions)
    print(state['build'][:8],state['seed'],annual[-1])


if __name__=='__main__':
    run(*map(Path,sys.argv[1:]))
