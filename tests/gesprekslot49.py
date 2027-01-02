"""Terug en Sluiten tijdens het vastleggen van een speelbelofte.
Vertraag alleen het einde van een echte lokale IndexedDB-transactie.
"""
from pathlib import Path
from shutil import which
from tempfile import TemporaryDirectory
from playwright.sync_api import sync_playwright,expect
from coach_upgrade import install,DIST,ZIP,export
from facilities import tap,load
from rolgesprek11 import prepare

def check(p,folder,pid,how,fail=False):
    p.emulate_media(reduced_motion='reduce')
    p.set_viewport_size(dict(width=320,height=568))
    load(p,folder/'start.json')
    p.set_default_timeout(30000)
    for act in ['tab:Selectie','go15:Selectie:Kleedkamer','talk20:'+pid]:tap(p,act)
    key='topic21:'+pid+':time'
    if not p.locator('[data-act="'+key+'"]:visible').count():
        p.locator('#thread31 details summary').filter(has_text='Mijn rol').tap()
    tap(p,key)
    tap(p,'reply21:'+pid+':minutes34:time')
    draft=p.locator('.choice34 b').inner_text()
    p.evaluate("""()=>{
      const initial=IDBObjectStore.prototype.put;
      window.writes49=0;
      IDBObjectStore.prototype.put=function(v,k){
        const result=initial.call(this,v,k);
        if(typeof k==='string'&&k.startsWith('meta/')){
          writes49++;
          const wait=()=>{
            if(window.finish49==='abort')this.transaction.abort();
            else if(!window.finish49)this.get(k).onsuccess=wait;
          };
          wait();
        }
        return result;
      };
    }""")
    p.locator('[data-act*=":confirm34:"]').tap()
    p.wait_for_function('()=>window.writes49===1')
    box=p.locator('#sheet')
    expect(box.locator('#options31')).to_have_attribute('inert','')
    if how=='close':box.locator('header .close').tap()
    elif how=='back':p.evaluate('history.back()')
    else:p.keyboard.press('Escape')
    expect(box).to_be_visible()
    expect(box.locator('[role=status]').filter(has_text='sluit')).to_be_visible(timeout=5000)
    p.evaluate('value=>window.finish49=value','abort' if fail else 'ok')
    expect(p.locator('body')).not_to_have_attribute('aria-busy','true',timeout=30000)
    assert p.evaluate('window.writes49')==1
    if fail:
        expect(box.locator('#rescueSave')).to_be_visible()
        assert p.reload().from_service_worker
    else:
        expect(box).to_be_hidden()
        assert p.reload().from_service_worker
    p.locator('.hero31 [data-act^="load:"]').first.tap()
    expect(p.locator('.bar15')).to_contain_text('PSV',timeout=45000)
    after=export(p,folder/'na.gz',download_timeout=90000)
    person=next(x for x in after['teams']['c0']['roster'] if x['id']==pid)
    promise=person['mood17'].get('promise20')
    if fail:assert not promise,promise
    else:assert promise and str(promise['goal']) in draft,(promise,draft)
    print(how,'afgebroken' if fail else 'bewaard',promise,flush=True)

if __name__=='__main__':
    with TemporaryDirectory(dir=DIST) as temp,sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=which('chromium'))
        try:
            root=Path(temp)
            pid=prepare(ZIP,root)
            for how,fail in [('close',False),('back',False),('escape',False),('close',True)]:
                with install(browser,ZIP,touch=True) as page:check(page,root,pid,how,fail)
        finally:browser.close()
