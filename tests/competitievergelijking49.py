"""Vergelijk de sportieve uitleg op de echte schermen van Kaatsvoetbal 17 en SSL."""
from argparse import ArgumentParser
from pathlib import Path
from shutil import which
from time import perf_counter
from playwright.sync_api import sync_playwright,expect
import rollenvergelijking49 as r
from rollenvergelijking49 import local,capture,enter,touch,go
from clubstartvergelijking49 import exists,confirm

def clock(p,selector,ready=None):
    begin=perf_counter()
    target=p.locator(selector+':visible').first
    expect(target).to_be_visible(timeout=5000)
    found=perf_counter()
    target.tap()
    if ready:expect(p.locator(ready).first).to_be_visible(timeout=60000)
    p.evaluate('()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))')
    print(selector,'zoeken',round((found-begin)*1000),'ms','klaar',round((perf_counter()-begin)*1000),'ms',flush=True)

def career(p):
    enter(p)
    nav='[data-k13nav=comp]'
    for label in ('pd','stand','cup','europe','coef'):
        clock(p,nav,'[data-k13go="comp/'+label+'"]')
        clock(p,'[data-k13go="comp/'+label+'"]')
        capture(p,'carriere-'+label)
        heading=dict(pd='PROMOTIE & DEGRADATIE',stand='DIVISIES',cup='NATIONALE BEKER',europe='EUROPEES VOETBAL',coef='COËFFICIËNTENLIJST')
        assert heading[label] in p.locator('body').inner_text()
        if label=='stand':
            print('divisies',p.locator('#cmDivision').all_text_contents())
    assert p.evaluate("()=>cmTeam(cm.my).name")=='ADO Den Haag'

def extend(p):
    def size():return p.evaluate('()=>kFlowNextCount(cmTeam(cm.my))')
    if size()>=5:return
    go(p,'squad/contracts')
    capture(p,'contracten')
    seen=set()
    while size()<5:
        candidates=p.locator('[data-k13ct]:visible').all()
        choice=next((x for x in candidates if x.get_attribute('data-k13ct') not in seen),None)
        assert choice,'Geen speler beschikbaar om te verlengen'
        seen.add(choice.get_attribute('data-k13ct'))
        n=len(seen)
        choice.tap()
        p.wait_for_timeout(435)
        capture(p,'contract-'+str(n))
        for button in ['#k13Sheet [data-send]','#k13Sheet [data-ct=acc]','#k13Sheet button[data-close]']:
            if not exists(p,button):continue
            touch(p,button)
            p.wait_for_timeout(420)
            confirm(p)
            if exists(p,'dialog[open] [data-hz=typ]'):
                # In 18.0 b2 the local, fictional manager has to sign
                # on a separate sheet before the contract can be closed.
                capture(p,'ondertekenen-'+str(n))
                touch(p,'dialog[open] [data-hz=typ]')
                p.locator('dialog[open] .k17hz-t input:visible').fill('Manager')
                touch(p,'dialog[open] [data-hz=ja]')
                expect(p.locator('dialog[open] [data-hz=ja]')).to_have_count(0,timeout=15000)
                confirm(p)
        print('Na contractvoorstel',n,'spelers voor volgend seizoen',size(),flush=True)
    touch(p,'[data-k13nav=home]')
    expect(p.locator('[data-k13d=end]')).to_be_visible(timeout=5000)
    capture(p,'klaar-voor-overgang')

def season(p):
    for k in ('#k75NewCareer','[data-k14m=club]','#k14SuPick','[data-pkc=Nederland]','[data-pkd="4"]'):
        touch(p,k)
    capture(p,'wachtkamer')
    for k in ('[data-pkpick="Nederland|c32"]','[data-k14f=single]','#cmNew'):
        touch(p,k)
    expect(p.locator('[data-k13nav=menu]').first).to_be_visible(timeout=60000)
    p.wait_for_timeout(900)
    capture(p,'wachtlijst')
    def state():return p.evaluate("()=>[cmTeam(cm.my)?.name,cm.season,cm.round,cm.phase]")
    old=state()
    prev=None
    for i in range(120):
        current=state()
        stamp=p.locator('#k13DayIn').inner_text() if exists(p,'#k13DayIn') else p.locator('body').inner_text()[:100]
        print(i,current,stamp[:85].replace('\n',' '),flush=True)
        if current[1]==old[1]+1:
            assert current[0]==old[0]
            expect(p.locator('#k10CardClose')).to_be_visible(timeout=12000)
            capture(p,'volgend-seizoen')
            touch(p,'#k10CardClose')
            p.wait_for_timeout(480)
            assert old[0].upper() in p.locator('body').inner_text().upper()
            go(p,'comp/stand')
            capture(p,'nieuwe-indeling')
            assert 'DIVISIES' in p.locator('body').inner_text()
            return
        if [current,stamp]==prev:break
        prev=[current,stamp]
        if exists(p,'[data-k13d=end]') or exists(p,'#cmNextSeason'):
            capture(p,'overgang')
            extend(p)
            touch(p,'[data-k13d=end]' if exists(p,'[data-k13d=end]') else '#cmNextSeason')
            p.wait_for_timeout(1250)
            p.wait_for_timeout(550)
            confirm(p)
        elif exists(p,'[data-k13d=ff]'):
            touch(p,'[data-k13d=ff]')
            p.wait_for_timeout(600)
            p.wait_for_function('()=>!K13ff()',timeout=390000)
        elif exists(p,'#k13Opts summary'):
            if not exists(p,'#cmSim'):touch(p,'#k13Opts summary')
            if not exists(p,'#cmSim'):break
            capture(p,'ronde-'+str(i))
            touch(p,'#cmSim')
            p.wait_for_timeout(700)
            confirm(p)
        elif exists(p,'[data-k13d=next]'):
            touch(p,'[data-k13d=next]')
            p.wait_for_timeout(1200)
        else:break
        expect(p.locator('#wOverlay')).not_to_be_visible(timeout=390000)
        p.wait_for_timeout(620)
    raise AssertionError('Geen seizoensovergang bereikt')

def nations(p):
    capture(p,'vrije-start')
    clock(p,'#k14Nat','[data-tt="CA"]')
    clock(p,'[data-tt="CA"]')
    clock(p,'[data-q="1"]')
    capture(p,'landenkeuze')
    clock(p,'#fCreate','#fExit')
    for i in range(25):
        capture(p,'land-'+str(i))
        key=next((k for k in ['#fSimToMe','#fSimRound','[data-sim87]'] if exists(p,k)),None)
        if not key:
            assert 'WINNAAR COPA AMÉRICA' in p.locator('body').inner_text()
            print('Slot',p.locator('body').inner_text()[:187],flush=True)
            return
        clock(p,key)
        p.wait_for_timeout(225)
        expect(p.locator('.k87overlay')).not_to_be_visible(timeout=180000)
    raise AssertionError('Geen toernooislot gevonden')

if __name__=='__main__':
    args=ArgumentParser()
    args.add_argument('--kaatsvoetbal',required=True,type=Path)
    args.add_argument('--shots',type=Path,default=Path('dist/bekervergelijking'))
    args.add_argument('--only',nargs='+',default=['career','nations','season'])
    opt=args.parse_args()
    r.folder=opt.shots
    r.folder.mkdir(parents=True,exist_ok=True)
    with sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=which('chromium'))
        try:
            failed=[]
            for key in opt.only:
                with local(browser,opt.kaatsvoetbal) as p:
                    try:{'career':career,'nations':nations,'season':season}[key](p)
                    except Exception as e:
                        capture(p,'fout-'+key)
                        print('Fout',key,str(e)[:288],flush=True)
                        failed.append(key)
            assert not failed,failed
        finally:browser.close()
