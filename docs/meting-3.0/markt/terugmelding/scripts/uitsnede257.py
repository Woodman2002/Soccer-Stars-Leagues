"""Bewaar de afzonderlijke oorspronkelijke gebeurtenissen waarop de onafhankelijke vergelijking rust."""
from pathlib import Path
import gzip,sys,hashlib,json,shutil,subprocess,tempfile
base=Path('bewijs');output=base/'neutraal'
def digest(path):
    with path.open('rb') as f:return hashlib.file_digest(f,'sha256').hexdigest()
files=['mededinging49.py','vrijeopening49.py','round-pool.mjs']
summaries=['season-1-opening.json.gz','season-1-deadline.json.gz']
events='season-1-events.jsonl.gz'
if len(sys.argv)>1:
    z=Path(sys.argv[1]);sim=z/'dist/sim-23901-20'
    output.mkdir(exist_ok=True)
    inputs={k:z/'tools'/k for k in files};inputs.update({k:sim/k for k in summaries})
    hashes={v.name:digest(v)for v in [*inputs.values(),sim/events]}
    for k,v in inputs.items():shutil.copyfile(v,output/k)
    ids={p['id']for p in json.load(gzip.open(sim/summaries[0]))['freeRegistration42']}
    results=[]
    with gzip.open(sim/events)as src:
        for line in src:
            if b'"event":"fee-opening"'in line:continue
            if b'"day":28,"event":'in line[:55]:break
            e=json.loads(line)
            if e['day']>26:break
            if e.get('player')in ids and e.get('event')in ['follow','free-proposal','negotiation','international-terms','live-choices44','signed']:
                results.append(line)
    (output/events).write_bytes(gzip.compress(b''.join(results),mtime=0))
    manifest=dict(origineel=hashes,bewaard={k:digest(output/k)for k in [*inputs,events]},geselecteerd=len(results))
    (output/'bron.json').write_text(json.dumps(manifest,indent=2))
meta=json.loads((output/'bron.json').read_text())
for name,known in meta['bewaard'].items():assert digest(output/name)==known
assert sum(1 for _ in gzip.open(output/events))==meta['geselecteerd']
with tempfile.TemporaryDirectory()as d:
    expected=base/'v257-regulier.json.gz'
    calculated=Path(d)/expected.name
    subprocess.run([sys.executable,'-B',output/'mededinging49.py',output,calculated],check=True)
    assert gzip.decompress(calculated.read_bytes())==gzip.decompress(expected.read_bytes())
    print(meta['geselecteerd'],'oorspronkelijke regels en dezelfde afzonderlijke vergelijking')
