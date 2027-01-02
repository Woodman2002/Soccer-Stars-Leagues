"""Loop op het toestel van een nieuwe clubkeuze naar een echt bestuursbesluit."""
from pathlib import Path
from shutil import which
from tempfile import TemporaryDirectory
from playwright.sync_api import sync_playwright,expect
from coach_upgrade import install,export,seed_next_draw,ZIP,DIST


def journey(p,width,folder):
    p.set_viewport_size(dict(width=width,height=568 if width==320 else 844))
    def tap(key):
        p.locator('[data-act="'+key+'"]:visible').first.tap()
        expect(p.locator('body')).not_to_have_attribute('aria-busy','true',timeout=45000)
    def shot(name):
        p.evaluate("async()=>{await document.fonts.ready;scrollTo(0,0)}")
        p.wait_for_timeout(225)
        assert p.evaluate("document.documentElement.scrollWidth<=innerWidth+1"),name
        p.screenshot(path=DIST/'clubkeuzes'/(name+'-'+str(width)+'.png'),animations='disabled')
    tap('setup:career')
    p.locator('#sheet [data-act^="pickleague:"]').filter(has_text='Nederland').tap()
    p.locator('#sheet [data-act^="pickdivision:"]').first.tap()
    tap('pickteam:c0')
    seed_next_draw(p,23901)
    tap('newcareer')
    expect(p.locator('[data-act="ct34:sign:c0"]')).to_be_visible(timeout=45000)
    shot('voorstel')
    tap('ct34:edit:c0')
    p.locator('#sheet summary',has_text='Bevoegdheden en clubbeleid').tap()
    p.locator('#ct-plan').select_option('jeugd')
    clause=p.locator('.coachYouth49')
    expect(clause).to_be_visible()
    expect(clause).to_contain_text('21 jaar of jonger')
    expect(clause).to_contain_text('22 jaar of jonger')
    expect(clause).to_contain_text('vijf officiële speelbeurten')
    p.locator('#ct-plan').select_option('balans')
    expect(clause).not_to_be_visible()
    tap('close')
    tap('ct34:sign:c0')
    expect(p.locator('.todayActions')).to_be_visible()
    shot('thuis')
    before=export(p,folder/'begin.gz')
    expect(p.locator('body>#toast')).to_be_visible(timeout=1200)
    assert p.evaluate("document.querySelector('#toast').getBoundingClientRect().bottom<=document.querySelector('.nav15').getBoundingClientRect().top")
    expect(p.locator('#toast')).to_be_hidden()
    tap('tab:Kalender')
    licence=p.locator('.entry28.money').filter(has_text='Licentiekosten')
    expect(licence).to_have_count(1)
    expect(licence.locator('summary')).to_contain_text('€ 2.000')
    expect(licence.locator('summary')).to_contain_text('Clubkas')
    day=p.locator('.date28').filter(has=licence)
    expect(day.locator('time')).to_contain_text('6')
    expect(day.locator('time')).to_contain_text('jul')
    licence.locator('summary').tap()
    shot('licentie')
    licence.locator('[data-act="go15:Geld:Overzicht"]').tap()
    expect(p.locator('.payment49')).to_contain_text('6 jul')
    expect(p.locator('.payment49')).to_contain_text('€ 2.000')
    tap('back15')
    expect(licence).to_have_attribute('open','')
    tap('agenda:actions')
    expect(licence).to_have_count(0)
    tap('tab:Menu')
    expect(p.locator('.hub15 .tile15 small')).to_have_count(16)
    shot('menu')
    tap('go15:Geld:')
    expect(p.locator('.payment49')).to_be_visible()
    expect(p.locator('.moneySnapshot')).to_have_count(0)
    shot('geld')
    p.locator('.payRoutes49 [data-act="go15:Geld:Prognose"]').tap()
    expect(p.locator('.moneySnapshot>div')).to_have_count(2)
    shot('prognose')
    tap('tab:Menu')
    tap('go15:Bestuur:')
    tap('go15:Bestuur:Overleg')
    expect(p.locator('.chairTopics .hcAsk21')).to_have_count(21)
    shot('overleg')
    tap('career21:ask:assistant')
    expect(p.locator('.chairCost b')).to_contain_text('€')
    shot('scout')
    tap('close')
    tap('career21:ask:solvency')
    expect(p.locator('.chairRequest')).to_contain_text('minstens € 0')
    tap('close')
    tap('career21:ask:project')
    expect(p.locator('.chairRequest')).to_contain_text('zes officiële speelbeurten')
    expect(p.locator('.chairRequest')).to_contain_text('22 jaar of jonger in seizoen 1 en 2')
    expect(p.locator('.chairRequest')).to_contain_text('Twee jonge spelers in één duel tellen twee keer')
    tap('close')
    tap('tab:Overzicht')
    after=export(p,folder/'gelezen.gz')
    assert before==after,[k for k in before if before[k]!=after.get(k)]
    tap('tab:Menu')
    tap('go15:Bestuur:')
    tap('go15:Bestuur:Overleg')
    tap('career21:ask:expectations')
    tap('career21:discuss:expectations')
    expect(p.locator('#sheet')).to_contain_text('Besproken')
    expect(p.locator('#sheet')).to_contain_text('Wat verwachten jullie dit seizoen')
    shot('antwoord')
    tap('career21:close:')
    history=p.locator('.chairHistory').first
    expect(history).to_contain_text('Seizoensdoelen')
    tap('tab:Overzicht')
    signed=export(p,folder/'gevraagd.gz')
    talk=signed['private21']['talks'][0]
    assert talk['key']=='expectations' and talk['answer']=='Besproken'
    assert signed['teams']['c0']['cash']==before['teams']['c0']['cash']
    assert signed['private21']['promises']==before['private21']['promises']
    assert len(signed['private21']['talks'])==len(before['private21']['talks'])+1
    print(width,23901,'PSV, eerste contract, geld, vier vragen, één werkelijk gesprek, geen extra kosten of beloftes')

if __name__=='__main__':
    (DIST/'clubkeuzes').mkdir(exist_ok=True)
    with TemporaryDirectory(dir=DIST) as folder,sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=which('chromium'))
        for width in [390,320]:
            with install(browser,ZIP,touch=True) as page:
                try:journey(page,width,Path(folder))
                except Exception:
                    page.screenshot(path=DIST/'clubkeuzes'/'fout.png')
                    raise
        browser.close()
