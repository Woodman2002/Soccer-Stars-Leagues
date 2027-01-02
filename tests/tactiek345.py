"""Controleer de opstellingseditor in de uitgepakte offline versie.

Echte aanraak-, muis- en toetsenbordgebeurtenissen. De carrière met de
afwijkende rugnummers en metingen is alleen invoer voor deze proef.
"""
from argparse import ArgumentParser
import json
import re
from pathlib import Path
from shutil import which
from subprocess import run
from tempfile import TemporaryDirectory
from playwright.sync_api import sync_playwright,expect
from coach_upgrade import install,DIST,ZIP,export
from facilities import load,tap
from mobile import Touch,center
from wacht import wacht
from lezen import CHECK,LARGE
from tactiek346 import PITCH,check_pick

def scenario(root,club):
    path=root/(club+'.json')
    out=run(['node','--input-type=module','-e',"""
import {engine} from './tests/bundle.mjs';
import {writeFileSync} from 'node:fs';
const {world_career:C,core_players:P}=await engine();
const id=process.argv[2],w=C.createWorld(id,23903),t=w.teams[id];
t.formation=[[.1,.5],[.23,.16],[.23,.84],[.41,.28],[.41,.72]];
// In een krappe hoek moeten alle nummers leesbaar en afzonderlijk te kiezen zijn.
if(id==='c16'){
 t.formation=[[.394264,.09],[.412195,.258378],[.292164,.377247],[.294594,.09],[.302219,.207106]];
 ['Robin van der Langenaam','Jaap van der Groep','Eva Klein','Thijs Stede','Jan Vandenberg'].forEach((name,i)=>t.roster[i].name=name);
}
t.shapeName22='';
t.shirts14=Object.fromEntries(t.roster.map((p,i)=>[p.id,91-i]));
const time={},spell=t.roster[0].life20;
for(const p of t.roster)time[p.id]=P.timeContribution(p).toFixed(2).replace('.',',')+' s';
function record(team,scope,n,grade,missing=0){
 const row=Array(25).fill(0);
 row[0]=w.year;row[1]=team;row[2]=scope;row[3]=n;row[19]=grade;row[24]=missing;
 return row;
}
spell.detail21=[record(id,'league',3,143,1),record('c1','cup',1,90),record('nNED','intl/friendly',1,50)];
writeFileSync(process.argv[1],JSON.stringify({format:'ssl-backup-1',w}));
console.log(JSON.stringify(time));
""",str(path),club],check=True,capture_output=True,text=True)
    return path,json.loads(path.read_text())['w']['teams'][club],json.loads(out.stdout)

def layout(p,shots,club):
    if club=='c16':
        p.locator('#display345').select_option('time')
    for w,h in [(320,568),(360,740),(390,844),(412,915),(844,390),(390,844)]:
        p.set_viewport_size(dict(width=w,height=h))
        p.evaluate('async()=>{await document.fonts.ready;scrollTo(0,0);await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))}')
        if shots:
            p.screenshot(path=shots/(club+'-'+str(w)+'.png'))
        for scale in [1,2]:
            if scale==2:
                p.evaluate(LARGE)
            data=p.evaluate(CHECK)
            assert not any([data['over'],data['hidden'],data['small']]),(club,w,scale,data)
            if scale==2:
                p.evaluate('normal()')
        failures=p.locator('#coach22').evaluate(PITCH)
        assert not failures,(club,w,failures)
        if club=='c16' and w==320:
            # De tien spelers van ADO maken de eerste rij werkelijk onzichtbaar.
            # Tik ook de andere vier afzonderlijk aan in de drukke hoek.
            roll=p.locator('.roll345')
            old=roll.evaluate("""e=>{
                e.scrollTop=e.scrollHeight;
                const first=e.querySelector('.candidate345').getBoundingClientRect();
                return [e.scrollTop,first.bottom-e.getBoundingClientRect().top];
            }""")
            assert old[1]<=0,('eerste speler staat nog in beeld',old)
            touch=Touch(p)
            top=p.locator('#formation').bounding_box()['y']
            for i in [0,1,2,3,4,0]:
                disc=p.locator(f'#formation [data-slot="{i}"]')
                # De uitgebreide tikzones raken elkaar. Toets het resultaat
                # van één aanraking precies in het midden, zonder hertikken.
                if i==3:
                    # Een rustige tik op nummer 88 mag geen sleep starten
                    # en ook nummer 87 er vlak naast niet kiezen.
                    touch.send('Start',center(disc))
                    p.wait_for_timeout(250)
                    expect(p.locator('.drag345')).to_have_count(0)
                    touch.send('End')
                else:
                    p.touchscreen.tap(*center(disc))
                check_pick(p,i,True)
                assert abs(p.locator('#formation').bounding_box()['y']-top)<1
                if i==3:
                    expect(p.locator('#pick31 .focusDisc345')).to_have_text('88')
                    p.locator('#pick31 button').tap()
                    expect(p.locator('#sheetTitle49')).to_have_text('Thijs Stede')
                    p.locator('.return345').tap()
                    check_pick(p,i,True)
                p.touchscreen.tap(*center(disc))
                check_pick(p,i,False)
            pos=roll.evaluate('e=>e.scrollTop')
            assert pos<old[0]
            print('ADO · eerste speler terug in beeld, lijst van',old[0],'naar',pos,'px',flush=True)
            expect(p.locator('#cancel22')).to_be_disabled()
            roll.evaluate('e=>e.scrollTop=0')

def check_values(p,team,times):
    l=p.locator
    players=team['roster']
    assert l('.candidate345').count()==len(players)
    for key in ['fit','power','aim','mass','stamina','mark','time','rating']:
        l('#display345').select_option(key)
        rows=l('.candidate345').evaluate_all("""rows=>rows.map(e=>[
            e.querySelector('.person345 span').title,
            e.querySelector('.switch345 b').textContent,
            e.querySelector('.metric345').textContent,
            Number(e.querySelector('.person345').dataset.act.split(':')[1])])""")
        field=l('#formation .formdot').all_text_contents()
        assert len(rows)==len(players)
        for i,(name,shirt,value,index) in enumerate(rows):
            player=players[index]
            assert name==player['name'] and int(shirt)==team['shirts14'][player['id']]
            if key=='rating':
                target=str((sum(player[k] for k in ['power','aim','mass','stamina'])+2)//4)
            elif key=='mark':
                target='7,15' if index==0 else '–'
            elif key=='fit':
                target=str(round(player['fit']))+'%'
            elif key=='time':
                target=times[player['id']]
            else:
                target=str(player[key])
            assert value==target,(name,key,value,target)
            if i<5:
                assert field[i]==shirt
            if i==0:
                # De kaart houdt de basisrating, ook bij een andere statistiek.
                overall=(sum(player[k] for k in ['power','aim','mass','stamina'])+2)//4
                expect(l('#pick31 button')).to_contain_text(player['name'])
                expect(l('#pick31 .focusRating345 strong')).to_have_text(str(overall))
        assert p.evaluate('document.documentElement.scrollWidth<=innerWidth')

def interactions(p,modal=False):
    l=p.locator
    touch=Touch(p)
    def row(i):
        return l(f'[data-assignment="{i}"] .person345')
    def dot(i):
        return l(f'#formation [data-slot="{i}"]')
    def state():
        return (l('.person345 span').evaluate_all('xs=>xs.map(e=>e.title)'),
                l('#formation [data-slot]').evaluate_all('xs=>xs.map(e=>[e.style.left,e.style.top])'))
    def view():
        l('.work345').evaluate("e=>e.scrollIntoView({block:'center',behavior:'instant'})")
        p.evaluate('document.querySelector(".roll345").scrollTop=0')
        p.wait_for_timeout(100)
    def undo(old):
        l('#editTools17 [data-edit17=undo]').tap()
        assert state()==old
    view()
    before=state()
    # Reserve directly from the name to an occupied disc.
    touch.drag(center(row(5)),center(dot(1)))
    expect(l('#hint22')).to_contain_text('op plek')
    trial=state()
    assert trial[0][1]==before[0][5] and trial[0][5]==before[0][1] and trial[1]==before[1]
    check_pick(p,1,False)
    l('#display345').select_option('power')
    for route in ['link','close','escape','history']:
        target=l('#pick31 button') if route=='link' else row(1)
        target.scroll_into_view_if_needed()
        prior=p.evaluate("()=>[scrollY,document.querySelector('.roll345').scrollTop,document.querySelector('#sheet').scrollTop]")
        target.tap()
        expect(l('#sheet .player12')).to_be_visible()
        expect(l('#sheetTitle49')).to_have_text(trial[0][1])
        if route=='link':
            l('#sheet .return345').tap()
        elif route=='close':
            l('#sheet > header .close').tap()
        elif route=='escape':
            p.keyboard.press('Escape')
        else:
            p.evaluate('history.back()')
        expect(l('#coach22')).to_be_visible()
        expect(l('#sheet .player12:visible')).to_have_count(0)
        expect(l('#display345')).to_have_value('power')
        assert state()==trial
        check_pick(p,1,False)
        after=p.evaluate("()=>[scrollY,document.querySelector('.roll345').scrollTop,document.querySelector('#sheet').scrollTop]")
        assert after[:3 if modal else 2]==prior[:3 if modal else 2],(route,prior,after)
    undo(before)
    if modal:
        l('#sheet > header .close').tap()
        expect(l('#sheet')).to_be_hidden()
        return
    view()
    # Unoccupied grass scrolls the page without moving any disc.
    box=l('#formation').bounding_box()
    x=box['x']+box['width']*.09
    y=box['y']+box['height']*.85
    offset=p.evaluate('scrollY')
    touch.send('Start',(x,y))
    for k in range(1,9):
        touch.send('Move',(x,y-8*k))
    p.wait_for_timeout(120)
    touch.send('End')
    wacht(p,'offset=>window.scrollY>offset',arg=offset,timeout=3000)
    assert state()==before
    view()
    # A vertical swipe on the same name scrolls. A hold starts a drag.
    start=center(row(3))
    touch.drag(start,(start[0],start[1]-65))
    p.wait_for_timeout(120)
    assert l('.roll345').evaluate('e=>e.scrollTop')>0
    assert state()==before and not l('#sheet').is_visible()
    for a,b in [(0,2),(5,1),(3,5)]:
        view()
        touch.send('Start',center(row(a)))
        expect(l('.drag345')).to_be_visible()
        touch.send('Move',center(row(b)))
        expect(l(f'[data-assignment="{b}"]')).to_have_class(re.compile('landing345'))
        touch.send('End')
        assert state()[0][a]==before[0][b] and state()[0][b]==before[0][a]
        assert not l('#sheet').is_visible()
        undo(before)
    # Dropping outside, cancellation or another touch must have no effect.
    view()
    touch.drag(center(row(5)),(2,35))
    assert state()==before
    view()
    touch.drag(center(row(5)),center(dot(3)),'Cancel')
    p.wait_for_timeout(100)
    assert state()==before
    touch.send('Start',center(row(2)))
    touch.send('Move',center(dot(0)))
    touch.send('Start',center(dot(0)),center(row(4)))
    touch.send('End')
    p.wait_for_timeout(100)
    assert state()==before and not l('.drag345').count()
    expect(l('#editTools17 [data-edit17=undo]')).to_be_disabled()
    view()
    box=l('#formation').bounding_box()
    target=box['x']+box['width']*.50,box['y']+box['height']*.51
    for confirm in [False,True]:
        touch.drag(center(row(5)),target)
        expect(l('.switchDialog345[open]')).to_be_visible()
        assert state()==before
        if not confirm:
            p.keyboard.press('Escape')
            expect(l('.switchDialog345')).to_be_hidden()
            assert state()==before
    l('[data-out345="3"]').tap()
    assert state()[0][3]==before[0][5]
    assert sum(a!=b for a,b in zip(state()[1],before[1]))==1
    assert max(abs(a-b) for a,b in zip(center(dot(3)),target))<1
    undo(before)
    # Test all five discs and ensure none of their neighbours moves.
    for i in range(5):
        view()
        x,y=center(dot(i))
        touch.drag((x,y),(x,y-13 if i<3 else y+13))
        changed=state()
        assert changed[0]==before[0]
        assert [j for j in range(5) if changed[1][j]!=before[1][j]]==[i]
        undo(before)
    view()
    touch.drag(center(dot(1)),center(dot(0)))
    assert state()==before
    # Desktop users can drag directly, without waiting for a long press.
    p.mouse.move(*center(row(3)))
    p.mouse.down()
    p.mouse.move(*center(row(2)),steps=8)
    p.mouse.up()
    assert state()[0][2]==before[0][3]
    undo(before)
    width=l('#formation').bounding_box()['width']
    l('#zoom345').tap()
    assert l('#formation').bounding_box()['width']>width
    l('#zoom345').tap()
    assert state()==before
    l('#editTools17 summary').tap()
    l('#editTools17 [data-edit17=right]').press('Enter')
    assert state()!=before
    l('#cancel22').tap()
    assert state()==before
    # In landscape, holding near the clipped edge reveals the other half
    # of the editor. Cancelling leaves the entire selection untouched.
    p.set_viewport_size(dict(width=844,height=390))
    # Centre the actual board, not the combined pitch and controls, so
    # the disc is hit even if the expanded arrow panel is taller.
    l('#formation').evaluate("e=>e.scrollIntoView({block:'center',behavior:'instant'})")
    p.wait_for_timeout(300)
    box=l('#formation').bounding_box()
    nav=l('.nav15').bounding_box()
    top=nav['y']+nav['height'] if nav['y']<=1 else 0
    assert box['y']<0
    assert dot(0).evaluate("""e=>{
        const b=e.getBoundingClientRect();
        return document.elementFromPoint(b.x+b.width/2,b.y+b.height/2)===e;
    }""")
    touch.send('Start',center(dot(0)))
    touch.send('Move',(box['x']+box['width']/2,top+12))
    wacht(p,"top=>document.querySelector('#formation').getBoundingClientRect().top>=top",arg=top,timeout=3500)
    touch.send('Cancel')
    p.wait_for_timeout(100)
    assert state()==before
    p.set_viewport_size(dict(width=390,height=844))

def trial(b,archive,root,club,shots):
    path,team,times=scenario(root,club)
    with install(b,archive,touch=True) as p:
        p.set_default_timeout(12000)
        p.emulate_media(reduced_motion='reduce')
        load(p,path,team['name'])
        tap(p,'tab:Menu')
        tap(p,'go15:Tactiek:')
        expect(p.locator('#toast')).not_to_be_visible()
        layout(p,shots,club)
        check_values(p,team,times)
        print(team['name'],'· 5 schermmaten, dubbele tekst, 8 statistieken en rugnummers',flush=True)
        if club!='c0':
            return
        interactions(p)
        tap(p,'go15:Tactiek:Voorbereiding')
        tap(p,'tactics')
        interactions(p,True)
        tap(p,'tab:Overzicht')
        world=export(p,root/'controle.gz')
        result=world['teams'][club]
        assert result['formation']==team['formation']
        assert [a['id'] for a in result['roster']]==[a['id'] for a in team['roster']]
        print('Slepen, wisselen, tikken, annuleren, scrollen, herstel en vier terugroutes in beide editors · geen carrièrewijziging',flush=True)

if __name__=='__main__':
    args=ArgumentParser()
    args.add_argument('--archive',type=Path,default=ZIP)
    args.add_argument('--shots',type=Path)
    opt=args.parse_args()
    if opt.shots:opt.shots.mkdir(parents=True,exist_ok=True)
    with TemporaryDirectory(dir=DIST) as temp,sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=which('chromium'))
        try:
            for club in ['c0','c23','c16']:
                trial(browser,opt.archive,Path(temp),club,opt.shots)
        finally:
            browser.close()
