"""Vergelijk drie onafhankelijke registraties zonder een speldag te wijzigen."""
import gzip
import json
from argparse import ArgumentParser
from hashlib import sha256
from pathlib import Path
from voorcontract243 import analyse

proof = Path(__file__).resolve().parents[1] / 'docs/meting-3.0/markt/aansluitingen'
ilias = 'p1t52ekv-1'


def unique(rows, key):
    index = {key(r): r for r in rows}
    assert len(index) == len(rows)
    return index


def previous(blocks, work):
    trace = json.loads((work/'243-s3.json').read_text())
    old = json.loads((work/'historisch.json').read_text())
    assert trace['build'] == old['build'] and trace['seed'] == old['seed']
    assert [trace['year'],trace['day'],trace['unknown'],trace['unsigned']] == [3,0,[],[]]
    assert analyse(blocks/'periode-1-168.jsonl.gz',trace) == json.loads((proof/'243.json').read_text())
    # In de tweede zomer staan twee gestopte spelers nog in de wachtrij.
    path = blocks/'periode-2-168.jsonl.gz'
    with gzip.open(path,'rb') as f:
        opening = [json.loads(r) for r in f if r.startswith(b'[3,0,')]
    [queue] = [r[3] for r in opening if r[2]=='arrive-pre']
    [deals] = [r[3] for r in opening if r[2]=='transactions']
    signed = unique([r for r in trace['contracts'] if r['year']==2], lambda r:r['id'])
    ready = unique(queue,lambda r:r[0])
    started = unique([r for r in opening if r[2]=='sign'],lambda r:r[4])
    registered = unique([r for r in deals if r[:2]==[3,0] and r[7]=='Transfervrij'],lambda r:r[2])
    ended = unique(old['cases'],lambda r:r['id'])
    start = unique(old.pop('signatures'),lambda r:r[0])
    assert signed.keys() == ready.keys() == started.keys() | ended.keys()
    assert started.keys() == registered.keys() and not started.keys() & ended.keys()
    assert start.keys() == {i for i in signed if signed[i]['day']<126}
    summary = []
    for i, t in sorted(signed.items()):
        _,club,prior,day,y = ready[i]
        assert [club,day,y] == [t['to'],t['day'],2]
        wage=round(t['weekly']*1000)
        if i in ended:
            e=ended[i]
            assert e['club']==prior and e['to']==club and e['name']==t['name'] and e['weekly']==wage
            assert e['day']==day and e['stop']==2 and t['result']=='pensioen bij laatste werkgever'
            years,role,bonus=e['years'],e['role'],e['bonus']
        else:
            assert t['result']=='aangesloten' and t['current']==club
            assert registered[i][:8]==[3,0,i,t['name'],'free',club,0,'Transfervrij']
            k=started[i]
            assert [k[3],k[5][0],k[14],k[9]]==[club,prior,t['name'],t['weekly']]
            assert k[8]==k[15] and k[10]==k[11]['sign28']
            years,role,bonus=k[8],k[7],round(k[10]*1000)
        if i in start:
            assert start[i] == [i,prior,club,day,wage,bonus,years,role]
        summary.append([i,t['name'],day,prior,club,wage,bonus,years,role,i in start,i in started])
    [target]=[r for r in trace['cases'] if r['id']==ilias]
    return {**old, 'block':sha256(gzip.decompress(path.read_bytes())).hexdigest(), 'ilias':target,
            'fields':'id naam dag van naar week premie jaren rol ochtend126 ingeschreven'.split(),'rows':summary}


def current(source,work):
    trace=json.loads((work/'121-sporen.json').read_text())
    assert [trace['seed'],trace['year'],trace['day'],trace['unknown'],trace['unsigned']]==[23901,10,0,[],[]]
    with gzip.open(proof/'121.jsonl.gz','rt',encoding='utf-8') as f:
        reports=list(map(json.loads,f))
    extra=list(map(json.loads,(work/'nieuwe-jaren.jsonl').read_text().splitlines()))
    reports.extend(extra)
    assert [x['year'] for x in reports]==list(range(1,10))
    tracked=unique(trace['contracts'],lambda r:(r['year'],r['id']))
    cases=unique(trace['cases'],lambda r:r['id'])
    assert not any(i==ilias for _,i in tracked)
    released=[]
    for year in reports:
        y=year['year']
        assert trace['seed']==year['seed'] and trace['build']==year['build']
        for r in year['rows']:
            i=r['id']
            t=tracked.pop((y,i))
            assert [t['name'],t['day'],t['to'],round(1000*t['weekly']),t['result'],t['confirmed']]==[
                r['name'],r['day'],r['to'],r['weekly'],r['reason'],r['registration'] is not None]
            if not t['released']:
                continue
            with gzip.open(source/f'season-{y}-opening.json.gz','rb') as f:
                clubs=json.load(f)['clubs']
            old,new=r['from'],r['to']
            lines=[v for v in cases[i]['events'] if (v[0]==y and v[1]>=r['day'] or v[:2]==[y+1,0])
                   and v[2] in ('Voorcontract','Voorcontract blijft geldig','Faillissement','Contract',
                                'Voorcontract uitgevoerd','Transfervrij','Voorcontract vervallen')]
            assert [v[2] for v in lines]==['Voorcontract','Voorcontract blijft geldig','Faillissement',
                                           'Contract','Voorcontract uitgevoerd','Transfervrij']
            assert lines[1]==[y,172,'Voorcontract blijft geldig',new,0,'Faillissement oude werkgever']
            assert lines[2][:4]==[y,172,'Faillissement',old]
            assert lines[3][:5]==[y+1,0,'Contract',new,t['weekly']]
            released.append(dict(year=y,id=i,name=r['name'],old=clubs[old]['name'],new=clubs[new]['name'],
                                 bonus=r['bonus'],events=lines))
    assert not tracked
    replay=[json.loads((work/f'zomer{y}.json').read_text()) for y in [5,8,9]]
    checked=json.loads((work/'mvv-nu.json').read_text())
    prior=json.loads((proof/'mvv.json').read_text())
    assert all(t['worker']==checked['current'] and t['build']==trace['build'] for t in replay)
    assert {**prior,'current':checked['current']}==checked
    # Zet de velden één keer boven de 440 personen en bewaar elk meetmoment.
    fields=list(extra[0]['rows'][0])
    packed=[]
    for record in extra:
        rows=record['rows']
        assert all(list(q)==fields for q in rows)
        packed.append({**record,'rows':[[q[k] for k in fields] for q in rows]})
    return dict(build=trace['build'],count=trace['count'],summary=trace['summary'],fields=fields,
                summers=packed,replay=replay,active=checked['current'],released=released,ilias=cases[ilias])


def dump(name, data):
    rows=data.pop('rows',None)
    with (opt.out/name).open('w',encoding='utf-8') as f:
        # Eén regel per speler houdt de grote lijsten doorzoekbaar.
        text=json.dumps(data,ensure_ascii=False,indent=1)
        if rows is not None:
            text=text[:-2]+',\n "rows": [\n  '+',\n  '.join(json.dumps(r,ensure_ascii=False) for r in rows)+'\n ]\n}'
        for summer in data.get('summers',[]):
            pretty=json.dumps(summer['rows'],ensure_ascii=False,indent=1)
            text=text.replace(pretty.replace('\n','\n   '),'[\n    '+',\n    '.join(
                json.dumps(r,ensure_ascii=False) for r in summer['rows'])+'\n   ]')
        assert json.loads(text)==({**data,'rows':rows} if rows is not None else data)
        f.write(text+'\n')


if __name__=='__main__':
    args=ArgumentParser(description=__doc__)
    args.add_argument('bron',type=Path)
    args.add_argument('blokken',type=Path)
    args.add_argument('werk',type=Path)
    args.add_argument('out',type=Path)
    opt=args.parse_args()
    opt.out.mkdir(parents=True,exist_ok=True)
    dump('slot243.json',previous(opt.blokken,opt.werk))
    dump('slot121.json',current(opt.bron,opt.werk))
