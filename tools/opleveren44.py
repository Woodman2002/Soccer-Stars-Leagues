"""Reproduce the delivery in the workspace from a clean, verified checkout.

The Pages build stays separate. This does not start or resume a career.
"""
from pathlib import Path
from zipfile import ZipFile, ZIP_STORED, ZIP_DEFLATED
import hashlib, json, subprocess
from herstelarchief45 import ship_days, pack, restore, archived_days

repo=Path(__file__).resolve().parents[1]
parent=repo.parent
docs=parent/'Onderzoek-2.44'
version=(repo/'VERSION').read_text().strip()
dest=parent/('SSL-'+version)
src=repo/'dist/sim-23901-20'
stem='Soccer-Stars-Leagues-'+version+'-'
package='Soccer-Stars-Leagues-'+(repo/'VERSION').read_text().strip()+'-Pages.zip'
base='cf67acc8bcc8ad0e503b2cdbffc6aee8900d4dbd'
def sha(path):
 with path.open('rb') as f:return hashlib.file_digest(f,'sha256').hexdigest()
def git(*args):
 return subprocess.check_output(['git',*args],cwd=repo)
def files(folder):
 return [x for x in sorted(folder.rglob('*')) if x.is_file() and not x.is_symlink() and '__pycache__' not in x.parts]
def marker(d):
 return ''.join(f'{sha(x)}  {x.relative_to(parent)}\n' for x in d)
def ship(label,items):
 assert len(items)==len(set(items)) and len(items)>0
 path=dest/(label+'.zip')
 manifest=marker(items)
 with ZipFile(path,'w',allowZip64=True) as z:
  for x in items:
   z.write(x,x.relative_to(parent).as_posix(),compress_type=ZIP_STORED if x.suffix in ('.gz','.zip') else ZIP_DEFLATED,compresslevel=5)
  z.writestr('CONTROLE-'+label+'.sha256',manifest)
 with ZipFile(path) as z:
  assert z.testzip() is None
  assert len(z.infolist())==1+len(items)
 print(path.name,len(items),path.stat().st_size,flush=True)
 return path

def stopped_packages(stops):
 # Keep each trial in its own tree. The original, uncompressed state
 # and the exact original gzip stream have both been verified by pack.
 cache=parent/'SSL-oude-dagstanden'
 for first in range(0,len(stops),3):
  folders=stops[first:first+3]
  label='Afgebroken-pogingen-'+str(first+1)+'-'+str(first+len(folders))
  path=dest/(label+'.zip')
  commands=[]
  members={}
  hashes=[]
  for folder in folders:
   run=folder/'sim-23901-20'
   raw=files(folder)
   saved=archived_days(run,cache/folder.name,True)
   days=sorted(set(run.glob('before-*.v8.gz'))|set(saved))
   hashes.append(marker(raw))
   hashes.extend(f'{h}  {f.relative_to(parent)}\n' for f,h in saved.items() if not f.exists())
   members.update({f.relative_to(parent).as_posix():f for f in raw if f not in days})
   rel=run.relative_to(parent).as_posix()
   members[rel+'/herstelpunten45.mjs']=restore
   for y in sorted(set(int(f.name.split('-')[1]) for f in days)):
    entries=pack(run,cache/folder.name,y,stopped=True)
    for f in entries:members[rel+'/'+f.name]=f
    commands.append(f'node {rel}/herstelpunten45.mjs {rel}/S{y}.json {rel}')
  note=f"""Afgebroken proeven, buiten het eindresultaat

Na uitpakken vind je de invoer en logboeken onder Onderzoek-2.44.
Voor de exacte oorspronkelijke bestanden vóór een dag of jaarafsluiting
gebruik je in de uitgepakte hoofdmap deze opdrachten met Node 24.22.3
op Linux. Het script overschrijft geen bestaande bestanden.

"""+'\n'.join(commands)+f"""

Controleer daarna vanuit dezelfde map alle oorspronkelijke bestanden.
sha256sum --check CONTROLE-{label}.sha256

De dagstanden zijn van eerdere, onderbroken versies. De versies en redenen
staan in het verslag. Voor het spelen is er een aparte back-up van seizoen 11.
"""
  with ZipFile(path,'w',allowZip64=True) as z:
   for name,f in members.items():
    z.write(f,name,compress_type=ZIP_STORED if f.suffix in ('.gz','.zip','.zst') else ZIP_DEFLATED,compresslevel=5)
   z.writestr('CONTROLE-'+label+'.sha256',''.join(hashes))
   z.writestr('UITLEG.txt',note)
  with ZipFile(path) as z:
   assert z.testzip() is None and len(z.infolist())==len(members)+2
   for name,f in members.items():
    with z.open(name) as part:assert hashlib.file_digest(part,'sha256').hexdigest()==sha(f)
  print(path.name,len(members),path.stat().st_size,flush=True)
  yield path

def main():
 assert not git('status','--porcelain')
 tested=(docs/'controles/spelcommit.txt').read_text().strip()
 assert not git('diff',tested,'--','src','tests','public','VERSION',package,'tools/simulate.mjs','docs/44','docs/archief/44')
 for name in ['gebouwd.txt','bronnen.sha256','meting.sha256','poort.sha256']:
  subprocess.run(['sha256sum','-c','--quiet',docs/'controles'/name],cwd=repo,check=True)
 assert sha(src/'after-10.v8')==sha(src/'world.v8')
 assert len([r for r in (docs/'controles/sim.jsonl').read_text().splitlines() if json.loads(r).get('finished')])==10
 dest.mkdir(exist_ok=True)
 output=[repo/'dist'/(package),parent/(stem+'Onderzoek.html'),parent/(stem+'S11.json.gz')]
 for item in output:assert item.stat().st_size>10000
 bundle=dest/'Wijzigingen.bundle'
 git('bundle','create',str(bundle),'HEAD','^'+base)
 git('bundle','verify',str(bundle))
 archive=dest/'Broncode.zip'
 git('archive','--format=zip','--output='+str(archive),'--prefix=Soccer-Stars-Leagues/','HEAD','--','.',':(exclude)*-Pages.zip')
 with ZipFile(archive) as z:
  assert z.testzip() is None and not any(s.endswith('.zip') for s in z.namelist())
  assert 'Soccer-Stars-Leagues/VERSION' in z.namelist()
 changes=dest/'Bronwijzigingen.patch'
 changes.write_bytes(git('diff','--binary',base,'HEAD','--','.',':(exclude)*-Pages.zip'))
 output.extend([archive,bundle,changes])
 output.append(ship('Meetgegevens',files(docs/'data')+sorted(docs.glob('*.md'))))
 output.append(ship('Controles',files(docs/'controles')))
 stops=sorted((x for x in docs.glob('poging*') if x.is_dir()),key=lambda x:int(x.name[6:]))
 assert [x.name for x in stops]==['poging'+str(n+1) for n in range(len(stops))]
 output.extend(stopped_packages(stops))
 raw=files(src)
 daily=[x for x in raw if x.name.startswith('before-') and x.name.endswith('.v8.gz')]
 for f in archived_days(src,parent/('SSL-dagarchief-'+tested[:10])):
  if not f.exists():daily.append(f)
 after=[x for x in raw if x.name.startswith('after-') and x.name.endswith('.v8')]
 assert len(after)==10
 other=[x for x in raw if x not in daily+after and x.name!='world.v8']
 assert all(x.suffix in ('.gz','.json') for x in other),other
 output.append(ship('Beslissingen-en-metingen',other))
 output.append(ship('Jaaropeningen',after))
 for n in range(1,11,2):
  days=[x for x in daily if int(x.name.split('-')[1]) in (n,n+1)]
  assert len(days)==104,len(days)
  output.append(ship_days(src,dest,parent/('SSL-dagarchief-'+tested[:10]),n))
 record=dest/'LEESMIJ.md'
 record.write_text(f"""# Soccer Stars Leagues {version}

De speelbare ZIP, het zelfstandige HTML-onderzoek en het importbestand van seizoen 11 hebben ieder hun eigen download. De controlesommen in SHA256SUMS zijn relatief aan de map boven de bronmap.

**Spelrevisie** `{tested}`

**Bron met onderzoek** `{git('rev-parse','HEAD').decode().strip()}`

**Uitgangspunt 2.43** `{base}`

- Broncode bevat het hele project behalve de al afzonderlijk geleverde Pages-ZIP. Met Python 3 en `python3 tools/build.py --release` in de bronmap bouw je die ZIP opnieuw. Het verschilbestand laat ook de test- en documentatiewijzigingen zien. De Git-bundel bevat de lokale geschiedenis vanaf de genoemde basis inclusief de ZIP. Met die basis aanwezig kan Git de bundel controleren en inlezen.
- Meetgegevens bevat tabellen, de aanvullende onderzoeken en beide beoordelingen vooraf. Controles bevat de testlogboeken en de verificaties. De afgebroken pogingen zijn apart gehouden in groepen van drie. UITLEG.txt geeft de opdrachten om ook hun dagstanden exact terug te zetten.
- De ruwe dagboeken, clubboeken, opstellingen en marktkeuzes staan bij Beslissingen-en-metingen. De tien V8-bestanden bij Jaaropeningen zijn exact de bewaarde toestanden na iedere overgang. De laatste daarvan is tevens de eindtoestand van de simulator. De herstelpunten per twee seizoenen bevatten de ochtenden en de toestand voor afrekening. De dagstanden zijn per seizoen samen gecomprimeerd. Voer het meegeleverde herstelprogramma uit volgens UITLEG.txt om de 52 oorspronkelijke meetbestanden per jaar byte voor byte terug te zetten. De controlelijst in ieder dagarchief geldt vanuit de uitgepakte map.
- Alleen het gecomprimeerde JSON-bestand is een spelersback-up. Lees uitsluitend zelf geverifieerde V8-bestanden met dezelfde Node-versie als de simulatie. De beslislogboeken zijn gzip-bestanden met opeenvolgende leden. Python gzip leest al deze leden. Een regel is één registratie. Kolomnamen en berekeningen staan bij de meetprogramma’s en in docs/archief/verslag-2.44.md.
- Elk gegevensarchief bevat een lijst met SHA-256 per opgenomen bestand. Controleer de andere archieven vanaf de hoofdmap met `sha256sum -c CONTROLE-….sha256`. Een gewijzigde mapnaam vraagt om aanpassing van de controlepaden.
""")
 output.append(record)
 (dest/'SHA256SUMS').write_text(marker(output))
 subprocess.run(['sha256sum','-c','--quiet',dest/'SHA256SUMS'],cwd=parent,check=True)
if __name__=='__main__':main()
