"""Eerste vijf, nieuwe reeks en doorgeven op een klein scherm."""
from pathlib import Path
from shutil import which
from sys import argv
from playwright.sync_api import sync_playwright,expect
from coach_upgrade import install,ZIP
from mobile import Touch,act,match_record
from series import begin

def check(p):
    p.set_viewport_size(dict(width=320,height=568))
    p.set_default_timeout(12000)
    begin(p,'pen')
    t=Touch(p)
    for i in range(12):
        if i:act(p,'pen:next')
        expect(p.locator('#dive21')).to_be_visible()
        assert p.locator('.penCycle').count()==0
        if i==10:
            p.locator('#dive21').press('End')
            expect(p.locator('#choice21')).to_have_text('100% rechts')
        act(p,'pen:commit')
        if i in (0,10):
            # Real offline restart between the keeper's choice and the taker.
            before=match_record(p)
            assert before['series']['stage']=='handoff'
            assert p.reload().from_service_worker
            act(p,'resumefree')
            expect(p.locator('[data-act="pen:ready"]')).to_be_visible()
            after=match_record(p)
            assert before['series']==after['series'] and before['score']==after['score']
            assert len(after['series']['attempts'])==i
            t=Touch(p)
        expect(p.locator('#dive21')).to_have_count(0)
        expect(p.locator('#choice21')).to_have_count(0)
        expect(p.locator('.penCycle')).to_have_count(0)
        act(p,'pen:ready')
        expect(p.locator('.penCycle summary')).to_contain_text('Nemer '+str(i//2%5+1)+' van 5')
        saved=match_record(p);s=saved['turn']
        assert saved['series']['stage']=='aim'
        assert len(saved['series']['attempts'])==i
        order=saved['series']['orders'][s][i//2%5:]
        names=[saved['teams'][s]['roster'][saved['on'][s][slot]]['name'] for slot in order]
        p.locator('.penCycle summary').tap()
        expect(p.locator('.penCycle p').last).to_have_text(' · '.join(names))
        assert p.evaluate("()=>[document.documentElement,document.querySelector('#penaction')].every(e=>e.scrollWidth<=e.clientWidth+1)")
        if i>=10:
            expect(p.locator('#penledger')).to_contain_text('Extra ronde 1')
            expect(p.locator('.penCycle')).to_contain_text('De volgorde begint opnieuw')
            print(i+1,p.locator('.penCycle').inner_text(),flush=True)
        p.locator('.penCycle summary').tap()
        if i in (0,10):p.screenshot(path=Path('dist')/f'nemers{i}.png')
        box=p.locator('#board').bounding_box()
        x=box['x']+box['width']/2
        y=box['y']+box['height']*.48
        assert box['height']>=95,box
        d=box['height']*.38
        # The regular shots deliberately miss the ball. No result or score is injected.
        t.send('Start',(x,y))
        t.send('Move',(x+(-.18*d if i==10 else .78*d),y+d))
        expect(p.locator('#penpower')).to_contain_text('100%')
        t.send('End')
        expect(p.locator('#app')).to_have_attribute('data-pen21','result' if i<11 else 'done')
        x=match_record(p)
        print(i,x['series']['attempts'][-1],x['series']['goals'],flush=True)
        assert x['score']==[0,0]
    expect(p.locator('#penaction')).to_contain_text('Arsenal wint')
    expect(p.locator('#penscore')).to_have_text('0 – 1')

if __name__=='__main__':
    with sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=which('chromium') or which('google-chrome'))
        with install(browser,Path(argv[1]) if len(argv)>1 else ZIP,touch=True) as page:check(page)
        browser.close()
