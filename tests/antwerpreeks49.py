"""Toets de samenhang van de kleine reconstructie zonder nieuwe speelrun."""
from pathlib import Path
import csv
import json
import sys


def load(root,name):
    with (root/f'{name}.csv').open(encoding='utf-8-sig') as source:
        for record in csv.DictReader(source,delimiter=';'):
            def value(v):
                if v=='':
                    return None
                if v.lstrip('-').isdigit():
                    return int(v)
                return v
            yield {k:value(v) for k,v in record.items()}


def check(root):
    stages,days,groups,history,statements,blocks=(
        list(load(root,name)) for name in ('clubs','dagen','klassen','sport','kas','bronnen'))
    last=max(t['S'] for t in groups)
    finished=statements[-1]['S']
    assert finished in [last-1,last]
    by={(t['S'],t['club']):t for t in stages}
    assert len(by)==len(stages)
    assert len(groups)==len({(r['S'],r['klasse']) for r in groups})==last*5
    for y in range(1,last+1):
        ranks=[r for r in groups if r['S']==y]
        assert sum(t['clubs'] for t in ranks)==272
        assert all(0<=t['tot17ja']<=t['tot17'] for t in ranks)
        if y<=finished:
            assert all(t['tot17']<=t['seizoen'] and t['tot17ja']<=t['seizoenja']<=t['seizoen'] for t in ranks)
        else:
            assert all(t['seizoen'] is t['seizoenja'] is None for t in ranks)
        if y<=2:
            continue
        assert {'c0','c211','c271'} <= {t['club'] for t in stages if t['S']==y}
        assert [x['dag'] for x in blocks if x['S']==y]==(list(range(0,173,14)) if y<=finished else [0,14])
    assert len(days)==len(stages)*18
    for key,club in by.items():
        rows=[r for r in days if (r['S'],r['club'])==key]
        assert [r['dag'] for r in rows]==list(range(18))
        assert not any((r['verbod'] or r['gebruiker']) and r['bevoegd'] for r in rows)
        assert all(r['actief']<=r['bevoegd'] and r['positief']<=r['gesprek'] for r in rows)
        assert sum(r['verbod'] for r in rows)==club['verbodsdagen']
        for field in ('gebruiker','bevoegd','actief','gesprek','positief','clubja','huurlijst','huurvoorrang','bod'):
            assert sum(r[field] for r in rows)==club[field],(key,field)
        assert sum(r['overgangen'] for r in rows)==sum(club[k] for k in ('huur','koop','vrij','anders'))
        assert sum(club[k] for k in ('begroting','speler','loon','toestemming','overige','positief'))==club['gesprek']
        assert 0<=club['uniek']<=club['personen']<=club['gesprek']
        assert club['uniek']<=club['positief']
        if key[0]<=finished:
            assert club['duels']>=0 and club['jaar']>=club['gesprek'] and club['jaarja']>=club['positief']
        else:
            assert club['duels'] is club['jaar'] is club['jaarja'] is club['nieuweKas'] is None
    trial=json.loads((root/'aanloop.json').read_text())
    assert trial['opening']==dict(kas=1060.171,raming=1186.984,loon=1181.596,selectie=9)
    assert trial['boeken'][1]['balance9']['due']==618
    assert len(statements)==len(history)==finished
    previous=1060171
    for i,(sport,cash) in enumerate(zip(history,statements),1):
        assert cash['S']==sport['S']==i
        assert cash['opening']==previous
        flows=sum(x for k,x in cash.items() if k not in ('S','opening','verschil','slot'))
        assert flows==cash['verschil']==cash['slot']-cash['opening']
        assert cash['slot']==sport['kas'] and cash['verkoop']==sport['verkopen'] and -cash['koop']==sport['aankopen']
        assert cash['loon']==-sport['loon']
        previous=cash['slot']
    assert [(r['klasse'],r['rang'],r['punten'],r['volgende'],r['kas']) for r in history[:2]]==[
        (1,8,6,2,144366),(2,8,10,3,741043)]
    assert [(r['termijnen'],r['verschil'],r['aansluiting']) for r in statements[:2]]==[
        (809000,-915805,0),(-191000,596677,0)]
    user=by[3,'c0']
    assert [user[k] for k in ('gebruiker','kas','spelers','verbodsdagen','actief','gesprek','fit17','toegelaten')]==[
        18,18585830,2,0,0,0,2,0]
    antwerp=by[3,'c211']
    assert [antwerp[k] for k in ('gebruiker','kas','spelers','actief','gesprek','personen','begroting','speler',
                                     'positief','fit17','toegelaten')]==[0,741043,11,18,410,126,403,7,0,9,1]
    boavista=by[3,'c271']
    assert [boavista[k] for k in ('spelers','kas','gesprek','positief','uniek','clubja','bod','vrij','fit17','toegelaten')]==[
        4,125875,1351,31,13,20,5,5,9,1]
    return last,finished


def omissions(source):
    # Deliberately incomplete copies. The original probes are only read.
    import gzip
    from tempfile import TemporaryDirectory
    sys.path.insert(0,str(Path(__file__).absolute().parents[1]/'tools'))
    from antwerpreeks49 import season
    original=source/'blok-3-14.json.gz'
    first=source/'blok-3-0.json.gz'
    assert original.is_file() and first.is_file()
    def no_day(b):
        b['dayRows'].pop()
    def no_status(b):
        del b['byTeam']['c0']['ingeschreven']
    def no_visit(b):
        b['totals']['c0']['start']-=1
    def no_attempt(b):
        row=next(i for i,v in enumerate(b['events']) if v[1:3]==['c211','persoon'])
        del b['events'][row]
    def no_decision(b):
        row=next(v for v in b['events'] if v[1:3]==['c211','persoon'])
        row[3][3]=None
    with TemporaryDirectory() as tmp:
        target=Path(tmp)
        (target/first.name).write_bytes(first.read_bytes())
        clean=json.loads(gzip.decompress(original.read_bytes()))
        for change in (None,no_day,no_status,no_visit,no_attempt,no_decision):
            data=json.loads(json.dumps(clean))
            if change:
                change(data)
            (target/original.name).write_bytes(gzip.compress(json.dumps(data).encode(),compresslevel=1))
            try:
                season(target,3,False)
            except (AssertionError, KeyError):
                if not change:
                    raise
            else:
                assert change is None,f'Ontbrekende bron genegeerd bij {change.__name__}'


if __name__=='__main__':
    root=Path(sys.argv[1] if len(sys.argv)>1 else 'docs/meting-3.0/markt/antwerp/doorlopend')
    last,finished=check(root)
    if len(sys.argv)>2:
        omissions(Path(sys.argv[2]))
    print(f'H-M02 • Actieve periode tot en met opening S{last}, jaarrekeningen tot en met S{finished}.')
