"""Vanuit de tegenstanderanalyse naar het juiste duel, ook bij oude scores."""
from argparse import ArgumentParser
from functools import partial
from http.server import ThreadingHTTPServer
from pathlib import Path
from shutil import which
from tempfile import TemporaryDirectory
from threading import Thread
from zipfile import ZipFile
from playwright.sync_api import sync_playwright,expect
from browser import Handler,ZIP
from beslisagenda import layout
from weergave06 import start06


def check(p,url,site,opt):
    start06(p,url,site)
    sample=p.evaluate('distribution06()')
    p.evaluate('select06()')
    p.evaluate('opponent06()')
    sheet=p.locator('#sheet')
    sources=sheet.locator('.sources37')
    sources.locator('summary').tap()
    expect(sources.locator(':scope > div')).to_have_count(5)
    sources.evaluate("e=>e.scrollIntoView({block:'start'})")
    layout(p,opt.shots,'bronnen','.sources37',opt.baseline)
    if opt.baseline:
        expect(sources.locator('button')).to_have_count(0)
        return
    links=sources.locator('button')
    stats=sources.get_by_role('checkbox',name='Cijfers per duel')
    expect(sources.locator('small').first).not_to_be_visible()
    stats.check()
    expect(sources.locator('small').first).to_be_visible()
    layout(p,opt.shots,'cijfers','.sources37')
    expect(links).to_have_count(5)
    expect(links.filter(has_text='film')).to_have_count(1)
    expect(links.filter(has_text='Teamcijfers')).to_have_count(4)
    for i,day in [(0,'10 jul 2027'),(1,'9 jul 2027'),(0,'10 jul 2027')]:
        btn=links.nth(i)
        btn.scroll_into_view_if_needed()
        btn.focus()
        before=sheet.evaluate('d=>d.scrollTop')
        btn.press('Enter')
        expect(sheet).to_contain_text(day)
        expect(sheet.locator('.a21-film')).to_have_count(int(i==0))
        expect(sheet).not_to_contain_text('€')
        if i==0:
            expect(sheet.locator('.fixture-pair strong')).to_have_text(' – '.join(map(str,sample['score'])))
            if opt.shots:p.screenshot(path=opt.shots/'detail.png')
        back=sheet.get_by_role('button',name='Terug naar analyse')
        back.press('Enter')
        expect(btn).to_be_focused()
        expect(stats).to_be_checked()
        assert abs(before-sheet.evaluate('d=>d.scrollTop'))<=1
        assert p.evaluate('unchanged06()')
    # An empty or damaged recording does not turn a team sheet into a film.
    p.evaluate("""()=>{
        const [,C,,,,,,O]=test06;
        const w=C.createWorld('c0',23903,['c0','c1','c2','c3']);
        const f={h:'c0',a:'c1',day:2,type:'league'};
        w.day=2;w.fixtures=[f,{...sample06,day:1,packed23:null,film21:[[{},[]]]}];
        O.show(w,f,'c1');
    }""")
    sources.locator('summary').tap()
    expect(links).to_have_count(1)
    expect(links).to_contain_text('Teamcijfers')
    expect(sheet).to_contain_text('0 met film')
    links.tap()
    expect(sheet.locator('.a21-film')).to_have_count(0)
    expect(sheet).to_contain_text('geen bruikbare opname')
    sheet.get_by_role('button',name='Terug naar analyse').tap()
    # A previous season can be stored in scores only. Two fixtures on the
    # same day against the same team must keep their own competition and score.
    p.evaluate("""()=>{
        const [,C,,,,,,O]=test06;
        const w=C.createWorld('c0',23903,['c0','c1','c2','c3']);
        const extra=[sample06.expected,sample06.stats,sample06.summary23];
        const f={h:'c0',a:'c1',day:2,type:'league'};
        const near=structuredClone(extra);
        near[0][1][1]=999;
        w.year=2;w.day=2;w.fixtures=[f];
        w.history=[{year:1,scores:[
          ['c0','c1',1,0,9,'league','Nederland',1,null,null,null,null,extra],
          ['c0','c1',2,3,9,'cup','Nederland',1,null,null,null,null,near]
        ],track32:{clubs:{c0:[0,0,'Deportivo La Coruña'],c1:[0,0,'Manchester United']}}}];
        O.show(w,f,'c1');
    }""")
    sources.locator('summary').tap()
    sources.evaluate("e=>e.scrollIntoView({block:'start'})")
    expect(links).to_have_count(2)
    expect(sheet.locator('.field37')).to_contain_text('tegen Deportivo La Coruña')
    layout(p,opt.shots,'archief','.sources37')
    stats.check()
    expect(links.filter(has_text='2–3').locator('..').locator('small')).to_contain_text('0,999 xG')
    for score,label in [('1–0','Competitie'),('2–3','Nationale beker')]:
        link=links.filter(has_text=score)
        expect(link).to_contain_text(label)
        link.tap()
        expect(sheet.locator('.fixture-pair')).to_contain_text('Deportivo La Coruña')
        expect(sheet.locator('.fixture-pair strong')).to_have_text(score.replace('–',' – '))
        expect(sheet).to_contain_text('14 jul 2026 · '+label)
        if score=='2–3':
            expect(sheet.locator('.ssl-x strong').last).to_have_text('0,999')
        expect(sheet.locator('.a21-film,.lab23')).to_have_count(0)
        layout(p,opt.shots,'oud-'+label,'#sheet .sheetbody')
        sheet.get_by_role('button',name='Terug naar analyse').tap()
        expect(link).to_be_focused()
    print('Wedstrijden apart, terug naar dezelfde selectie en positie, geen mutatie')


if __name__=='__main__':
    parser=ArgumentParser()
    parser.add_argument('--archive',type=Path,default=ZIP)
    parser.add_argument('--shots',type=Path)
    parser.add_argument('--baseline',action='store_true')
    opt=parser.parse_args()
    if opt.shots:opt.shots.mkdir(parents=True,exist_ok=True)
    with TemporaryDirectory() as temp,ZipFile(opt.archive) as source:
        source.extractall(temp)
        with ThreadingHTTPServer(('127.0.0.1',0),partial(Handler,directory=temp)) as server,sync_playwright() as pw:
            Thread(target=server.serve_forever,daemon=True).start()
            browser=pw.chromium.launch(executable_path=which('chromium'))
            try:
                p=browser.new_page(locale='nl-NL',viewport=dict(width=390,height=844),has_touch=True,is_mobile=True,service_workers='block',reduced_motion='reduce')
                p.set_default_timeout(20000)
                errors=[]
                p.on('pageerror',lambda e: errors.append(str(e)))
                check(p,f'http://127.0.0.1:{server.server_port}/',Path(temp),opt)
                assert not errors,errors
            finally:
                browser.close()
                server.shutdown()
