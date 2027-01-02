"""Keuzelijsten en de oude spelstanden bij een update op dezelfde lokale origin."""
from pathlib import Path
from zipfile import ZipFile
from urllib.parse import urlparse
from shutil import which
import mimetypes,sys
from playwright.sync_api import sync_playwright,expect
OLD={'c66','c67','c133'}
NEW={'c900066','c900067','c900133'}
LIST="""async field=>{
 const picker=document.querySelector('[data-field="'+field+'"]'),q=s=>picker.querySelector(s);
 const click=async node=>{
  if(!node)throw Error('Keuze ontbreekt in '+field);
  node.click();
  for(let i=0;i<10&&document.body.hasAttribute('aria-busy');i++)await Promise.resolve();
 };
 const rows=[];
 if(!q('[data-act^="pickleague:"]'))await click(q('[data-act="pickroot"]'));
 for(let i=0;i<8;i++){
  const country='[data-act="pickleague:'+i+'"]';
  await click(q(country));
  for(let j=0;j<5;j++){
   await click(q('[data-act="pickdivision:'+i+':'+j+'"]'));
   const select=[...picker.querySelectorAll('[data-act^="pickteam:"]')];
   if(select.length!==(j===4?2:8))throw Error('Onvolledige divisie');
   for(const node of select)rows.push(node.dataset.act.split(':')[1]);
   await click(q(country));
  }
  await click(q('[data-act="pickroot"]'));
 }
 if(q('[data-act="pickcancel"]'))await click(q('[data-act="pickcancel"]'));
 return rows;
}"""
RECORD="""async key=>{
 const db=await new Promise((ok,no)=>{
  const r=indexedDB.open('soccer-stars-leagues-v1');r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)
 });
 try{return await new Promise((ok,no)=>{
   const tx=db.transaction('records','readonly'),r=tx.objectStore('records').get(key);
   tx.oncomplete=()=>{
    const s=r.result;
    if(!s?.m)return no(Error(key+' ontbreekt'));
    const m=s.m;
    ok([m.seed,s.controls,s.lab,s.friends?.names,m.teams.map(t=>[t.id,t.name,t.logo,t.roster.map(p=>p.id)])]);
   };tx.onabort=()=>no(tx.error)
 })}finally{db.close()}
}"""

def check(rows):
    assert set(rows).isdisjoint(OLD) and NEW<=set(rows),rows
    assert len(rows)==len(set(rows))==272

def run(browser,old,current,shots):
    errors=[]
    context=browser.new_context(service_workers='block',locale='nl-NL',viewport={'width':390,'height':844})
    context.set_default_timeout(45000)
    def tab(archive):
        p=context.new_page()
        def local(route):
            uri=urlparse(route.request.url)
            if uri.netloc!='ssl.localhost':
                route.abort()
                return
            path=uri.path[1:] or 'index.html'
            if path not in archive.namelist():
                route.fulfill(status=404,body=b'')
                return
            route.fulfill(content_type=mimetypes.guess_type(path)[0] or 'application/octet-stream',
                          headers={'Cache-Control':'no-store'},body=archive.read(path))
        p.route('**/*',local)
        p.on('pageerror',lambda error:errors.append(str(error)))
        p.goto('https://ssl.localhost/')
        p.locator('[data-act=import]').wait_for()
        return p
    def click(k):
        p.locator('[data-act="'+k+'"]:visible').first.click()
    def choose(field,country,division,id):
        picker=p.locator('[data-field="'+field+'"]')
        picker.locator('[data-act=pickroot]').first.click()
        picker.locator('[data-act^="pickleague:"]').filter(has_text=country).first.click()
        picker.locator('[data-act^="pickdivision:"]').nth(division).click()
        picker.locator('[data-act="pickteam:'+id+'"]').click()
    def leave():
        p.locator('#board').wait_for()
        click('pause')
        click('exitlive')
        p.locator('[data-act=import]').wait_for()
    records={}
    first='quick' if '--quick' in sys.argv else 'local'
    for mode,key in [(first,'match/free'),('training','match/training')]:
        p=tab(old)
        click('setup:'+mode)
        choose('homeclub','Engeland',4,'c66' if mode!='training' else 'c67')
        choose('awayclub','Spanje',3,'c133')
        click('newfree')
        if mode=='training':click('scenario:direct')
        leave()
        # In 2.48 both were saved under match/free. Use a fresh profile
        # for each case and require 3.0 to migrate practice automatically.
        source=p.evaluate("async()=>{const d=await new Promise(ok=>{const r=indexedDB.open('soccer-stars-leagues-v1');r.onsuccess=()=>ok(r.result)});const rows=await new Promise(ok=>{const r=d.transaction('records').objectStore('records').getAllKeys();r.onsuccess=()=>ok(r.result)});d.close();return rows;}")
        prior=key if key in source else 'match/free'
        records[key]=p.evaluate(RECORD,prior)
        assert all(t[0] in OLD for t in records[key][-1])
        print('Bewaard',mode,[t[1] for t in records[key][-1]],flush=True)
        p.close()
        p=tab(current)
        act='resumelab' if mode=='training' else 'resumefree'
        click(act)
        p.locator('#board').wait_for()
        if shots:p.screenshot(path=shots/(act+'.png'))
        leave()
        assert p.evaluate(RECORD,key)==records[key]
        print('Hervat',key,[t[1] for t in records[key][-1]],flush=True)
        context.close()
        context=browser.new_context(service_workers='block',locale='nl-NL',viewport={'width':390,'height':844})
        context.set_default_timeout(45000)
    p=tab(old)
    click('friendsCup')
    p.select_option('#friendCount','3')
    for i,id in enumerate(['c67','c66','c133']):p.select_option('#friendClub'+str(i),id)
    if p.locator('#friendOrder').count():p.select_option('#friendOrder','entered')
    click('drawFriends')
    click('playFriends')
    p.locator('#friendReady').wait_for()
    click('exitlive')
    p.locator('[data-act=playFriends]').wait_for()
    records['match/friends']=p.evaluate(RECORD,'match/friends')
    p.close()
    p=tab(current)
    click('friendsCup')
    expect(p.locator('[data-act=playFriends]')).to_have_text('Duel hervatten')
    click('playFriends')
    p.locator('#friendReady').wait_for()
    if shots:p.screenshot(path=shots/'friends.png')
    click('exitlive')
    p.locator('[data-act=playFriends]').wait_for()
    assert p.evaluate(RECORD,'match/friends')==records['match/friends']
    print('Hervat vriendenbeker',records['match/friends'][3],[t[1] for t in records['match/friends'][-1]],flush=True)
    click('newFriends')
    rows=p.locator('#friendEntries select').evaluate_all("els=>els.map(e=>[...e.options].map(x=>x.value).filter(id=>/^c[0-9]+$/.test(id)))")
    assert len(rows)==6
    for r in rows:check(r)
    print('Vriendenbeker',len(rows),'keuzelijsten',flush=True)
    click('close')
    for mode in ('quick','local','training','career','custom'):
        click('setup:'+mode)
        fields=p.locator('#sheet .picker').evaluate_all('els=>els.map(e=>e.dataset.field)')
        assert len(fields)==(1 if mode in ('career','custom') else 2),(mode,fields)
        for field in fields:check(p.evaluate(LIST,field))
        print(mode,fields,'272 per lijst',flush=True)
        click('close')
    assert not errors,errors
    context.close()

if __name__=='__main__':
    shots=Path(sys.argv[3]) if len(sys.argv)>3 and sys.argv[3]!='--quick' else None
    if shots:shots.mkdir(exist_ok=True)
    expect.set_options(timeout=30000)
    with ZipFile(sys.argv[1]) as old,ZipFile(sys.argv[2]) as current,sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=which('chromium'))
        try:run(browser,old,current,shots)
        finally:browser.close()
