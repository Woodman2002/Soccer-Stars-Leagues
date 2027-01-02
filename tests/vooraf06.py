"""X-06, in de geïnstalleerde offline app met echte aanraak-, pauze- en herhaalacties."""
from math import hypot
from shutil import which
from pathlib import Path
from tempfile import TemporaryDirectory
import subprocess
import re
from playwright.sync_api import sync_playwright,expect
from coach_upgrade import install
from browser import ROOT,ZIP,DIST
from mobile import act,pitch,Touch,match_record
from historie49 import open_file

def value(n):
    if n<5:return '<0,01'
    if n>=995:return '>0,99'
    return f'0,{(n+5)//10:02d}'

def snapshot(p):
    return p.evaluate("""()=>new Promise((resolve,reject)=>{
    const req=indexedDB.open('soccer-stars-leagues-v1',1);
    req.onsuccess=()=>{
      const db=req.result;
      const tx=db.transaction('records','readonly');
      const store=tx.objectStore('records'), rows=store.getAllKeys();
      const out={};
      rows.onsuccess=()=>{for(const key of rows.result){
       if(key==='match/training')continue;
       const item=store.get(key);
       item.onsuccess=()=>out[key]=item.result;
      }};
      tx.oncomplete=async()=>{
       db.close();
       const saved={};
       for(const [k,v] of Object.entries(out)){
        const bytes=v instanceof Blob?await v.arrayBuffer():new TextEncoder().encode(JSON.stringify(v));
        saved[k]=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)));
       }
       resolve(saved);
      };
      tx.onerror=()=>reject(tx.error);
    };
    req.onerror=()=>reject(req.error);
    })""")

def current(p):
    return match_record(p,key='match/training')

def fitted(p,name):
    assert p.locator('#sheet').evaluate('n=>n.scrollWidth<=n.clientWidth+1'),name

def play(p,temp):
    p.set_default_timeout(12000)
    p.set_viewport_size(dict(width=390,height=844))
    data=Path(temp)/'carriere.json'
    subprocess.run(['node','--input-type=module','-e',"""
      import {engine} from './tests/bundle.mjs';
      import {writeFileSync as write} from 'node:fs';
      const {world_career:C}=await engine();
      write(process.argv[1],JSON.stringify({format:'ssl-backup-1',w:C.createWorld('c0',23903)}));
    """, data],cwd=ROOT,check=True)
    open_file(p,data)
    assert p.reload().from_service_worker
    expect(p.locator('.landing31')).to_be_visible()
    before=snapshot(p)
    assert len(before)>=2
    # De loting kiest beide clubs apart. Gebruik dezelfde selecties,
    # inclusief dezelfde massa en plaats van de tegenstanders bij de kaats.
    p.evaluate('''() => {
       const seeds=[0,2,123];
       crypto.getRandomValues=v=>{v[0]=seeds.shift();if(!seeds.length)delete crypto.getRandomValues;return v;};
    }''')
    act(p,'setup:training')
    p.select_option('#length','6')
    act(p,'newfree')
    act(p,'scenario:direct')
    expect(p.locator('#board')).to_be_visible()
    finger=Touch(p)
    presets=[('direct',(475,248),(605,248)),('schuin',(679,67),(733,101)),('band',(430,245),(558,95))]
    for j,(scene,pos,target) in enumerate(presets):
        if j:
            act(p,'labreset')
            act(p,'scenario:'+scene)
            expect(p.locator('#sheet')).not_to_be_visible()
        p.evaluate('()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(done)))')
        where=pitch(p)
        dx,dy=target[0]-pos[0],target[1]-pos[1]
        radius=216/hypot(dx,dy)
        start=where(420,215)
        end=where(420-dx*radius,215-dy*radius)
        fresh=current(p)
        assert fresh['seed']==123 and [t['id'] for t in fresh['teams']]==['c0','c102']
        for cancel in [True,False]:
            p.touchscreen.tap(*where(*pos))
            expect(p.locator('#info [data-act="profile22"]')).to_be_visible()
            finger.drag(start,end,'Cancel' if cancel else 'End')
            if cancel:
                # Bij gewone oefenstand mag de wedstrijdklok tijdens het
                # richten doorlopen. Geen ander spelgegeven mag veranderen.
                second=current(p)
                assert second['count']==fresh['count']==0
                changes=[k for k in set(second)|set(fresh) if k!='clock' and second.get(k)!=fresh.get(k)]
                assert not changes,changes
                assert not p.locator('#extra22 [data-act="review"]').count()
                p.touchscreen.tap(*where(355,410))
        expect(p.locator('#extra22 [data-act="review"]')).to_be_visible(timeout=22000)
        act(p,'review')
        expect(p.locator('#replayboard')).to_be_visible()
        film=current(p)
        shot=film['lastShot']
        x=shot['xg21']
        assert shot['origin21']==list(target)
        assert film['count']==1 and x==film['expected'][0][1]
        if scene=='band':assert film['stats'][0][6]==1
        print('Startimpuls',shot['slot'],shot['board'][shot['slot']]['vx'],shot['board'][shot['slot']]['vy'],flush=True)
        expect(p.locator('.hint21')).to_contain_text('xG '+value(x))
        rate=p.locator('#reviewrate')
        play=p.locator('#reviewplay')
        box=rate.evaluate('n=>[n.offsetLeft,n.offsetTop,n.offsetHeight,n.offsetWidth]')
        play.tap()
        for tempo in ['2','4','0,5']:
            rate.tap()
            expect(rate).to_have_text('Snelheid '+tempo+'×')
            assert rate.evaluate('n=>[n.offsetLeft,n.offsetTop,n.offsetHeight,n.offsetWidth]')==box
        p.locator('#replaystep').evaluate("n=>{n.value=0;n.dispatchEvent(new Event('input'))}")
        expect(play).to_have_text('Afspelen')
        p.locator('#practiseframe').tap()
        expect(p.locator('#sheet')).to_contain_text('Oorspronkelijke zet · xG '+value(x))
        canvas=p.locator('#drillboard')
        expect(canvas).to_be_visible()
        frame=canvas.bounding_box()
        scale=min(frame['width']/516,frame['height']/984)
        def local(a,b):
            return (frame['x']+frame['width']/2+(b-240)*scale,frame['y']+frame['height']/2+(420-a)*scale)
        origin,destination=local(*pos),local(pos[0]-dx*.7,pos[1]-dy*.7)
        finger.drag(origin,destination,'Cancel')
        expect(p.locator('#drillstatus')).to_be_empty()
        finger.drag(origin,destination)
        expect(p.locator('#drillstatus')).to_contain_text('xG')
        expect(p.locator('#drillstatus')).to_contain_text(re.compile('Doelpunt voor|Zet uitgespeeld'),timeout=20000)
        p.locator('#restartdrill').tap()
        expect(p.locator('#drillstatus')).to_have_text('Nieuwe poging')
        # During analysis and rehearsal even the clock must be identical.
        after=current(p)
        assert film==after,[k for k in film if film[k]!=after.get(k)]
        act(p,'close')
        # Play has resumed. Only elapsed time and aim may now advance.
        resumed=current(p)
        assert resumed['clock']['elapsed']>=after['clock']['elapsed']
        assert resumed['clock']['aim']>=after['clock']['aim']
        assert {k:v for k,v in resumed.items() if k!='clock'}=={k:v for k,v in film.items() if k!='clock'}
        act(p,'pause')
        p.locator('#sheet [data-act="matchstats"]').tap()
        check=p.locator('#sheet .lab23')
        expect(check).to_be_visible()
        check.locator('[data-set23=tab][data-v=Verloop]').tap()
        check.locator('[data-set23=events]').select_option('Alle zetten')
        check.locator('[data-set23=jump]').last.tap()
        card=check.locator('.pick23')
        expect(card).to_contain_text(f'bal op ({target[0]}, {target[1]})')
        expect(card).to_contain_text(value(x)+' xG')
        checks=film['actions20'][0]['detail23'][8]
        hit,total=sum(checks[:3]),checks[5]
        assert total in [40,120] and x==(1000*hit+total//2)//total
        expect(card).to_contain_text(f'{hit} van {total} varianten binnen')
        expect(card).not_to_contain_text('40/2')
        card.locator('summary').tap()
        expect(card).to_contain_text('elke proef telt even zwaar',ignore_case=True)
        fitted(p,scene)
        check.locator('[data-set23=tab][data-v=Zones]').tap()
        check.locator('[data-set23=layer]').select_option('Balcontacten')
        count=len(film['actions20'][0]['detail23'][5])//3
        expect(check).to_contain_text(str(count)+(' meting' if count==1 else ' metingen'))
        check.locator('[data-set23=tab][data-v=Analyse]').tap()
        if sum(film['score']):
            expect(check.locator('.goals06')).to_be_visible()
            check.locator('[data-set23=view06]').select_option('1')
            expect(check.locator('.goals06')).to_contain_text('Tegen · '+str(film['score'][0]))
        fitted(p,scene)
        print(scene,target,'xG vooraf en film',x,'score',film['score'],'contacten',count,flush=True)
        act(p,'close')
    assert before==snapshot(p)
    print('Alle carrièreregisters gelijk.',flush=True)

if __name__=='__main__':
    with TemporaryDirectory(dir=DIST) as temp,sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=which('chromium'))
        try:
            with install(browser,ZIP,touch=True) as page:
                try:play(page,temp)
                except Exception:
                    print(page.locator('body').inner_text()[-500:],flush=True)
                    page.screenshot(path=DIST/'vooraf-fout.png')
                    raise
        finally:browser.close()
