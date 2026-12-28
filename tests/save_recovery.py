"""Echte IndexedDB, abrupte tabsluiting en een opgelegd opslagquotum in Chromium."""
from functools import partial
from http.server import ThreadingHTTPServer
import json
from pathlib import Path
from shutil import which
from tempfile import TemporaryDirectory
from threading import Thread
from zipfile import ZipFile
from playwright.sync_api import sync_playwright, expect
from wacht import wacht
from browser import Handler, DIST, ROOT, ZIP
from coach_upgrade import click

SETUP = """async ()=>{
 const w=C.createWorld('c0',17451,['c0','c1','c2','c3']);
 w.perHalf=6;
 C.advance(w,{until:5,stop:false});
 await S.saveWorld(w);
 const meta=await S.read('meta/'+w.id);
 if(!Object.keys(meta.reports).length)throw Error('Geen rapporten');

 const original=IDBObjectStore.prototype.put,changes=[];
 IDBObjectStore.prototype.put=function(v,k){changes.push(k);return original.call(this,v,k)};
 try{
  w.perHalf=10;await S.saveWorld(w);
  if(changes.some(Array.isArray))throw Error('Ongewijzigde verslagen opnieuw geschreven');
  w.perHalf=6;
  C.advance(w,{until:9,stop:false});
  await S.saveWorld(w);
  if(changes.filter(Array.isArray).length!==1)throw Error('Verkeerde speeldagen herschreven');
 }finally{IDBObjectStore.prototype.put=original}
 const state=await S.read(w.id);
 if(JSON.stringify(state)!==JSON.stringify(w)||!S.validWorld(state))throw Error('Herlaadverschil');
 const before=await S.read('meta/'+w.id);
 return {id:w.id,year:w.year,day:w.day,games:w.fixtures.filter(f=>f.sc).length,changes,
  before,world:JSON.stringify(w),size:(await S.careerInfo(w.id)).bytes};
}"""

# Keep the real transaction active with successive reads until the tab
# is closed. No artificial abort. A successful put is not a commit.
CLOSING = """async id=>{
 const w=await S.read(id);
 w.perHalf=25;
 C.advance(w,{until:13,stop:false});
 const put=IDBObjectStore.prototype.put;
 IDBObjectStore.prototype.put=function(value,key){
  const r=put.call(this,value,key);
  if(key==='meta/'+id){
   r.addEventListener('success',()=>{
    const wait=()=>{this.getKey(key).onsuccess=wait};
    wait();window.pendingSave={day:w.day,revision:value.revision44,parts:Object.keys(value.reports).length};
   })
  }
  return r;
 };
 S.saveWorld(w,false,{worldId:id,interrupted:true}).then(()=>window.early=true);
}"""

SAME = """async ({id,world,before})=>{
 const w=await S.read(id),meta=await S.read('meta/'+id);
 return JSON.stringify(w)===world&&JSON.stringify(meta)===JSON.stringify(before)&&
   !(await S.read('match/'+id))&&(await S.keys()).length===2+Object.keys(before.reports).length;
}"""


def run(browser, url, path):
    context = browser.new_context(locale='nl-NL', service_workers='block', viewport={'width': 390, 'height': 850})
    script = (path/'ui/game.js').read_text()
    modules = json.loads((ROOT/'src/bundles.json').read_text())['ui/game.js']
    script += '\nwindow.S=module%d;window.C=module%d;' % (modules.index('world/storage.js'), modules.index('world/career.js'))
    context.route('**/ui/game.js', lambda r: r.fulfill(body=script, content_type='application/javascript'))
    p = context.new_page()
    p.goto(url)
    initial = p.evaluate(SETUP)
    print({k: v for k,v in initial.items() if k not in ('world','before')},flush=True)
    p.evaluate(CLOSING, initial['id'])
    wacht(p, '!!window.pendingSave')
    pending = p.evaluate('window.pendingSave')
    assert pending['parts']>len(initial['before']['reports']) and not p.evaluate('window.early')
    print('Schrijven bevestigd door IndexedDB, transactie nog open',pending,flush=True)
    p.close(run_before_unload=False)
    p = context.new_page()
    p.goto(url)
    assert p.evaluate(SAME, initial)
    print('Na tabsluiting zijn de hele vorige wereld, metadata en alle speeldagen intact.',flush=True)
    p.locator('.hero31 [data-act^="load:"]').first.click()
    click(p,'rulesworld')
    p.select_option('#careerlength','16')
    session=context.new_cdp_session(p)
    session.send('Storage.overrideQuotaForOrigin',{'origin':url,'quotaSize':1})
    usage=session.send('Storage.getUsageAndQuota',{'origin':url})
    print('Opgelegd quotum',usage,flush=True)
    assert usage['overrideActive'] and usage['quota']<usage['usage']
    # Laat het al gereserveerde IndexedDB-schrijfbudget verlopen.
    p.wait_for_timeout(33000)
    probe=p.evaluate('''async()=>{
      try{await S.put('probe',new Blob([new Uint8Array(4_000_000)]));await S.remove('probe');return 'toegelaten'}catch(e){return [e.name,e.message]}
    }''')
    assert probe[0]=='QuotaExceededError',probe
    print('Schrijfproef',probe[0],flush=True)
    click(p,'setworld')
    expect(p.locator('#rescueSave')).to_be_visible(timeout=5000)
    print(p.locator('#sheet').inner_text(),flush=True)
    assert p.evaluate(SAME,initial)
    with p.expect_download() as save:
        p.locator('#rescueSave').click()
    copy=path/'emergency.json'
    save.value.save_as(copy)
    rescue=json.loads(copy.read_bytes())
    assert rescue['w']['perHalf']==16 and rescue['w']['fixtures']==json.loads(initial['world'])['fixtures']
    session.send('Storage.overrideQuotaForOrigin',{'origin':url})
    p.reload()
    with p.expect_file_chooser() as picker:
        click(p,'import')
    picker.value.set_files(copy)
    expect(p.locator('#saves summary')).to_contain_text('2 carrières')
    assert p.evaluate("""async input=>{
      const id=(await S.keys()).find(k=>typeof k==='string'&&k.startsWith('ssl-')&&k!==input.id);
      if(!id)return false;
      const w=await S.read(id);
      return w.perHalf===16&&JSON.stringify(await S.read(input.id))===input.world
    }""",initial)
    print('Noodkopie met de nieuwe instelling apart geopend. Oude stand intact.',flush=True)
    assert p.evaluate("""async id=>{
      const w=await S.read(id),cs=window.CompressionStream,ds=window.DecompressionStream;
      const n=()=>S.keys().then(keys=>keys.filter(x=>Array.isArray(x)&&x[0]===id).length);
      try{
       window.CompressionStream=window.DecompressionStream=undefined;
       await S.saveWorld(w);
       if(await n()||JSON.stringify(w)!==JSON.stringify(await S.read(id)))return false;
      }finally{window.CompressionStream=cs;window.DecompressionStream=ds}
      await S.saveWorld(w);
      const parts=(await S.keys()).filter(x=>Array.isArray(x)&&x[0]===id);
      await S.remove(parts[0]);
      try{await S.read(id);return false}catch(e){if(!e.message.includes('ontbreekt'))throw e}
      await S.deleteWorld(id);
      return !await n()&&!await S.read(id)&&!await S.read('meta/'+id);
    }""",initial['id'])
    print('Zonder compressie identiek, missend deel blokkeert laden en verwijderen ruimt alle delen op.')
    context.close()


if __name__ == '__main__':
    with TemporaryDirectory(dir=DIST) as temp, sync_playwright() as pw:
        directory=Path(temp)
        with ZipFile(ZIP) as archive:
            archive.extractall(directory)
        server=ThreadingHTTPServer(('127.0.0.1',0),partial(Handler,directory=directory))
        Thread(target=server.serve_forever,daemon=True).start()
        b=pw.chromium.launch(executable_path=which('google-chrome') or which('chromium'))
        try:
            run(b,f'http://127.0.0.1:{server.server_port}/',directory)
        finally:
            b.close()
            server.shutdown()
            server.server_close()
