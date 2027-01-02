"""Fijn richten in een echt oefenduel met dezelfde beweging op vier schermen."""
from pathlib import Path
import sys,shutil
import coach_upgrade as C
from playwright.sync_api import sync_playwright,expect
from mobile import Touch,act,match_record,seed_next_draw
archive=Path(sys.argv[1]) if len(sys.argv)>1 else C.ZIP
def wait(p):p.evaluate('()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r(0))))')
def select(p,club):
    act(p,'setup:training')
    el=p.locator('[data-field=homeclub] [data-act="pickroot"]')
    el.tap()
    p.locator('[data-act^="pickleague:"]').filter(has_text='Spanje' if club==103 else 'Nederland').tap()
    p.locator('[data-act^="pickdivision:"]').nth(0 if club==103 else 4).tap()
    act(p,f'pickteam:c{club}')
    seed_next_draw(p,23901)
    act(p,'newfree')
    act(p,'scenario:direct')
    expect(p.locator('#board')).to_be_visible()
    wait(p)
def examine(p,w,h,club):
    p.set_viewport_size(dict(width=w,height=h));wait(p)
    board=p.locator('#board')
    X,Y,r=board.evaluate('e=>[e.width,e.height,e.getBoundingClientRect()]')
    s=min(X/(516 if w<h else 984),Y/(984 if w<h else 516))
    def point(a,b):
        dx,dy=(b-240,420-a) if w<h else (a-420,b-240)
        return (r['left']+(.5+dx*s/X)*r['width'],r['top']+(.5+dy*s/Y)*r['height'])
    base=point(475,248);pull=point(475-140,248)
    def shift(pt,d):
        x,y=pt
        return (x+d,y) if w<h else (x,y+d)
    start=match_record(p,key='match/training')
    player=start['teams'][0]['roster'][start['on'][0][4]]
    assert start['turn']==0
    assert start['board'][4]['x']==475
    board.evaluate("""e=>{window.events49=[];for(const k of ['pointermove','pointerdown','pointerup'])e.addEventListener(k,v=>events49.push([k,v.pointerId,v.clientX,v.clientY]),true)}""")
    touch=Touch(p)
    labels=[]
    def label():
        wait(p)
        return p.evaluate("()=>[document.querySelector('.heading42').textContent,document.querySelector('#pvalue').textContent]")
    touch.send('Start',base);touch.send('Move',pull)
    assert label()[1]=='90%'
    touch.send('Start',pull,base)
    labels.append(label())
    for i in [1,2,3,4,5,6,7,8,9,10,11,12,16,20,24,0,4]:
        touch.send('Move',pull,shift(base,i))
        labels.append(label())
    assert all(v[1]==labels[0][1] for v in labels)
    assert labels[-2]==labels[0] and labels[-1]==labels[4],labels
    # TouchEnd is atomic for two contacts in CDP. Deliver just the second
    # lift via a synthetic event, as in tests/overdracht49.py.
    board.evaluate("""e=>e.dispatchEvent(new PointerEvent('pointerup',{pointerId:events49.filter(x=>x[0]==='pointerdown').at(-1)[1],pointerType:'touch',bubbles:true}))""")
    drift=[]
    for d in [1,2,2.9,4,6,10]:
        touch.send('Move',shift(pull,d),shift(base,4))
        drift.append(label())
    touch.send('Cancel')
    assert all(v==labels[-1] for v in drift[:3]),(w,h,labels[-1],drift)
    assert drift[-1][0]!=labels[-1][0],(w,h,drift)
    # The indicator reflects the actual release increments of the selected player.
    assert len(set(v[0] for v in labels[:13])) >= (3 if club==103 else 1)
    assert labels[4][0]!=labels[0][0] if club==103 else labels[4][0]==labels[0][0]
    # Repeat with movement along the original line. A small lift must not
    # consume any of the intended power. Deliberate adjustment still works.
    touch.send('Start',base);touch.send('Move',pull)
    assert label()[1]=='90%'
    touch.send('Start',pull,base)
    touch.send('Move',pull,shift(base,4))
    chosen=label()
    board.evaluate("""e=>e.dispatchEvent(new PointerEvent('pointerup',{pointerId:events49.filter(x=>x[0]==='pointerdown').at(-1)[1],pointerType:'touch',bubbles:true}))""")
    radial=[]
    for d in [2,-2.9,2.9,9]:
        move=(pull[0],pull[1]-d) if w<h else (pull[0]+d,pull[1])
        touch.send('Move',move,shift(base,4))
        radial.append(label())
    assert all(v==chosen for v in radial[:3]) and radial[-1][1]!=chosen[1],(w,h,chosen,radial)
    touch.send('Cancel')
    print(club,player['name'],player['aim'],w,h,s, [v[0] for v in labels],drift,radial,flush=True)
    expect(p.locator('.heading42')).to_be_hidden()
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=shutil.which('google-chrome') or shutil.which('chromium'))
    with C.install(browser,archive,touch=True) as p:
        p.set_default_timeout(30000)
        for club in [103,33]:
            select(p,club)
            for w,h in [(320,568),(390,844),(568,320),(844,390)]:
                examine(p,w,h,club)
            act(p,'pause');act(p,'exitlive');p.reload()
    browser.close()
