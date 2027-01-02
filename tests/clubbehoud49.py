"""Heropen een lokale 2.48-carrière en een 3.0-duel van vóór de clubwissel.

python3 tests/clubbehoud49.py <2.48-Pages.zip> <3.0-voor-Pages.zip> [--actueel ZIP] [--beeld PNG]
De twee oude scripts moeten de hieronder gecontroleerde versies zijn. Alleen
de oude testbrowser maakt de spelstanden. De proef gebruikt een leeg tijdelijk
profiel zonder netwerktoegang en laat drie normale pagina's dezelfde origin delen.
"""
import argparse
from hashlib import sha256
import json
import mimetypes
from pathlib import Path
from shutil import which
from urllib.parse import urlparse
from zipfile import ZipFile

from playwright.sync_api import sync_playwright, expect

ROOT = Path(__file__).resolve().parents[1]
# Uit de betreffende src/bundles.json in de volgorde MODULES. Gebruik deze
# posities alleen als de volledige oorspronkelijke UI overeenkomt.
MODULES = {'C':'world/career.js', 'S':'world/storage.js', 'U':'ui/shared.js',
           'R':'ui/rivalry.js', 'I':'world/investment.js'}
OLD = (
    ('ac28210129d073b73af6f286bd6c969af6a10e65c4f4f9de07ad17fda996a8e9', [53,54,9,61,70]),
    ('a4e651663cb8faee0ba3b94a4b8e54006d64ccbff605db82cc984f8758580389', [54,55,9,62,71]),
)
# Vergelijk de echte boekingen, spelers, sterktes, inschrijving, afspraken en
# duels vóór de update, direct na teruglezen en na import als afzonderlijke kopie.
SNAPSHOT = """window.fingerprint49=async w=>{
 const ids=['c66','c67','c133','c55','c57','c64','c65','c125'];
 const text=JSON.stringify([w.club,w.year,w.day,w.custom,w.strength,w.pyramid,w.registered42,
    w.fixtures,w.history,w.globe20?.rivals,ids.map(id=>w.teams[id])]);
 const sum=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(text));
 return Array.from(new Uint8Array(sum),n=>n.toString(16).padStart(2,'0')).join('');
};"""
STORE = """async old=>{
 const w=old?C.createWorld('c66',23901):C.createWorld('c133',23903,['c133','c135','c66','c67']);
 let x=null;
 if(!old){
  const f=w.fixtures.find(f=>f.day===1&&[f.h,f.a].includes(w.club));
  w.day=f.day;
  x={m:C.matchFor(w,f),worldId:w.id,year:w.year,fid:f.id,controls:[f.h===w.club?0:1]};
 }
 if(!S.validWorld(w))throw Error('Wereld ongeldig');
 await S.saveWorld(w,false,x);
 return [w.id,w.teams[w.club].name,x?.fid,w.fixtures.length,await fingerprint49(w)];
}"""
CHECK = """async ([key,i])=>{
 const w=await S.read(key),m=await S.read('match/'+key);
 if(!S.validWorld(w))throw Error('Oude wereld ongeldig');
 if(!w.custom){
  const shifted=['c55','c57','c64','c65','c125'];
  if(String(shifted.map(id=>w.teams[id].division))!=='2,2,3,3,2')throw Error('Oude klasse vervangen');
  if(['c900066','c900067','c900133'].some(id=>w.teams[id]))throw Error('Dubbele club');
 }
 const before=await fingerprint49(w);
 const seen=n=>['c66','c67','c133'].map(id=>{
  const t=n.teams[id];
  if(!U.crest(t).includes(t.logo))throw Error('Onjuist wapen '+id);
  return [t.name,t.division,I.originalName(t),t.logo];
 });
 const data=await S.readBackupFile(await S.backupFile({format:'ssl-backup-1',w,match:m}));
 const id='ssl-398'+i+'-import';
 await S.importBackup(data,id);
 const v=await S.read(id),x=await S.read('match/'+id);
 if(JSON.stringify(seen(w))!==JSON.stringify(seen(v)))throw Error('Andere teams');
 await Promise.all(seen(v).map(async t=>{const img=new Image();img.src=t[3];await img.decode()}));
 if(x&&x.worldId!==id)throw Error('Verkeerde carrière voor duel');
 if(x&&JSON.stringify(m.m.teams)!==JSON.stringify(x.m.teams))throw Error('Andere opstelling');
 await S.saveWorld(v);
 const z=await S.read(id);
 if(before!==await fingerprint49(z))throw Error('Gegevens gewijzigd bij import');
 return [z.teams[z.club].name,x?.fid,z.fixtures.length,before,seen(z),R.rivalry('c133','c135')];
}"""


def run(browser, files, shot):
    names=json.loads((ROOT/'src/bundles.json').read_text())['ui/game.js']
    versions=[]
    for i,archive in enumerate(files):
        with ZipFile(archive) as z:
            code=z.read('ui/game.js')
        digest=sha256(code).hexdigest()
        if i<len(OLD):
            expected,numbers=OLD[i]
            assert digest==expected, (archive,expected,digest)
        else:
            assert b'c900066' in code and b'c900133' in code
            numbers=[names.index(s) for s in MODULES.values()]
        print(archive,digest,flush=True)
        expose=''.join(f'\nwindow.{name}=module{n};' for name,n in zip(MODULES,numbers))
        versions.append((archive,code+(expose+'\n'+SNAPSHOT).encode()))

    # Wissel uitsluitend de lokale uitgave. De opslag en tabbladorigin
    # blijven gelijk. Gebruik de echte scripts, met alleen testtoegang.
    context=browser.new_context(locale='nl-NL',viewport={'width':390,'height':844},service_workers='block')
    errors=[]
    def tab(i):
        archive,script=versions[i]
        p=context.new_page()
        def local(route):
            uri=urlparse(route.request.url)
            if uri.netloc!='ssl.localhost':
                route.abort()
                return
            path=uri.path[1:] or 'index.html'
            with ZipFile(archive) as z:
                if path not in z.namelist():
                    route.fulfill(status=404,body=b'')
                    return
                data=script if path=='ui/game.js' else z.read(path)
            route.fulfill(status=200,content_type=mimetypes.guess_type(path)[0] or 'application/octet-stream',
                          headers={'Cache-Control':'no-store'},body=data)
        p.route('**/*',local)
        p.on('pageerror',lambda e: errors.append(str(e)))
        p.goto('https://ssl.localhost/')
        p.locator('[data-act=import]').wait_for()
        return p

    records=[]
    for index in range(len(OLD)):
        p=tab(index)
        records.append(p.evaluate(STORE,index==0))
        p.close()
    p=tab(2)
    for i,(key,name,fid,games,signature) in enumerate(records):
        expect(p.locator('#saves')).to_contain_text(name)
        row=p.evaluate(CHECK,[key,i])
        assert row[:4]==[name,fid,games,signature],row
        assert [x[:3] for x in row[4]]==[
            ['Oxford United',4,'Kassam Stadium'],
            ['Plymouth Argyle',4,'Home Park'],
            ['Mirandés',3,'Estadio Municipal de Anduva']],row
        assert row[5]=='Derbi del Ebro',row
        print(key,row,flush=True)
    p.close()
    p=tab(2)
    expect(p.locator('#saves .save31')).to_have_count(4)
    p.locator('#saves details summary').first.click()
    p.locator('[data-act="load:'+records[0][0]+'"]').first.click()
    expect(p.locator('body')).to_contain_text('Selectie',timeout=20000)
    assert 'Oxford United' in p.locator('body').inner_text()
    for logo in ['oxford-united','plymouth-argyle']:
        expect(p.locator(f'img[src="./logos/{logo}.webp"]:visible').first).to_be_visible()
    if shot:
        p.screenshot(path=shot)
    p.close()
    # Ook het aan een geïmporteerde carrière gekoppelde duel moet te
    # hervatten zijn. De twee teamnummers blijven die van het oude duel.
    p=tab(2)
    p.locator('#saves details summary').first.click()
    p.locator('[data-act="load:ssl-3981-import"]').first.click()
    play=p.locator('[data-act="cplay"]:visible').first
    expect(play).to_have_text('Duel hervatten',timeout=20000)
    play.click()
    expect(p.locator('#arena22')).to_be_visible(timeout=20000)
    print(p.locator('body').inner_text()[:250],flush=True)
    if shot:
        p.screenshot(path=shot.with_name(shot.stem+'-duel.png'))
    assert not errors,errors
    context.close()


if __name__=='__main__':
    args=argparse.ArgumentParser(description=__doc__)
    args.add_argument('oud',type=Path)
    args.add_argument('voor',type=Path)
    args.add_argument('--actueel',type=Path)
    args.add_argument('--beeld',type=Path)
    a=args.parse_args()
    current=a.actueel or ROOT/'dist'/('Soccer-Stars-Leagues-'+(ROOT/'VERSION').read_text().strip()+'-Pages.zip')
    with sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=which('chromium') or which('google-chrome'))
        run(browser,[a.oud,a.voor,current],a.beeld)
        browser.close()
    print('Oude carrières, divisies en hervat duel gecontroleerd in IndexedDB en als losse kopie.')
