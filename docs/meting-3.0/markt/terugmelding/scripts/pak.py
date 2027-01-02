"""Vergelijk de oorspronkelijke gecommitteerde ZIP-bundel met haar eigen controledigest."""
from pathlib import Path
import hashlib,io,subprocess,sys,zipfile
repo,rev=sys.argv[1:3]
def run(*arguments):
    return subprocess.check_output(['git','-C',repo,*arguments])
commit=run('rev-parse',rev).decode().strip()
name=next(s for s in run('ls-tree','--name-only',rev).decode().splitlines()if s.endswith('-Pages.zip'))
raw=run('show',rev+':'+name)
z=zipfile.ZipFile(io.BytesIO(raw))
p=z.read('world/game-worker.js')
h=hashlib.sha256(p).hexdigest()
print(commit,name,hashlib.sha256(raw).hexdigest(),h)
if '--bewaar' in sys.argv:
    out=Path(commit[:7]);out.mkdir(exist_ok=True)
    (out/'controle.txt').write_text(' '.join([commit,name,hashlib.sha256(raw).hexdigest(),h]))
    (out/'worker.js').write_bytes(p)
    for k in ['src/bundles.json','tools/simulate.mjs','tools/decision-audit.mjs','tests/openingO42.mjs']:
        if not subprocess.run(['git','-C',repo,'cat-file','-e',rev+':'+k],stderr=subprocess.DEVNULL).returncode:
            (out/Path(k).name).write_bytes(run('show',rev+':'+k))
