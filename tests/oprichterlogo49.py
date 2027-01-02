"""Eerste oprichterslogo en herstel van oudere, lege tegels met hetzelfde nummer."""
from argparse import ArgumentParser
import json
import mimetypes
from pathlib import Path
from shutil import which
from urllib.parse import urlparse
from zipfile import ZipFile
from playwright.sync_api import sync_playwright,expect

ROOT=Path(__file__).resolve().parents[1]
# Registreer alleen de lokale leesopdrachten van het hoofdmenu.
OBSERVE="""
window.rows49=[];
for(const key of ['get','getAll','put']){
 const original=IDBObjectStore.prototype[key];
 IDBObjectStore.prototype[key]=function(v,...args){
  if(this.name==='records'&&(key!=='get'||typeof v==='string'&&v.startsWith('ssl-')))
    rows49.push(key==='get'?v:key);
  return original.call(this,v,...args);
 };
}
"""
# Maak uitsluitend in het lege browserprofiel twee oudere, herkenbare
# gevallen. Beiden hebben c272. De kopie krijgt een ander ontwerp.
LEGACY="""async id=>{
 const a=await S.read(id),b=structuredClone(a),c=structuredClone(a);
 b.id='ssl-23902-andere';c.id='ssl-23903-goed';
 const t=b.teams.c272;
 Object.assign(t.founded21,{short:'TW',shape:'Rond',colour:'#68002b',mark:'Ster'});
 t.name='Tweede Club';
 delete t.logo;
 const wanted=U.emblem22(t.founded21);
 await S.saveWorld(b);
 if((await S.read('meta/'+b.id)).team31.logo!==wanted)throw Error('Geen wapen bij import');
 await S.saveWorld(c);
 const db=await S.database();
 await new Promise((ok,no)=>{
  const tx=db.transaction('records','readwrite'),s=tx.objectStore('records');
  for(const key of [id,b.id]){
   const w=s.get(key),m=s.get('meta/'+key);
   w.onsuccess=()=>{delete w.result.teams.c272.logo;s.put(w.result,key)};
   m.onsuccess=()=>{delete m.result.team31.logo;s.put(m.result,'meta/'+key)};
  }
  tx.oncomplete=ok;
  tx.onabort=()=>no(tx.error);
 });
 return [wanted,b.id,c.id];
}"""

def run(browser,archive,folder=None):
    names=json.loads((ROOT/'src/bundles.json').read_text())['ui/game.js']
    with ZipFile(archive) as z:
        code=z.read('ui/game.js')
        for key,path in [('C','world/career.js'),('S','world/storage.js'),('D','world/deals.js'),('U','ui/shared.js')]:
            code+=f'\nwindow.{key}=module{names.index(path)};'.encode()
        code+=OBSERVE.encode()
        def local(route):
            uri=urlparse(route.request.url)
            if uri.netloc!='ssl.localhost':
                route.abort()
                return
            path=uri.path[1:] or 'index.html'
            if path not in z.namelist():
                route.fulfill(status=404,body=b'')
                return
            body=code if path=='ui/game.js' else z.read(path)
            route.fulfill(content_type=mimetypes.guess_type(path)[0] or 'application/octet-stream',body=body)
        errors=[]
        context=browser.new_context(service_workers='block',locale='nl-NL',viewport={'width':390,'height':844})
        context.route('**/*',local)
        def tab():
            p=context.new_page()
            p.on('pageerror',lambda error:errors.append(str(error)))
            p.goto('https://ssl.localhost/')
            p.locator('[data-act=import]').wait_for()
            return p
        p=tab()
        key=p.evaluate("""async()=>{
          const w=C.createWorld(null,23901);
          if(!D.payPrivate21(w,8200,'Werkgever','c1'))throw Error('kas');
          await S.saveWorld(w);
          return w.id
        }""")
        p.close()
        p=tab()
        def click(action):
            p.locator('[data-act="'+action+'"]:visible').first.click()
        for k in ['load:'+key,'tab:Menu','go15:Eigendom:','go15:Eigendom:Oprichten']:
            click(k)
        p.select_option('#ownLand21','Engeland')
        p.fill('#ownPlace21','Kade')
        p.locator('.steps30 [data-step30="2"]').click()
        p.fill('#ownName21','Sportclub Ruit')
        p.fill('#ownShort21','SCR')
        p.select_option('#ownShape21','Ruit')
        crest=p.locator('#preview22 figure img').first.get_attribute('src')
        p.locator('.steps30 [data-step30="3"]').click()
        p.fill('#ownStadium21','Eigen Park')
        p.select_option('#ownWait21','Volgend seizoen')
        p.locator('.steps30 [data-step30="4"]').click()
        p.fill('#ownCapital21','2000000')
        click('own21:review22')
        click('own21:found')
        expect(p.locator('#sheet')).to_contain_text('Je club is opgericht',timeout=20000)
        click('close')
        expect(p.locator('.oaBanner42')).to_contain_text('Sportclub Ruit')
        assert p.locator('.oaBanner42 img.crest').first.get_attribute('src')==crest
        assert p.evaluate("""async ([id,crest])=>{
          const w=await S.read(id),m=await S.read('meta/'+id);
          return w.teams.c272.logo===crest&&m.team31.logo===crest;
        }""",[key,crest])
        p.close()
        p=tab()
        assert p.evaluate('rows49')==[]
        assert p.locator('.hero31 .main31 img').get_attribute('src')==crest
        wanted,other,ready=p.evaluate(LEGACY,key)
        assert wanted!=crest
        p.close()
        p=tab()
        rows=p.evaluate('rows49')
        assert sorted(rows)==sorted([other,key]),rows
        p.locator('#saves details summary').click()
        items=p.locator('#saves .save31')
        expect(items).to_have_count(3)
        for row in items.all():
            image=row.locator('img').first
            assert image.get_attribute('src')==(wanted if 'Tweede Club' in row.inner_text() else crest)
            image.evaluate('img=>img.decode()')
        meta=p.evaluate("""async id=>(await S.read('meta/'+id)).team31""",key)
        assert not meta.get('logo')
        if folder:
            p.screenshot(path=folder/'eigen-clubs.png',full_page=True)
        p.close()
        assert not errors,errors
        context.close()
    print('Directe opslag en twee eerdere logo’s gecontroleerd. Extra leesopdrachten',rows)

if __name__=='__main__':
    args=ArgumentParser()
    args.add_argument('--zip',type=Path)
    args.add_argument('--beelden',type=Path)
    a=args.parse_args()
    version=(ROOT/'VERSION').read_text().strip()
    with sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=which('chromium') or which('google-chrome'))
        run(browser,a.zip or ROOT/'dist'/f'Soccer-Stars-Leagues-{version}-Pages.zip',a.beelden)
        browser.close()
