"""Echte bediening met aanraking, offline uit de gekozen ZIP."""
from pathlib import Path
from argparse import ArgumentParser
from shutil import which
from playwright.sync_api import sync_playwright,expect
from coach_upgrade import install,ZIP
from mobile import act,Touch,seed_next_draw

def snap(p,folder,name):
    assert p.evaluate("Array.from(document.querySelectorAll('body:not(.match) .help, #sheet[open]>header .close')).every(e=>!e.offsetWidth||Math.min(e.offsetWidth,e.offsetHeight)>=44)"),name
    assert p.evaluate("document.documentElement.scrollWidth<=innerWidth+1&&(!document.querySelector('#sheet[open]')||document.querySelector('#sheet').scrollWidth<=document.querySelector('#sheet').clientWidth+1)"),name
    if folder:
        folder.mkdir(exist_ok=True,parents=True)
        p.screenshot(path=folder/(name+'.png'),animations='disabled')

def records(p,all_saved=False):
    return p.evaluate("""all=>new Promise((resolve,reject)=>{
        const req=indexedDB.open('soccer-stars-leagues-v1',1);
        req.onerror=()=>reject(req.error);
        req.onsuccess=()=>{
            const db=req.result,tx=db.transaction('records','readonly');
            const s=tx.objectStore('records'),keys=s.getAllKeys(),values=s.getAll();
            tx.oncomplete=()=>{
                const result=Object.fromEntries(keys.result.map((k,i)=>[k,values.result[i]]));
                db.close();
                if(all)resolve(result);
                else resolve({'friends-cup':result['friends-cup'],'match/friends':result['match/friends']});
            };
        };
    })""",all_saved)

def lab(p,path):
    act(p,'tacticsLab')
    p.locator('#labNew').tap()
    snap(p,path,'tekenen')
    dot=p.locator('#labPitch [data-slot="0"]')
    b=dot.bounding_box()
    before=dot.get_attribute('style')
    x,y=b['x']+b['width']/2,b['y']+b['height']/2
    Touch(p).drag((x,y),(x+18,y))
    expect(dot).not_to_have_attribute('style',before)
    p.locator('#labTitle').fill('Recht door het midden')
    p.locator('#labNote').fill('Na de rust bij balbezit')
    p.locator('#labShare').tap()
    expect(p.locator('#labSend')).to_be_visible()
    snap(p,path,'gedeeld')
    code=p.locator('#labCode').input_value()
    assert code.startswith('SSL1.') and len(code)==121
    p.locator('#labSave').tap()
    expect(p.locator('.labList')).to_contain_text('Na de rust')
    p.locator('.labList button').first.tap()
    p.locator('#labCopy').tap()
    p.locator('#labTitle').fill('Kopie')
    p.locator('#labSave').tap()
    p.locator('#labRead').tap()
    for bad in ['<svg onload=alert()>',code[:-3],code.replace('SSL1','SSL0')]:
        p.locator('#labCode').fill(bad)
        p.locator('#labOpen').tap()
        expect(p.locator('.labRoom [role=alert]')).to_contain_text('Ongeldige')
    p.locator('#labCode').fill(code)
    p.locator('#labOpen').tap()
    p.locator('#labTitle').fill('Van de code')
    p.locator('#labSave').tap()
    expect(p.locator('.labList button')).to_have_count(3)
    snap(p,path,'bewaard')
    p.locator('#labCompare').tap()
    expect(p.locator('#labResults')).to_contain_text('Weinig gegevens')
    expect(p.locator('#labResults')).to_contain_text('dezelfde opstelling')
    p.select_option('#labB','4')
    expect(p.locator('#labResults')).not_to_contain_text('dezelfde opstelling')
    snap(p,path,'vergelijk')
    act(p,'close')

def plan_at_timeout(p,path):
    # Real turn limit. The second player must be handed the field, not the
    # first player's open tactics panel. A confirmed plan must be retained.
    ready=p.locator('#friendReady')
    before=records(p)['match/friends']['m']
    side=before['turn']
    ready.tap()
    act(p,'plan21')
    expect(p.locator('.planTop21 h2')).to_have_text(before['teams'][side]['name'])
    expect(p.locator('#plan21 [data-side21]')).to_have_count(0)
    p.locator('#options21 [data-layout="Pressie"]').tap()
    expect(p.locator('#next17')).to_have_text('Pressie')
    expect(ready).to_be_visible(timeout=20000)
    held=records(p)['match/friends']['m']
    assert held['count']==before['count']+1 and held['turn']==1-side
    assert held['pending21'][side]['name']=='Pressie'
    assert held['clock']['aim']==0
    expect(p.locator('#plan21')).to_have_count(0)
    ready.tap()
    expect(p.locator('#board')).to_be_visible()
    act(p,'plan21')
    expect(p.locator('.planTop21 h2')).to_have_text(before['teams'][1-side]['name'])
    expect(p.locator('#plan21 [data-side21]')).to_have_count(0)
    snap(p,path,'nieuwe-beurt')
    p.locator('#closePlan21').tap()
    act(p,'pass21')
    expect(ready).to_be_visible()
    assert records(p)['match/friends']['m']['pending21'][side]['name']=='Pressie'

def cup(p,path):
    for n in range(2,7):
        act(p,'friendsCup')
        if n>2:act(p,'newFriends')
        p.select_option('#friendCount',str(n))
        p.select_option('#friendTime','6')
        p.locator('#friendName0').fill("A <b> & B")
        if n==2:
            p.select_option('#friendClub1','c0')
            act(p,'drawFriends')
            expect(p.locator('.labRoom [role=alert]')).to_contain_text('andere naam')
            p.select_option('#friendClub1','c1')
        snap(p,path,'deelnemers'+str(n))
        seed_next_draw(p,24830000+n)
        act(p,'drawFriends')
        expect(p.locator('.cupNow')).to_be_visible()
        snap(p,path,'loting'+str(n))
        act(p,'playFriends')
        ready=p.locator('#friendReady')
        expect(ready).to_be_visible()
        snap(p,path,'doorgeven'+str(n))
        first=p.locator('.cupPass h2').inner_text()
        assert 'aan zet' in first
        p.wait_for_timeout(350)
        assert records(p)['match/friends']['m']['clock']['aim']==0
        ready.tap()
        act(p,'pass21')
        expect(ready).to_be_visible()
        assert p.locator('.cupPass h2').inner_text()!=first
        act(p,'exitlive')
        expect(p.locator('[data-act=playFriends]')).to_have_text('Duel hervatten')
        before=records(p)
        assert len(before['friends-cup']['players'])==n
        assert p.reload().from_service_worker
        act(p,'friendsCup')
        act(p,'playFriends')
        expect(ready).to_be_visible()
        assert p.locator('.cupPass h2').inner_text()!=first
        same=records(p)
        for key in ['friends','m']:
            assert before['match/friends'][key]==same['match/friends'][key],key
        if n==2:plan_at_timeout(p,path)
        act(p,'exitlive')
        expect(p.locator('.cupNow')).to_be_visible()
        act(p,'close')
        print('Hervat',n,flush=True)

def compare_live(p,path):
    # A complete one-minute game against the club coach. The human lets
    # the clock run down. No timer, score or turn is patched.
    p.set_viewport_size(dict(width=390,height=844))
    act(p,'setup:quick')
    p.select_option('#length','6')
    p.locator('[data-layout="Balans"]').first.tap()
    seed_next_draw(p,24830999)
    act(p,'newfree')
    expect(p.locator('[data-act=second]')).to_be_visible(timeout=70000)
    act(p,'second')
    expect(p.locator('[data-act=finish]')).to_be_visible(timeout=70000)
    score=list(map(int,p.locator('#score').inner_text().replace('–','-').split('-')))
    act(p,'finish')
    expect(p.locator('#sheet h2').first).to_contain_text('Eindstand')
    act(p,'close')
    assert p.reload().from_service_worker
    act(p,'tacticsLab')
    p.locator('#labCompare').tap()
    rows=p.evaluate("JSON.parse(localStorage['ssl.halves.v1'])")
    assert len(rows)==2 and len(set(row['id'] for row in rows))==1
    assert [sum(r[key] for r in rows) for key in ['for','against']]==score
    expect(p.locator('#labResults tbody tr').first.locator('td').first).to_have_text('1')
    expect(p.locator('#labResults tbody tr').nth(1).locator('td').first).to_have_text('2')
    snap(p,path,'vergelijk-duel')
    assert all(r.get('spells') and r.get('opposition') for r in rows)
    minutes=sum(t['stop']-t['start'] for r in rows for t in r['spells'])
    assert abs(minutes-90)<1e-6
    expect(p.locator('#labResults tbody tr').nth(2).locator('td').first).to_have_text('90')
    p.set_viewport_size(dict(width=320,height=568))
    p.locator('.labLog>summary').first.tap()
    p.locator('.labLog details summary').first.tap()
    detail=p.locator('.labLog details').first
    expect(detail).to_contain_text(rows[0]['opponent'])
    for name in rows[0]['spells'][0]['five']:expect(detail).to_contain_text(name)
    expect(detail).to_contain_text('–'.join(map(str,score)))
    snap(p,path,'vergelijk-ploeg')
    p.locator('#labBack').tap()
    p.locator('#labNew').tap()
    p.locator('#labTarget').fill(rows[0]['opponent'])
    expect(p.locator('#labPast')).to_contain_text('eerdere opening')
    p.locator('#labPast summary').tap()
    expect(p.locator('#labPast svg')).to_have_count(1)
    snap(p,path,'eerdere-aftrap')
    p.locator('#labTarget').fill('Geen tegenstander met deze naam')
    expect(p.locator('#labPast svg')).to_have_count(0)
    print('Helften in één echt duel, voor en tegen',score)

def run(p,path):
    p.set_default_timeout(12000)
    p.set_viewport_size(dict(width=390,height=844))
    snap(p,path,'menu')
    act(p,'setup:local')
    act(p,'newfree')
    act(p,'pause')
    act(p,'exitlive')
    expect(p.locator('[data-act=resumefree]')).to_be_visible()
    act(p,'setup:career')
    p.locator('#sheet [data-act^="pickleague:"]').filter(has_text='Nederland').tap()
    p.locator('#sheet [data-act^="pickdivision:"]').first.tap()
    act(p,'pickteam:c0')
    seed_next_draw(p,23901)
    act(p,'newcareer')
    act(p,'ct34:sign:c0')
    expect(p.locator('.bar15')).to_contain_text('PSV',timeout=20000)
    p.locator('header.mast [data-act=home]').tap()
    expect(p.locator('.hero31')).to_be_visible()
    before=records(p,True)
    assert 'match/free' in before and any(k.startswith('meta/')for k in before)
    lab(p,path)
    p.set_viewport_size(dict(width=320,height=568))
    cup(p,path)
    after=records(p,True)
    assert before=={k:v for k,v in after.items() if k not in ['match/friends','friends-cup']}
    print('Los duel en volledige carrière ongewijzigd.')

if __name__=='__main__':
    args=ArgumentParser()
    args.add_argument('--archive',type=Path,default=ZIP)
    args.add_argument('--shots',type=Path)
    a=args.parse_args()
    with sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=which('chromium') or which('google-chrome'))
        with install(browser,a.archive,touch=True) as page:run(page,a.shots)
        with install(browser,a.archive,touch=True) as page:compare_live(page,a.shots)
        browser.close()
