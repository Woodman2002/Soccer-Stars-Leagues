"""Gebruik de bestaande, extern gecontroleerde Pages-uitgave zonder de hoofdcheckout te wijzigen."""
from pathlib import Path
import sys,hashlib,zipfile,shutil
path=Path(sys.argv[1]);out=Path(path.name);out.mkdir(exist_ok=True)
zipname=path/'getest.zip'
def h(p):return hashlib.sha256(p).hexdigest()
raw=zipfile.ZipFile(zipname).read('world/game-worker.js')
(out/'worker.js').write_bytes(raw)
(out/'controle.txt').write_text(' '.join([path.name,str(zipname),h(zipname.read_bytes()),h(raw)]))
for f in ['src/bundles.json','tests/free-fixture42.mjs']:
    source=path/f
    if not source.is_file():source=Path('bewijs')/(path.name.removeprefix('controle')+'-'+source.name)
    shutil.copyfile(source,out/Path(f).name)
print((out/'controle.txt').read_text())
