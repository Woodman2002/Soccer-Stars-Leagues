"""Controleer beide metingen van dezelfde 128 wedstrijden."""
import json
from pathlib import Path
from collections import Counter, defaultdict
from decimal import Decimal
folder=Path(__file__).parent
records=[json.loads(line,parse_float=Decimal) for line in (folder/'speeldag27.jsonl').read_text().splitlines()]
a,b=records[0]['sha256'],records[2]['sha256']
assert [r['sha256'] for r in records[::2]]==[a,b,b,a,a,b] and a!=b
assert len({r['before'] for r in records[1::2]})==len({r['after'] for r in records[1::2]})==1
clock=Counter()
for version,row in zip(records[::2],records[1::2],strict=True):
    assert row['exact'] and row['duels']==128 and row['day']==27 and row['endDay']==28
    assert row['after']==row['digest']
    clock[version['sha256']]+=row['bedienbaar']/Decimal(1000)
    print(version['sha256'][:7],row['bedienbaar']/Decimal(1000))
print('Totaal tot bedienbaar in seconden',clock[a],clock[b])
jobs=defaultdict(dict)
cpu=Counter()
for row in (folder/'duels27.tsv').read_text().splitlines():
    job,version,checksum,score,wall,process,thread=row.split('\t')
    assert version not in jobs[int(job)]
    jobs[int(job)][version]=(checksum,score)
    cpu[version,'process']+=int(process)
    cpu[version,'thread']+=int(thread)
assert set(jobs)==set(range(128))
for job in jobs.values():assert job['origineel']==job['bouw286']
print('128 gelijke uitkomsten, rekentijd in milliseconden',cpu)
