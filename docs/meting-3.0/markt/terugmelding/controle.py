"""Herbouw gepubliceerde tabellen in een tijdelijke map vanuit bewaarde spelgebeurtenissen."""
import gzip,hashlib,json,shutil,subprocess,sys,tempfile
from pathlib import Path
src=Path(__file__).resolve().parent
repo=src.parents[3]
def sha256(p):return hashlib.sha256(p.read_bytes()).hexdigest()
def compare(a,b):assert a.read_bytes()==b.read_bytes(),str(a)+' verschilt van '+str(b)
def run(work,script,*args,out=None,verbose=False):
    executable=['node']if script.endswith('.mjs')else[sys.executable,'-B']
    call=subprocess.run([*executable,script,*args],cwd=work,capture_output=True)
    if call.returncode:
        sys.stderr.buffer.write(call.stderr)
        raise SystemExit(call.returncode)
    if out:(work/'bewijs'/out).write_bytes(call.stdout)
    if verbose:print(call.stdout.decode().strip())
def check(work):
    folder=work/'bewijs';folder.mkdir()
    for path in (src/'scripts').iterdir():
        if path.is_file()and path.suffix in ['.py','.mjs','.sh']:shutil.copyfile(path,work/path.name)
    files=json.loads((src/'bron'/'inhoud.json').read_text())
    for name,digest in files.items():
        path=src/'bron'/name
        assert sha256(path)==digest,'Versie wijkt af voor '+name
        if name.endswith('.json.gz')and not name.startswith('neutraal/')and not name.startswith('v257-regulier'):
            (folder/path.stem).write_bytes(gzip.decompress(path.read_bytes()))
        else:
            (folder/name).parent.mkdir(exist_ok=True)
            shutil.copyfile(path,folder/name)
    # Het onafhankelijke vergelijkingsscript gebruikt dezelfde twee oorspronkelijke verkenners.
    for script in ('vrijeopening49.py','mededinging49.py','round-pool.mjs'):
        shutil.copyfile(repo/'tools'/script,folder/'neutraal'/script)
    run(work,'uitsnede257.py',verbose=True)
    run(work,'controle241.py','--opgeslagen',out='uitslag241.jsonl')
    run(work,'checksingh.py',verbose=True)
    run(work,'kansen.py')
    revisions=['6ec28b8','a654648','2b79a90','3715973','e653bd9']
    run(work,'definities.py','v241s1','v241s2',*revisions,out='definities.txt')
    run(work,'controle-bewijs.py',out='afwijkingen.txt')
    run(work,'overzicht.py',verbose=True)
    run(work,'controle257.py')
    run(work,'controle-terugmelding.py',out='keten.txt')
    run(work,'contacten.py',out='contacten.jsonl')
    run(work,'controle-dossiers.mjs','--kas',verbose=True)
    run(work,'jeugd257.py',verbose=True)
    for name in ('personen.csv','personen257.csv','contacten-e653bd9.csv','contacten-v257.csv','keten.txt','contacten.jsonl'):
        compare(folder/name,src/'tabellen'/name)
    assert (src/'README.md').read_text().startswith((folder/'controle.md').read_text())
    outcome=json.loads((folder/'uitslag.json').read_text())
    assert len(outcome)==len(revisions)and {r['v']for r in outcome if r['vergelijking']}==set(revisions)
    print('Alle vijf versies met en zonder meting gelijk. Alle gepubliceerde tabellen gelijk.')
if __name__=='__main__':
    if not __debug__:raise SystemExit('Voer de controle zonder -O uit.')
    if len(sys.argv)==3 and sys.argv[1]=='--bewaar':
        target=Path(sys.argv[2]).resolve()
        target.mkdir(exist_ok=False)
        check(target)
    elif len(sys.argv)==1:
        with tempfile.TemporaryDirectory()as d:check(Path(d))
    else:raise SystemExit('Gebruik controle.py [--bewaar nieuwe-map]')
