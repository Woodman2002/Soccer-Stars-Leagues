"""Bewaar aangrenzende dagstanden samen, zonder de originele meetbestanden te wijzigen."""
from pathlib import Path
import gzip, hashlib, subprocess, json, sys, tempfile
from zipfile import ZipFile, ZIP_STORED
repo=Path(__file__).resolve().parents[1]
restore=repo/'tools'/'herstelpunten45.mjs'
def digest(path):
 with path.open('rb') as f:return hashlib.file_digest(f,'sha256').hexdigest()
def archived_days(src,cache,stopped=False):
 """A previously packed day may have no additional loose copy.

 The saved manifest is a complete list including dual SHA checks. Test
 both the packed and loose versions before accepting mixed storage.
 """
 marker=src/'dagstanden45.json'
 if not marker.exists():return {}
 series=json.loads(marker.read_text())
 files={}
 for key,check in series.items():
  y=int(key)
  index=cache/f'S{y}.json'
  data=cache/f'S{y}.v8.zst'
  if digest(index)!=check:raise ValueError(index)
  book=json.loads(index.read_text())
  assert y==book['year'] and book['stopped']==stopped and digest(data)==book['series']
  assert book['tool']==digest(restore)
  if not stopped:assert len(book['items'])==52
  assert len({x['file'] for x in book['items']})==len(book['items'])
  for item in book['items']:
   file=src/item['file']
   assert file.parent==src and file.name.startswith('before-'+str(y)+'-')
   assert not file.exists() or digest(file)==item['gzip']
   files[file]=item['gzip']
 return files

def pack(src,cache,year,*,stopped=False):
 cache.mkdir(exist_ok=True,parents=True)
 names=sorted(src.glob(f'before-{year}-*.v8.gz'),key=lambda f:(int(f.name.split('-')[2].split('.')[0]),'close' in f.name))
 if stopped:assert src.parent.name.startswith('poging')
 else:assert (src/f'after-{year}.v8').exists()
 index=cache/f'S{year}.json'
 data=cache/f'S{year}.v8.zst'
 record=src/'dagstanden45.json'
 if record.exists() and str(year) in json.loads(record.read_text()):
  sums={f.name:h for f,h in archived_days(src,cache,stopped).items() if f.name.startswith('before-'+str(year)+'-')}
  assert set(f.name for f in names)<=set(sums)
  assert sums and (stopped or len(sums)==52)
  subprocess.run(['node',restore,index,'--check'],check=True)
  return index,data
 assert names and (stopped or len(names)==52)
 sums={f.name:digest(f) for f in names}
 if data.exists() and index.exists():
  book=json.loads(index.read_text())
  if book.get('stopped',False)==stopped and book['series']==digest(data) and book['tool']==digest(restore) and {e['file']:e['gzip'] for e in book['items']}==sums:return index,data
 with tempfile.TemporaryDirectory(dir=cache) as tmp:
  z=Path(tmp)/data.name
  out=Path(tmp)/index.name
  rows=[]
  with subprocess.Popen(['zstd','-q','--long=28','-3','--single-thread','-o',str(z)],stdin=subprocess.PIPE) as p:
   with p.stdin:
    for f in names:
     with gzip.open(f,'rb') as h:raw=h.read()
     p.stdin.write(raw)
     rows.append(dict(file=f.name,size=len(raw),raw=hashlib.sha256(raw).hexdigest(),gzip=sums[f.name]))
   assert p.wait()==0
  out.write_text(json.dumps(dict(year=year,stopped=stopped,items=rows,series=digest(z),tool=digest(restore)),indent=1))
  subprocess.run(['node',restore,out,'--check'],check=True)
  z.replace(data)
  out.replace(index)
 print('S',year,sum(f.stat().st_size for f in names),'naar',data.stat().st_size,flush=True)
 return index,data
def ship_days(src,dest,cache,n):
 label=f'Herstelpunten-S{n}-S{n+1}'
 path=dest/(label+'.zip')
 files=[restore]+[entry for y in (n,n+1) for entry in pack(src,cache,y)]
 note=f"""Herstelpunten van seizoen {n} en {n+1}
Pak de ZIP uit en voer vanuit de uitgepakte map de volgende opdrachten uit.
Gebruik Node 24.22.3 op Linux voor identiek gecomprimeerde bestanden.

node herstelpunten45.mjs S{n}.json --check
node herstelpunten45.mjs S{n+1}.json --check

Vervang --check door het pad naar Soccer-Stars-Leagues/dist/sim-23901-20
om de oorspronkelijke before-bestanden terug te zetten. Bestaande bestanden
die afwijken worden niet overschreven. De index vermeldt voor elk bestand
de lengte in bytes voor gzip en SHA-256 voor en na gzip. De v8.zst-reeks
bevat achtereenvolgens de ongewijzigde V8-gegevens zoals vermeld in de index.
Het herstelprogramma controleert alleen bytes en leest zelf geen spelobjecten.
Gebruik de importeerbare JSON-back-up om seizoen 11 op een telefoon te spelen.
"""
 with ZipFile(path,'w',compression=ZIP_STORED) as z:
  for f in files:z.write(f,f.name)
  z.writestr('CONTROLE-'+label+'.sha256',''.join(f'{digest(f)}  {f.name}\n' for f in files))
  z.writestr('UITLEG.txt',note)
 with ZipFile(path) as z:
  assert z.testzip() is None
  for f in files:
   with z.open(f.name) as h:assert hashlib.file_digest(h,'sha256').hexdigest()==digest(f)
 print(label,path.stat().st_size,flush=True)
 return path
if __name__=='__main__':
 pack(Path(sys.argv[1]),Path(sys.argv[2]),int(sys.argv[3]))
