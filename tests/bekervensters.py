"""Protect local cup checkpoints across tabs, device handover and interrupted writes."""
from argparse import ArgumentParser
from pathlib import Path
from shutil import which
from playwright.sync_api import sync_playwright,expect
from coach_upgrade import install,ZIP
from mobile import act,seed_next_draw,report
from lab_en_beker import records,snap
from vriendenbeker import board,hand,load,start


def idle(p):
    expect(p.locator('body')).not_to_have_attribute('aria-busy','true',timeout=90000)


def at_home(p):
    p.locator('header.mast [data-act="home"]').tap()
    expect(p.locator('.landing31')).to_be_visible(timeout=30000)
    idle(p)


def fingerprint(p):
    return p.evaluate("""() => new Promise((ok,fail)=>{
      const req=indexedDB.open('soccer-stars-leagues-v1',1);
      req.onerror=()=>fail(req.error);
      req.onsuccess=()=>{
        const db=req.result,tx=db.transaction('records','readonly'),s=tx.objectStore('records');
        const keys=s.getAllKeys(),values=s.getAll();
        tx.oncomplete=async()=>{
          db.close();
          const map={};
          for(const [i,key] of keys.result.entries()){
            if(key==='friends-cup'||key==='match/friends')continue;
            const json=JSON.stringify(values.result[i]);
            map[key]=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(json))));
          }
          ok(map);
        };
      };
    })""")


def other_modes(p):
    act(p,'setup:local')
    p.select_option('#length','25')
    act(p,'newfree')
    act(p,'pause')
    act(p,'exitlive')
    expect(p.locator('[data-act=resumefree]')).to_be_visible()
    act(p,'setup:career')
    p.locator('#sheet [data-act^="pickleague:"]').filter(has_text='Nederland').tap()
    p.locator('#sheet [data-act^="pickdivision:"]').first.tap()
    act(p,'pickteam:c0')
    act(p,'newcareer')
    act(p,'ct34:sign:c0')
    expect(p.locator('.bar15')).to_contain_text('PSV',timeout=30000)
    at_home(p)
    career=p.locator('.hero31 [data-act^="load:"]').get_attribute('data-act')
    act(p,'setup:custom')
    for _ in range(2):act(p,'addclub')
    act(p,'newcustom')
    expect(p.locator('.bar15')).to_contain_text('Eigen competitie',timeout=30000)
    at_home(p)
    custom=p.locator('.hero31 [data-act^="load:"]').get_attribute('data-act')
    assert career!=custom
    return [(custom,'Eigen competitie'),(career,'PSV')]


def fail_write(p,op,key):
    # Fail one operation inside the same transaction, after storing the
    # new header. A partial write would now lose or misattribute the match.
    p.evaluate("""([op,key])=>{
        const proto=IDBObjectStore.prototype,orig=proto[op];
        proto[op]=function(...args){
          if(args.at(-1)===key){
            proto[op]=orig;
            throw new DOMException('Simulated quota','QuotaExceededError');
          }
          return orig.apply(this,args);
        }
    }""",[op,key])


def exercise(p):
    p.set_default_timeout(20000)
    p.set_viewport_size(dict(width=390,height=844))
    modes=other_modes(p)
    baseline=fingerprint(p)
    assert 'match/free' in baseline and len([k for k in baseline if k.startswith('meta/')])==2
    act(p,'setup:local')
    seed_next_draw(p,2493015)
    act(p,'friendsLocal')
    p.select_option('#friendCount','5')
    p.select_option('#friendTime','6')
    p.locator('#friendName0').fill('N'*22)
    # A country and a club both use the same local game engine.
    country=p.locator('#friendClub0 optgroup[label="Landen"] option').first.get_attribute('value')
    p.select_option('#friendClub0',country)
    snap(p,None,'lange naam')
    expect(p.locator('#friendPreview .cupWaiting .cupPerson')).to_have_count(3)
    expect(p.locator('#friendPreview .cupFixture')).to_have_count(4)
    act(p,'drawFriends')
    board(p)
    before=records(p)
    fail_write(p,'put','match/friends')
    act(p,'playFriends')
    idle(p)
    expect(p.locator('#toast')).to_contain_text('niet opgeslagen')
    assert records(p)==before
    start(p)
    expect(p.locator('#friendReady')).to_be_visible()
    p.set_viewport_size(dict(width=844,height=390))
    snap(p,None,'landschap')
    p.keyboard.press('Escape')
    board(p)
    start(p)
    expect(p.locator('#friendReady')).to_be_visible()
    q=p.context.new_page()
    errors=[]
    q.on('pageerror',lambda e: errors.append(str(e)))
    assert q.goto(p.url).from_service_worker
    act(q,'friendsCup')
    board(q)
    start(q)
    hand(q)
    act(q,'pass21')
    expect(q.locator('#friendReady')).to_be_visible()
    act(q,'exitlive')
    board(q)
    advanced=records(q)
    assert advanced['match/friends']['m']['count']==1
    act(p,'exitlive')
    board(p)
    assert records(p)==advanced
    assert fingerprint(p)==baseline
    report('Verouderd venster geweigerd',turn=1)
    act(q,'newFriends')
    p.set_viewport_size(dict(width=390,height=844))
    start(p)
    hand(p)
    act(p,'pass21')
    expect(p.locator('#friendReady')).to_be_visible()
    act(p,'exitlive')
    board(p)
    later=records(p)
    assert later['match/friends']['m']['count']==2
    act(q,'drawFriends')
    board(q)
    assert records(q)==later
    fail_write(q,'delete','match/friends')
    act(q,'newFriends')
    act(q,'drawFriends')
    idle(q)
    expect(q.locator('#toast')).to_contain_text('niet opgeslagen')
    assert records(q)==later
    act(q,'drawFriends')
    board(q)
    assert not records(q)['match/friends']
    assert not errors,errors
    q.close()
    load(p)
    start(p)
    expect(p.locator('#friendReady')).to_be_visible()
    p.locator('#sheet .close').tap()
    board(p)
    act(p,'close')
    assert fingerprint(p)==baseline
    before=records(p)
    for action,label in modes:
        button=p.locator(f'[data-act="{action}"]').first
        if not button.is_visible():p.locator('#saves summary').tap()
        button.tap()
        expect(p.locator('.bar15')).to_contain_text(label,timeout=30000)
        at_home(p)
        assert records(p)==before
    act(p,'resumefree')
    act(p,'pause')
    act(p,'exitlive')
    expect(p.locator('[data-act=resumefree]')).to_be_visible()
    assert records(p)==before
    load(p)
    p.locator('#sheet summary').filter(has_text='Beker wissen').tap()
    act(p,'eraseFriends')
    idle(p)
    assert records(p)=={'friends-cup':None,'match/friends':None}
    assert fingerprint(p).keys()==baseline.keys()
    expect(p.locator('#toast')).to_have_count(1)
    report('Terugkeer',modes=['Pass & play','Eigen competitie met zes clubs','PSV'])


if __name__=='__main__':
    args=ArgumentParser()
    args.add_argument('--archive',type=Path,default=ZIP)
    a=args.parse_args()
    with sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=which('chromium') or which('google-chrome'))
        with install(browser,a.archive,touch=True) as page:exercise(page)
        browser.close()
