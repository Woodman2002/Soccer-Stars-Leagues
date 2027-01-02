"""Herbereken de vier zomers en het vergelijkingsonderzoek zonder een speldag te spelen."""
from collections import Counter, defaultdict
import csv
import gzip
from hashlib import sha256
import io
import json
from pathlib import Path
import runpy
import subprocess
import sys

HERE = Path(__file__).resolve().parent
D = HERE.parent
WORKER = '40ecdd636554019ea9379b93a4479590031148204ade5a537b820fc1c040a843'
OLD = 'b361f12fd3ab67985e66120a8720c578faecb1ccdea608eed26a3ec52989cf0f'


def read(path, separator=';'):
    with (D / path).open(encoding='utf-8-sig', newline='') as f:
        return list(csv.DictReader(f, delimiter=separator))


def table(path):
    raw = subprocess.check_output(['zstd', '-dc', str(path)])
    return list(csv.DictReader(io.StringIO(raw.decode('utf-8-sig')), delimiter=';'))


def extract(folder):
    src = folder/'vergelijking'
    years = table(src/'jaren.csv.zst')
    assert all((r['worker'], r['seed']) == (OLD, '23901') for r in years)
    assert [r['tijdvak'] for r in years[:10]] == [f'S{i}' for i in range(1,11)]
    fields = ('jaar id club land opening_klasse kas_dag0 lonen_jaar loon_open fit_open fit17 '
              'verbod17 gemist gespeeld te_laat boedel gewone_opbouw regulier verkoopkas kas_slot loon_slot').split()
    output = io.StringIO()
    writer = csv.DictWriter(output, fields, extrasaction='ignore', delimiter=';', lineterminator='\n')
    writer.writeheader()
    writer.writerows(table(src/'clubs.csv.zst'))
    deals = [r for r in table(folder/'bronnen/overgangen49.csv.zst')
             if r['seizoen']=='8' and 'c270' in (r['verkoper'],r['koper'])]
    assert len(deals)==1
    assert [deals[0][k] for k in ('dag','soort','speler','verkoper','koper','bedrag')]==[
        '4','Transfer','p19lt99o-6','c270','c157','123000']
    return output.getvalue().encode()


def venlo():
    raw = gzip.decompress((HERE/'inschrijving.jsonl.gz').read_bytes())
    assert sha256(raw).hexdigest() == 'ae63c40c12073077fbd934219a8e0e321cf5697e405e236fce5520e703a8e674'
    lines = [json.loads(l) for l in raw.splitlines()]
    history = next(z for z in map(json.loads,(HERE/'dagen.jsonl').read_text().splitlines())
                   if z['motor']=='121' and z['soort']=='markt')
    earlier = {(x['motor'],x['vanaf']):x for x in map(json.loads,(HERE/'vervolg.jsonl').read_text().splitlines())}
    paths = {(l['day'],l['route']): l for l in lines}
    expected = {(153,'actueel'):(508767,468159,414139,11,620620,359144,12,636740),
                (154,'actueel'):(502767,468453,414433,11,637780,362715,11,637780),
                (153,'controle'):(487767,433569,379549,12,779220,309130,11,703664),
                (154,'controle'):(488767,449276,395256,12,704080,337521,12,704080)}
    assert len(lines)==len(paths)==4 and paths.keys()==expected.keys()
    for (day,route), run in paths.items():
        assert run['build']==WORKER and run['bron']==history['herkomst'][day-153]
        m=run['moments']
        assert m[0]==paths[day,'actueel']['moments'][0]
        assert [(r['jaar'],r['dag'],r['slot']) for r in m] == (
            [(4,d,False) for d in range(day,173)] + [(4,172,True)] + [(5,d,False) for d in range(19)])
        now, summer, end = m[157-day], m[-19], m[-1]
        assert m[0]['kas']==528139 and m[0]['inzetbaar']==13
        assert m[0]['open']==([] if day==153 else [['Reo Ishikawa','p8y4czv-6',1655,20000,4]])
        for r in m:
            assert r['inzetbaar']==len(set(p[1] for p in r['selectie']))==len(r['selectie'])
            assert r['schuld']==r['tekort']==0 and not (r['verbod'] or r['wacht'])
            assert r['divisie']==r['jaar']-1
            if r['jaar']==5:
                assert r['duels']==14 and not (r['getekend'] or r['open'])
                assert all(not p[3] for p in r['selectie'])
        def balance(row):
            return row['kas'],row['inzetbaar'],52*sum(p[2] for p in row['selectie'])
        assert (now['kas'],m[-20]['kas'],*balance(summer),*balance(end))==expected[day,route]
        earlier_mode='correctie' if route=='actueel' else 'correctie-zonder-divisiewissel-VVV'
        prior=earlier[earlier_mode,day]['ochtenden'][-1]
        assert prior['dag']==157
        if (day,route)!=(154,'controle'):
            assert prior['kas']==now['kas'] and prior['selectie']==[p[1] for p in now['selectie']]
            assert [q[1:] for q in now['getekend']]==[[p[k] for k in ('id','week','teken','jaren')] for p in prior['getekend']]
        else:
            assert prior['kas']==467767 and prior['getekend'][-1]['id']=='px4qkcp-5'
            assert [p[1] for p in now['getekend']]==['pfsnfno-0','p8y4czv-6']
            assert now['selectie'][-1][:3]==['Kai Hartmann','p1qmecga-3',1325]
        if (day,route)==(153,'controle'):
            assert m[-20]['getekend']==m[-21]['getekend']+[['Reo Ishikawa','p8y4czv-6',1725,21000,4]]
            assert {p[1] for p in m[-10]['selectie']}-{p[1] for p in m[-9]['selectie']}=={'pfsnfno-0'}
        if (day,route)==(153,'actueel'):
            assert [p[0] for p in m[-11]['selectie'] if p not in m[-12]['selectie']]==['Arne Lemmens']
        assert all(p[1]!='p8o4raw-7' for r in m for p in r['getekend']+r['selectie'])
    print('VVV • vier routes,',sum(len(r['moments']) for r in lines),'waarnemingen, alle vier na inschrijving in divisie 4.')


def shortage(rows, fit, arrears, expected):
    short=[r for r in rows if int(r[fit])<5]
    late=[r for r in short if int(r[arrears])>0]
    assert all(int(r['gemist'])==0 or (int(r[fit])<5 and int(r['fit17'])<5) for r in rows)
    assert (len(rows),len(short),sum(int(r['gemist']) for r in short),len(late),sum(int(r['gemist']) for r in late))==expected


def compare(raw):
    assert sha256(raw).hexdigest()=='0c0324473f9c3c286da1d240b43814e4bca9da0c31b58e15578fa10ea4a5132b'
    wait=read('wachtkansen121/wacht.csv')
    shortage([r for r in wait if r['niveau']=='5'],'fit_begin','open_loon',(161,7,7,7,7))
    shortage(read('wachtkansen121/vierde.csv'),'fit_begin','open_loon',(639,25,7,8,6))
    assert [r['jaar'] for r in wait if r['id']=='c28' and r['gemist']=='1']==['8','9','10']
    assert [k for k,n in Counter(r['id'] for r in wait if r['gemist']=='1').items() if n>1]==['c28']
    rows = list(csv.DictReader(io.StringIO(raw.decode()),delimiter=';'))
    years = {(int(r['jaar']),r['id']):r for r in rows}
    assert len(rows)==len(years)==2720
    assert Counter(y for y,_ in years)=={i:272 for i in range(1,11)} and all((1,k) in years for _,k in years)
    failed = {(y,k):r for (y,k),r in years.items() if r['gemist']=='1'}
    records = read('duur257/tien/risico.csv')
    assert set(failed)=={(int(r['jaar']),r['id']) for r in records if r['duels']=='0'}
    assert len(failed)==28 and len({k for _,k in failed})==21
    contacts = {(int(r['jaar']),r['club']):r for r in read('duur257/huurinstap/clubs.csv',',')}
    assert failed.keys()==contacts.keys()
    for key,r in failed.items():
        assert r['fit17']==contacts[key]['fit_inschrijving'] and int(r['fit_open'])<5
    repeat = defaultdict(list)
    for y,k in sorted(failed):
        repeat[k].append(y)
    repeated = {k:v for k,v in repeat.items() if len(v)>1}
    assert repeated=={'c236':[5,6],'c234':[6,7],'c125':[7,8],'c101':[8,9],'c270':[8,9],'c11':[8,9,10]}
    for k,Y in repeated.items():
        assert [years[y,k]['boedel'] for y in Y]==['0']*(len(Y)-1)+['1']
        assert all(years[y,k]['opening_klasse']=='5' and years[y,k]['verbod17']=='1' for y in Y[1:])
        assert all(years[y,k]['loon_slot']==years[y+1,k]['loon_open'] for y in Y[:-1])
    first=Counter(r['opening_klasse'] for (y,k),r in failed.items() if y==repeat[k][0])
    assert first=={'3':5,'4':10,'5':6}
    print('257 • 21 eerste missers en zeven herhalingen bij zes clubs.')
    groups=defaultdict(dict)
    for (year,k),r in years.items():
        if r['opening_klasse'] in ('4','5'):
            groups[year,r['land']][k]=dict(niveau=int(r['opening_klasse']),kas=int(r['kas_dag0']),jaarloon=int(r['lonen_jaar']))
    select=runpy.run_path(str(D.parent.parent/'tools/wachtkansen49.py'))['koppels']
    assert len(groups)==80
    shortage([r for r in rows if r['opening_klasse']=='5'],'fit_open','loon_open',(165,19,13,13,13))
    shortage([r for r in rows if r['opening_klasse']=='4'],'fit_open','loon_open',(635,23,10,11,8))
    for cap,expected in [(10,(9,5,0)),(15,(17,8,1)),(20,(32,12,2)),(25,(47,18,5))]:
        pairs=[(years[y,k],years[y,j]) for (y,_),g in groups.items() for k,j in select(g,cap/100).items()]
        assert all(len({(v[i]['jaar'],v[i]['id']) for v in pairs})==len(pairs) for i in (0,1))
        summary=(len(pairs),*(sum(int(p[i]['te_laat']) for p in pairs) for i in (0,1)))
        assert summary==expected
        assert [(u['jaar'],u['id'],v['id']) for u,v in pairs if '1' in (u['gemist'],v['gemist'])]==(
            [] if cap==10 else [('9','c270','c271')])
        print('257 • marge, paren, late betaling wacht en vierde',cap,*summary)
    assert [years[9,k]['fit17'] for k in ('c270','c271')]==['1','9']
    assert all(years[9,k]['verbod17']=='1' for k in ('c270','c271'))
    assert years[8,'c157']['club']=='Cremonese' and years[8,'c270']['verkoopkas']=='123000'


if __name__=='__main__':
    if not __debug__:
        raise RuntimeError('Gebruik de controles van Python.')
    venlo()
    dest = HERE/'vergelijking257.csv.gz'
    data=gzip.decompress(dest.read_bytes())
    if len(sys.argv)>1:
        assert data==extract(Path(sys.argv[1]))
    compare(data)
