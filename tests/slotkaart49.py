"""Toets vier seizoenssloten uit de proef van tools/slotbeelden49.mjs."""
from argparse import ArgumentParser
from pathlib import Path
from json import loads
from shutil import which
from playwright.sync_api import sync_playwright,expect
from coach_upgrade import install,DIST,ZIP,click
from lezen import LARGE
from contrast49 import measure

def money(n,change=False):
    sign='−' if n<0 else '+' if change and n>0 else ''
    return sign+'€ '+format(abs(n),',').replace(',','.')

def test(browser,archive,folder):
    checks=loads((DIST/'slotclubs.json').read_text())
    assert len(checks)==4,checks
    for case in checks:
        with install(browser,archive,touch=True) as p:
            p.set_default_timeout(60000)
            p.set_viewport_size(dict(width=320,height=568))
            p.emulate_media(reduced_motion='reduce')
            kind=case['kind']
            with p.expect_file_chooser() as picker:click(p,'import')
            picker.value.set_files(DIST/(kind+'.json.gz'))
            expect(p.locator('.hero31')).to_contain_text(case['name'],timeout=190000)
            p.locator('.hero31 .primary').tap()
            expect(p.locator('.bar15')).to_contain_text(case['name'],timeout=70000)
            section=p.locator('.moment31').first
            rows={'champion':'Landskampioen','up':'Sportieve promotie','down':'Sportieve degradatie','cup':'Beker Nederland'}
            expect(section).to_contain_text(rows[kind])
            lines=section.locator('p').all_inner_texts()
            assert any(row.startswith(rows[kind]) for row in lines),lines
            if kind in ('up','down'):assert any('Divisie\xa0' in row for row in lines),lines
            if kind=='up':assert any(row=='Kampioen Divisie\xa02' for row in lines),lines
            if case['ticket']:
                dest=section.locator('button.end-europe')
                expect(dest.locator('b')).to_have_text(case['ticket']+' · groepsfase')
                expect(dest).to_contain_text('Inschrijving op 22 juli vereist')
                expect(dest).to_have_attribute('data-act','go15:Competities:Coëfficiënten')
            else:expect(section.locator('button.end-europe')).to_have_count(0)
            expect(section.locator('.rank49')).to_contain_text('Plaats '+str(case['rank']))
            expect(p.locator('.endReview49')).to_contain_text('De jaarafrekening volgt als je doorgaat.')
            expect(p.locator('.endStats49')).not_to_contain_text('Prognose')
            stats=p.locator('.endStats49 .cashSum49')
            expect(stats).to_have_text([money(case['cash']),money(case['delta'],True)])
            expect(p.locator('.endActions49 [data-act="season"]')).to_have_count(1)
            expect(p.locator('.endReview49 [data-act="go15:Bestuur:"]')).to_have_count(1)
            expect(p.locator('#app')).not_to_contain_text('Eindbeoordeling')
            expect(p.locator('#app')).not_to_contain_text('Plaats behouden')
            if kind=='cup':expect(section.locator('.end-cup')).to_have_count(1)
            text=section.inner_text()
            print(kind,text.replace('\n',' '),flush=True)
            ax=p.context.new_cdp_session(p)
            for width,height in [(320,568),(390,844)]:
                p.set_viewport_size(dict(width=width,height=height))
                for scale in [1,2]:
                    if scale==2:p.evaluate(LARGE)
                    if case['ticket']:
                        size=dest.locator('b').evaluate("e=>parseFloat(getComputedStyle(e).fontSize)")
                        if scale==1:original=size
                        else:assert size>=original*1.95,(size,original)
                    section.evaluate("e=>e.scrollIntoView({block:'center',behavior:'instant'})")
                    result=measure(p,f'{kind}-{width}-{scale}',ax,folder)
                    assert not result['failures'] and not result['unnamed'] and not result['small']
                    assert section.evaluate("e=>e.scrollWidth-e.clientWidth<=1")
                    assert p.evaluate("document.documentElement.scrollWidth<=document.documentElement.clientWidth+1")
                    review=p.locator('.endReview49')
                    review.evaluate("e=>e.scrollIntoView({block:'center',behavior:'instant'})")
                    finance=measure(p,f'{kind}-kas-{width}-{scale}',ax,folder)
                    assert not finance['failures'] and not finance['unnamed'] and not finance['small']
                    assert stats.evaluate_all("a=>a.length===2&&a.every(n=>n.scrollWidth<=n.clientWidth+1)")
                    assert not finance['sizes']['under44']
                    if scale==2:p.evaluate('normal()')
            if case['ticket']:
                dest.first.tap()
                expect(p.locator('.rail15 .on')).to_contain_text('Coëfficiënten')
                click(p,'back15')
                expect(p.locator('.moment31').first).to_have_text(text,use_inner_text=True)

if __name__=='__main__':
    args=ArgumentParser()
    args.add_argument('--archive',type=Path,default=ZIP)
    args.add_argument('--shots',type=Path)
    opt=args.parse_args()
    if opt.shots:opt.shots.mkdir(parents=True,exist_ok=True)
    with sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=which('chromium'))
        try:test(browser,opt.archive,opt.shots)
        finally:browser.close()
