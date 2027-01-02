"""Drie fases per jaar. Identieke peildagen en clubplaatsen bij iedere overgang."""
import csv
import gzip
import json
import sys
from pathlib import Path
from statistics import mean, median
from huurbreedte257 import BUILD, quality, save, stats

HERE = Path(__file__).resolve().parents[1] / 'docs/meting-3.0/duur257'


def compare(a, b):
    p = lambda roster: {x['id']: x for x in roster}
    left, right = p(a['roster']), p(b['roster'])
    assert len(left) == len(a['roster']) and len(right) == len(b['roster'])
    expired = [i for i, v in left.items() if not v.get('owner') and v['contract'] == 1]
    loans = {i for i, v in left.items() if v.get('owner')}
    q, r = quality(left.values()), quality(right.values())
    assert q == a['quality'] and r == b['quality']
    loss, gain = left.keys() - right.keys(), right.keys() - left.keys()
    assert len(left) + len(gain) - len(loss) == len(right)
    return dict(begin=q, eind=r, aantal_begin=len(left), aantal_eind=len(right),
                begin_huur=len(loans), einde_huur=sum(bool(v.get('owner')) for v in right.values()),
                uit=len(loss), in_selectie=len(gain), huur_weg=len(loans & loss),
                aflopend=len(expired), aflopend_weg=sum(i in loss for i in expired))


def analyse(rows):
    a = [r['begin'] for r in rows if r['begin'] is not None]
    b = [r['eind'] for r in rows if r['eind'] is not None]
    pairs = [r for r in rows if r['begin'] is not None and r['eind'] is not None]
    changes = [round(r['eind']-r['begin'],1) for r in pairs]
    diff = mean(b)-mean(a)
    return dict(clubjaren=len(rows), zonder_vijf_begin=len(rows)-len(a), zonder_vijf_eind=len(rows)-len(b),
                paren=len(pairs), sterker=sum(d > 0 for d in changes), gelijk=changes.count(0),
                zwakker=sum(d < 0 for d in changes), begin=round(mean(a),5), eind=round(mean(b),5),
                verschil=round(diff,5), verschil_paar=round(mean(changes),5),
                mediaan_paar=round(median(changes),5), effect_wisseling=round(diff-mean(changes),5),
                **{k:sum(r[k] for r in rows) for k in ('aantal_begin','aantal_eind','uit','in_selectie',
                     'begin_huur','einde_huur','huur_weg','aflopend','aflopend_weg','failliet')})


def run(root, out):
    with (HERE/'breedte/clubs.csv').open() as f:
        control = {(int(a['jaar']),a['id']):a for a in csv.DictReader(f, delimiter=';')}
    rows = []
    a = stats(root,1,'opening')
    for year in range(1,11):
        b = stats(root,year,'deadline')
        with gzip.open(root/f'season-{year}-last-match.json.gz') as f:
            data = json.load(f)
        assert [data[k] for k in ('day','year','seed','build')] == [172,year,23901,BUILD]
        c = data['clubs']
        d = stats(root,year+1,'opening')
        assert set(a) == set(b) == set(c) == set(d)
        for i in sorted(a):
            check = control[year,i]
            assert int(check['omvang']) == len(b[i]['roster'])
            assert int(check['eigen_volgende_opening']) == len(d[i]['roster'])
            for stage,left,right in [('markt',a,b),('speeljaar',b,c),('jaarwisseling',c,d),('hele jaar',a,d)]:
                rows.append(dict(jaar=year,club=i,fase=stage,failliet=int(check['dit_jaar_failliet']),
                                 ooit=int(check['ooit_failliet']),**compare(left[i],right[i])))
        a = d
    assert len(rows) == 10880
    groups = []
    for lo,hi in [(y,y) for y in range(1,11)]+[(1,5),(6,10),(2,10),(1,10)]:
        for stage in ('markt','speeljaar','jaarwisseling','hele jaar'):
            chosen = [r for r in rows if r['fase'] == stage and lo<=r['jaar']<=hi]
            for label, selection in [('alle',chosen),('zonder jaar van faillissement',[r for r in chosen if not r['failliet']]),
                                    ('nooit failliet',[r for r in chosen if not r['ooit']])]:
                groups.append(dict(van=lo,tot=hi,selectie=label,fase=stage,**analyse(selection)))
    with (HERE/'breedte/jaarparen.csv').open() as f:
        for r in csv.DictReader(f,delimiter=';'):
            if int(r['van'])+1!=int(r['tot']) or r['selectie']!='alle plaatsen':
                continue
            row = next(g for g in groups if g['van']==g['tot']==int(r['van']) and g['selectie']=='alle' and g['fase']=='hele jaar')
            for k,old in [('sterker','omhoog'),('zwakker','omlaag'),('gelijk','gelijk'),('paren','paar')]:
                assert int(r[old]) == row[k]
            assert abs(float(r['paar_verandering'])-row['verschil_paar'])<.00006
    out.mkdir(exist_ok=True,parents=True)
    save(out/'momenten.csv',groups)
    save(out/'verloop.csv',rows)
    for r in groups:
        if r['selectie']=='alle' and (r['van'],r['tot']) in [(1,1),(1,5),(6,10),(10,10)]:
            print(*(r[k] for k in ('van','tot','fase','zonder_vijf_begin','zonder_vijf_eind','paren','verschil','verschil_paar','aflopend','aflopend_weg')))


if __name__ == '__main__':
    run(*map(Path,sys.argv[1:]))
