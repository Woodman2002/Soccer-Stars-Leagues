"""03-10. An interrupted or timed-out touch must not fire into the next turn."""
import json,subprocess
from browser import ROOT
from shutil import which
from playwright.sync_api import sync_playwright,expect
from coach_upgrade import install,ZIP
from mobile import act,begin_match,match_record,pitch,Touch
from scorebord49 import stable
from slotbal49 import restore

def trial(browser,width,height):
    with install(browser,ZIP,touch=True) as page:
        page.set_default_timeout(20000)
        page.set_viewport_size(dict(width=width,height=height))
        begin_match(page,'local')
        act(page,'pause')
        act(page,'exitlive')
        expect(page.locator('.landing31')).to_be_visible()
        match_record(page,'direct')
        original=match_record(page)
        if width==390:
            # Leave enough time for an entire second turn, so ending
            # the period cannot mask an accidental release to the rival.
            original['clock']['elapsed']=120
            restore(page,original)
        else:
            act(page,'resumefree')
        stable(page)
        page.evaluate("""()=>{
          window.scrolls49=[];
          addEventListener('scroll',()=>scrolls49.push([scrollX,scrollY]));
        }""")
        touch=Touch(page)
        field=pitch(page)
        center=field(475,248)
        power=page.locator('#pvalue')
        # A double tap, then a drag right up to each screen edge.
        for _ in range(2):
            touch.send('Start',center)
            touch.send('End')
        expect(page.locator('#score')).to_have_text('0 – 0')
        timer=page.locator('.turnmeter output')
        clock=lambda:float(timer.text_content().split()[0].replace(',','.'))
        t0=clock()
        for edge in [1,width-1]:
            touch.send('Start',center)
            touch.send('Move',(edge,center[1]))
            expect(power).to_have_text('100%')
            touch.send('Cancel')
            expect(power).to_have_text('–')
        # Let the real clock expire without releasing a live pull.
        touch.send('Start',center)
        touch.send('Move',field(280,248))
        expect(power).to_have_text('100%')
        t1=clock()
        assert 0<t1<=t0
        expect(page.locator('#turn')).not_to_have_text('Thuis aan zet',timeout=17000)
        touch.send('End')
        expect(page.locator('#score')).to_have_text('0 – 0')
        expect(page.locator('[data-act=profile22]')).to_have_count(0)
        expect(power).to_have_text('–')
        assert page.evaluate('!scrollX&&!scrollY&&!scrolls49.length')
        act(page,'pause')
        saved=match_record(page)
        assert not saved.get('currentShot') and not saved.get('actions20')
        assert saved['clock']['elapsed']>original['clock']['elapsed']
        assert saved['turn']==1 and saved['phase'] in ['break','aim'],(saved['turn'],saved['phase'])
        if width==390:
            assert saved['phase']=='aim'
            limit=int(subprocess.check_output(['node','--input-type=module','-e',"""
             import {engine} from './tests/bundle.mjs';import {readFileSync} from 'node:fs';
             const {core_clock:K}=await engine();
             console.log(K.turnLimit(JSON.parse(readFileSync(0,'utf8'))));
            """],cwd=ROOT,input=json.dumps({k:original[k] for k in ('teams','on','turn','limit21','relaxedAim')
                                      if k in original},allow_nan=False).encode()))
            spent=saved['clock']['elapsed']-original['clock']['elapsed']-saved['clock']['aim']
            print('Verbruik eerste beurt en werkelijke grens',spent,limit,flush=True)
            assert spent==limit,(spent,limit)
        assert [(a['x'],a['y']) for a in saved['board']]==[(a['x'],a['y']) for a in original['board']]
        print(width,'dubbel tikken, beide randen, annuleren en te laat loslaten',t0,t1,saved['turn'],saved['phase'],flush=True)

if __name__=='__main__':
    with sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=which('chromium'))
        for size in [(320,568),(390,844)]:trial(browser,*size)
        browser.close()
