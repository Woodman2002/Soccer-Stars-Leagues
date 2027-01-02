"""De kas en prognose apart, met echte navigatie in een offline Pages-archief."""
from argparse import ArgumentParser
from gzip import decompress
from json import dumps,loads
from pathlib import Path
from shutil import which
from tempfile import TemporaryDirectory
from playwright.sync_api import sync_playwright,expect
from coach_upgrade import install,DIST,ZIP,click,export
from lezen import LARGE,CHECK

def cash(n):
    return ('−' if n<0 else '')+'€\xa0'+f'{abs(n):,}'.replace(',','.')

def check(p,shots,mode,opening):
    held=0 if mode=='licentie' else 5000
    due={'licentie':2000,'gemengd':5000,'termijn':3000}[mode]
    after=opening-held-(0 if mode=='termijn' else 2000)
    print(mode,opening,held,due,after,flush=True)
    assert p.locator('.vault31 h2').text_content()==cash(opening)
    pending=0 if mode=='termijn' else 2000
    assert opening-held-pending==after
    assert p.locator('.reserves49 b').all_text_contents()==[cash(held),*([cash(pending)] if pending else []),cash(after)]
    expect(p.locator('.reserves49 div').filter(has_text='Uit vrije kas')).to_have_count(int(pending>0))
    expect(p.locator('.reserves49')).to_contain_text('Vrij na betaling' if after>=0 else 'Tekort na betaling')
    assert p.locator('.payment49 .payLine49 b').text_content()==cash(due)
    if mode=='termijn':expect(p.locator('.payment49')).to_contain_text('Volledig gereserveerd')
    if mode=='gemengd':expect(p.locator('.payment49')).to_contain_text('Al gereserveerd '+cash(3000))
    expect(p.locator('.vault31')).to_be_visible()
    expect(p.locator('#toast')).to_be_hidden(timeout=12000)
    expect(p.locator('.payment49')).to_be_visible()
    expect(p.locator('.moneyBrief')).to_have_count(0)
    expect(p.locator('.vault31')).not_to_contain_text('Verwacht')
    expect(p.locator('.payRoutes49')).to_contain_text('Prognose')
    for width,height in [(390,844),(320,568),(1280,800)]:
        p.set_viewport_size(dict(width=width,height=height))
        for scale in [1,2]:
            if scale==2:p.evaluate(LARGE)
            p.evaluate('window.scrollTo(0,0)')
            p.evaluate('()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))')
            whole=p.locator('.cashSum49').evaluate_all('''nodes=>nodes.map(e=>({
              amount:e.textContent,lines:new Set([...e.children].map(c=>c.getBoundingClientRect().top)).size,
              extra:e.scrollWidth-e.clientWidth
            }))''')
            assert len(whole)>=4 and all(b['lines']==1 and b['extra']<=1 for b in whole),whole
            if shots:
                p.screenshot(path=shots/f'{mode}-{width}-{scale}.png')
                if scale==2:
                    p.locator('.vault31').screenshot(path=shots/f'{mode}-groot-{width}.png')
            # A compressed toolbar keeps the accessible Inbox name in
            # a dedicated 1px element. It has no printed text by design.
            sizing=p.evaluate(CHECK.replace("e.clientWidth&&e.clientHeight", """e.clientWidth&&e.clientHeight&&
              !(e.clientWidth===1&&e.clientHeight===1&&getComputedStyle(e).clipPath==='inset(100%)')"""))
            print(width,scale,sizing,flush=True)
            assert p.locator('.vault31').evaluate('e=>e.scrollWidth<=e.clientWidth+1')
            assert sizing['over']<=1 and not sizing['hidden'],sizing
            if scale==2:p.evaluate('normal()')
    p.set_viewport_size(dict(width=390,height=844))
    if mode!='licentie':return
    p.locator('.explain49 summary',has_text='Hoe werken reserveringen?').tap()
    expect(p.locator('.explain49 .moneyrow').first).to_be_visible()
    expect(p.locator('.explain49').first).to_contain_text('Nog uit de vrije kas nodig')
    p.locator('.payRoutes49 [data-act="go15:Geld:Prognose"]').tap()
    expect(p.locator('.moneyBrief')).to_be_visible()
    expect(p.locator('#app')).to_contain_text('Zonder toekomstige kaartverkoop')
    p.locator('.moneyBrief summary').first.tap()
    expect(p.locator('.moneyBrief dl')).to_contain_text('Spelerslonen')
    data=p.locator('details.budget-sheet',has_text='Hoe tellen lonen en termijnen mee?').last
    data.locator('summary').first.tap()
    expect(data).to_contain_text('Al als loonkosten geboekt')
    expect(data).to_contain_text('Transfertermijnen in S1')
    click(p,'tab:Menu')
    click(p,'go15:Geld:')
    p.locator('.payment49').tap()
    expect(p.locator('.liquidity44')).to_be_visible()

def run(browser,archive,folder,shots,mode):
    with install(browser,archive,touch=True) as p:
        p.set_default_timeout(45000)
        p.set_viewport_size(dict(width=390,height=844))
        p.emulate_media(reduced_motion='reduce')
        source=loads(decompress((Path(__file__).parent/'beginstanden/23901.json.gz').read_bytes()))
        w=source['w']
        t=w['teams'][w['club']]
        if mode!='licentie':
            if mode=='termijn':
                w['day']=1
                t['licenceYear9']=w['year']
            w['globe20']['bills']=[
                {'year':w['year'],'day':1,'to':t['id'],'from':'c1','amount':3},
                {'year':w['year']+1,'day':1,'to':t['id'],'from':'c2','amount':2}]
        file=folder/'start.json'
        file.write_text(dumps(source))
        with p.expect_file_chooser() as picker:click(p,'import')
        picker.value.set_files(file)
        p.locator('.hero31 .primary').filter(has_text='hervatten').tap()
        expect(p.locator('.bar15')).to_contain_text('PSV',timeout=45000)
        click(p,'tab:Menu')
        click(p,'go15:Geld:')
        check(p,shots,mode,round(t['cash']*1000))
        click(p,'tab:Overzicht')
        after=export(p,folder/'na.gz')
        for field in ['cash','flows','salaryDue22','playerDue11']:
            assert after['teams'][w['club']].get(field)==w['teams'][w['club']].get(field),field

if __name__=='__main__':
    args=ArgumentParser()
    args.add_argument('--archive',type=Path,default=ZIP)
    args.add_argument('--shots',type=Path)
    opt=args.parse_args()
    if opt.shots:opt.shots.mkdir(parents=True,exist_ok=True)
    with TemporaryDirectory(dir=DIST) as temp,sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=which('chromium'))
        try:
            for mode in ('licentie','gemengd','termijn'):
                run(browser,opt.archive,Path(temp),opt.shots,mode)
        finally:browser.close()
