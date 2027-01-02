"""Wedstrijdklok, doorlopende score en terugkeer vanuit de film op de offline ZIP."""
import sys
from pathlib import Path
from shutil import which
from tempfile import TemporaryDirectory
from playwright.sync_api import sync_playwright,expect
import wedstrijdtaal49 as w
from coach_upgrade import install,DIST

def verify(p,folder,data,minimum):
    p.set_default_timeout(25000)
    p.emulate_media(reduced_motion='reduce')
    p.set_viewport_size(dict(width=390,height=844))
    w.load(p,folder/'twee.json')
    expect(p.locator('#toast')).to_be_hidden()
    for action in ['tab:Kalender','go15:Kalender:Agenda','agenda:past','report:'+data['first']]:
        w.tap(p,action)
    sheet=p.locator('#sheet[open]')
    p.evaluate('document.fonts.ready')
    expect(sheet.locator('.halfTime49')).to_have_text('Ruststand '+'–'.join(map(str,data['half'])))
    rows=sheet.locator('.previewGoals49 li')
    assert len(data['goals'])>2
    for i,goal in enumerate(data['goals'][-2:]):
        expect(rows.nth(i)).to_contain_text(goal['time'])
        expect(rows.nth(i)).to_contain_text(goal['player'])
    sheet.locator('.allGoals49 summary').tap()
    expect(rows.first).to_be_hidden()
    scores=[0,0]
    for i,goal in enumerate(data['goals']):
        scores[goal['side']]+=1
        row=sheet.locator('.ssl-goals li').nth(i)
        expect(row.locator('time')).to_have_text(goal['time'])
        expect(row.locator('span')).to_contain_text(goal['player'])
        expect(row.locator('b')).to_have_text('–'.join(map(str,scores)))
    assert scores==data['score']
    sheet.locator('[data-set23="tab"][data-v="Verloop"]').tap()
    for width,height in [(320,568),(568,320),(390,844),(844,390),(1280,800)]:
        p.set_viewport_size(dict(width=width,height=height))
        p.evaluate("""()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r(0))))""")
        problem=sheet.evaluate("""s=>[...s.querySelectorAll('.ssl-goals li time,.ssl-x strong')].filter(el=>{
            const box=el.getBoundingClientRect();
            return (el.tagName==='TIME'&&box.right>el.nextElementSibling.getBoundingClientRect().left)||
                el.scrollWidth>el.clientWidth+1||getComputedStyle(el).whiteSpace!=='nowrap';
        }).map(el=>el.outerHTML)""")
        assert not problem,(minimum,width,problem)
        broken=sheet.evaluate("""s=>[...s.querySelectorAll('.line23 time,.line23 b,.tabs23 button')]
           .filter(el=>{const r=document.createRange();r.selectNodeContents(el);
             return new Set([...r.getClientRects()].map(q=>Math.round(q.y))).size>1})
           .map(el=>el.outerHTML)""")
        assert not broken,(minimum,width,broken[:4])
        button=sheet.locator('.a21-film')
        button.evaluate("e=>e.scrollIntoView({block:'center',behavior:'instant'})")
        scroll=sheet.evaluate('s=>s.scrollTop')
        button.tap()
        expect(sheet.locator('#prev21')).to_be_disabled()
        expect(sheet.locator('#next21')).to_be_enabled()
        sheet.locator('#next21').tap()
        expect(sheet.locator('#history20')).to_have_value('1')
        expect(sheet.locator('.filmPick49 time')).to_have_text(data['shots'][1][2])
        expect(sheet.locator('.filmPick49 span')).to_contain_text('Zet 2')
        name=data['goals'][0]['player']
        assert sheet.locator('.reviewline').inner_text().count(name)==1
        expect(sheet.locator('#history20 option:checked')).to_contain_text(name)
        sheet.locator('.filmMoments49 summary').tap()
        expect(sheet.locator('.a21-jumps button').first).to_be_visible()
        broken=sheet.locator('.film49').evaluate("""s=>[...s.querySelectorAll(
          '.filmPick49 span,.reviewButtons06 button,.filmMoments49 button,.filmMoments49 summary,.a21-jumps'
        )].filter(e=>e.scrollWidth>e.clientWidth+1||e.scrollHeight>e.clientHeight+1||
          e.getBoundingClientRect().height<44&&e.tagName!=='SPAN').map(e=>[e.outerHTML.slice(0,120),e.clientWidth,e.scrollWidth])""")
        assert not broken,(minimum,width,broken)
        tags=sheet.locator('.a21-jumps button').evaluate_all("bs=>bs.map(b=>[Number(b.dataset.spot),b.textContent])")
        assert tags and [a[0] for a in tags]==sorted(a[0] for a in tags)
        checks=0
        for i,(number,start,end,block) in enumerate(data['shots']):
            items=[title for spot,title in tags if spot==i]
            if block:
                assert end and 'Doelreddend blok · '+end in items,(i,start,end,items)
                checks+=1
            for change in data['changes']:
                if change['count21']!=number-1 or change['free'] or change['reason']=='Noodwissel na uitval':continue
                label='Wissel · '+change['time']
                assert label in items
                for j,item in enumerate(items):
                    if item.startswith('Goal · '):
                        assert items.index(label)<j and item=='Goal · '+end
                        checks+=1
        assert checks>0
        for goal in data['goals']:
            label=('Eigen doelpunt' if goal['own'] else 'Goal')+' · '+goal['time']
            assert any(item==label for _,item in tags),label
        target=next(i for i,(_,_,_,block) in enumerate(data['shots']) if block)
        sheet.locator('.a21-jumps button[data-spot="'+str(target)+'"]').first.tap()
        expect(sheet.locator('#history20')).to_have_value(str(target))
        expect(sheet.locator('.filmPick49 time')).to_have_text(data['shots'][target][2])
        sheet.locator('#history20').select_option(str(data['moves']-1))
        expect(sheet.locator('#next21')).to_be_disabled()
        for selector in ('header .close','header .filmBack49'):
            box=sheet.locator(selector).bounding_box()
            assert box and 0<=box['x'] and box['x']+box['width']<=width+1 and box['height']>=44,(selector,box)
        sheet.locator('.sheetbody').evaluate('e=>e.scrollTop=e.scrollHeight')
        sheet.locator('.filmBack49').tap()
        expect(sheet.locator('.allGoals49[open]')).to_be_visible()
        expect(sheet.locator('.tabs23 .on23')).to_have_text('Verloop')
        after=sheet.evaluate('s=>s.scrollTop')
        assert abs(scroll-after)<=1,(minimum,width,scroll,after)
        print(minimum,width,height,checks,'momenten, terug naar',after,flush=True)

if __name__=='__main__':
    if len(sys.argv)>1:w.ZIP=Path(sys.argv[1]).absolute()
    with TemporaryDirectory(dir=DIST) as temp,sync_playwright() as pw:
        folder=Path(temp)
        data=w.fixtures(folder)
        for minimum in [0,24]:
            browser=pw.chromium.launch(executable_path=which('chromium') or which('google-chrome'),
                args=['--blink-settings=minimumFontSize='+str(minimum)] if minimum else [])
            try:
                with install(browser,w.ZIP,touch=True) as page:verify(page,folder,data,minimum)
            finally:browser.close()
