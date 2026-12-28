"""Eerste kennismaking, besluiten en clubkeuze in een offline Pages-ZIP."""
from argparse import ArgumentParser
from pathlib import Path
from shutil import which
from tempfile import TemporaryDirectory
from playwright.sync_api import sync_playwright,expect
from coach_upgrade import install,export,seed_next_draw,ZIP,DIST
from mobile import Touch


def tap(page,key):
    page.locator('[data-act="'+key+'"]:visible').first.tap()
    expect(page.locator('body')).not_to_have_attribute('aria-busy','true',timeout=40000)


def learn(page,key):
    page.locator('#learn [data-learn="'+str(key)+'"]').last.tap()


def fit(page,shots,name):
    bad=page.evaluate("""()=>[document.documentElement,...document.querySelectorAll(
      '#sheet[open], #learn, #learnStage, #learn :is(button,select), #careerChoice, .clubBrief, .clubBrief :is(button,summary), .turnDesk, .turnDesk button, .freeReason')]
      .filter(el=>el.offsetWidth&&(el.scrollWidth>el.clientWidth+1&&el.tagName!=='SELECT'||
        el.matches('button,summary,select')&&Math.min(el.offsetWidth,el.offsetHeight)<44))
      .map(e=>[e.id||e.className,e.innerText.slice(0,20),e.offsetWidth,e.offsetHeight,e.scrollWidth])""")
    assert not bad,(name,bad)
    if shots:page.screenshot(path=shots/(name+'-'+str(page.viewport_size['width'])+'.png'),animations='disabled')


def exercise(p,shots):
    expect(p.locator('#learn canvas')).to_be_visible()
    p.wait_for_timeout(240)
    fit(p,shots,'oefening')
    canvas=p.locator('#learn canvas')
    b=canvas.bounding_box()
    x,y=b['x']+b['width']/2,b['y']+b['height']/2
    finger=Touch(p)
    finger.drag((x,y),(x,y+.12*b['height']),'Cancel')
    expect(p.locator('#learnReply')).to_be_empty()
    finger.drag((x,y),(x,y+.12*b['height']))
    expect(p.locator('#learnReply')).to_contain_text('Recht omhoog')
    fit(p,shots,'na-schot')
    learn(p,'1')
    fit(p,shots,'wissel')
    assert p.locator('#learnOut option').count()==5
    p.select_option('#learnIn',index=1)
    player=p.locator('#learnIn option:checked').inner_text().split(' · ')[0]
    learn(p,'replace')
    expect(p.locator('#learnStage')).to_contain_text(player)
    expect(p.locator('#learnStage')).to_contain_text('Wissel gelukt')
    fit(p,shots,'gewisseld')
    learn(p,'2')
    expect(p.locator('#learnPay')).to_be_visible(timeout=45000)
    fit(p,shots,'bod')
    p.select_option('#learnPay',index=1)
    learn(p,'bid')
    expect(p.locator('#learnStage')).to_contain_text('Tegenbod')
    fit(p,shots,'tegenbod')
    learn(p,'2')
    expect(p.locator('#learnPay')).to_be_visible(timeout=45000)
    learn(p,'bid')
    expect(p.locator('#learnStage')).to_contain_text('Contract getekend')
    expect(p.locator('#learnStage')).to_contain_text('Klaar')
    fit(p,shots,'contract')
    p.locator('#learnStage [data-learn=skip]').tap()
    expect(p.locator('#learn')).not_to_be_visible()
    print('Schot, annuleren, bankkeuze, wissel, tegenbod en ondertekening',p.viewport_size)


def club(p,shots,club):
    tap(p,'setup:career')
    p.locator('#sheet [data-act^="pickleague:"]').filter(has_text='Nederland').tap()
    p.locator('#sheet [data-act^="pickdivision:"]').nth(1 if club=='c14' else 0).tap()
    tap(p,'pickteam:'+club)
    seed_next_draw(p,23901)
    tap(p,'previewClub')
    card=p.locator('#sheet .challengeBrief')
    expect(card).to_contain_text('Bestuur')
    preview=card.text_content()
    fit(p,shots,'clubkeuze')
    tap(p,'newcareer')
    expect(p.locator('.ctStart .challengeBrief')).to_have_text(preview,timeout=40000)
    tap(p,'ct34:sign:'+club)
    expect(p.locator('.turnDesk')).to_contain_text('Jij bent aan zet')
    fit(p,shots,'besluiten')


def run(p,width,folder,shots):
    p.set_viewport_size(dict(width=width,height=568 if width==320 else 844))
    p.set_default_timeout(20000)
    p.on('pageerror',lambda e: print('Fout op pagina',str(e)))
    p.emulate_media(reduced_motion='reduce')
    p.evaluate("localStorage.setItem('ssl.shot-measurement.v1','[]')")
    tap(p,'firstSteps')
    learn(p,'skip')
    expect(p.locator('#learn')).not_to_be_visible()
    selected='c14' if width==320 else 'c2'
    club(p,shots,selected)
    if selected=='c14':
        expect(p.locator('.turnDesk li').first).to_contain_text('te ontbreken bij de betaling')
    else:
        expect(p.locator('.turnMoney')).to_contain_text('lijkt gedekt')
        expect(p.locator('.turnMoney')).to_contain_text('aan het eind van dit seizoen · ≈')
    before=export(p,folder/'voor.gz')
    assert before['club']==selected and before['seed']==23901
    tap(p,'tryGuide')
    exercise(p,shots)
    assert p.evaluate("localStorage.getItem('ssl.shot-measurement.v1')")=='[]'
    after=export(p,folder/'na.gz')
    assert before==after,[k for k in before if before[k]!=after.get(k)]
    expect(p.locator('.careerGuide')).to_have_count(0)
    tap(p,'tab:Menu')
    tap(p,'firstSteps')
    learn(p,1)
    expect(p.locator('#learnOut')).to_be_visible()
    learn(p,'skip')
    tap(p,'tab:Overzicht')
    p.locator('.turnDesk [data-act="go15:Geld:Overzicht"]').tap()
    expect(p.locator('.moneyBrief')).to_contain_text('Controleer de betaaldag' if selected=='c14' else 'tekort')
    fit(p,shots,'geld')
    p.locator('.moneyBrief summary').tap()
    expect(p.locator('.moneyBrief dl')).to_contain_text('Spelerslonen')
    fit(p,shots,'raming')
    p.locator('.moneyBrief [data-act="go15:Geld:Toezicht"]').tap()
    expect(p.locator('.moneyBrief')).not_to_be_visible()
    tap(p,'tab:Transfers')
    tap(p,'dealview:free')
    reason=p.locator('.freeReason').first
    expect(reason).to_contain_text('Geschatte voorgeschiedenis')
    reason.scroll_into_view_if_needed()
    fit(p,shots,'vrije-speler')
    line=reason.inner_text().split(' · ')[-1]
    reason.tap()
    expect(p.locator('#sheet')).to_contain_text(line)
    tap(p,'close')
    assert p.reload().from_service_worker
    p.locator('.hero31 [data-act^="load:"]').first.tap()
    expect(p.locator('.turnDesk')).to_be_visible(timeout=45000)
    expect(p.locator('.careerGuide')).to_have_count(0)
    print('Ongewijzigde carrière en meetreeks, werkelijke uitdaging, besluit, kas en vertrekreden',width)


if __name__=='__main__':
    parser=ArgumentParser()
    parser.add_argument('--archive',type=Path,default=ZIP)
    parser.add_argument('--shots',type=Path)
    args=parser.parse_args()
    if args.shots:args.shots.mkdir(parents=True,exist_ok=True)
    with TemporaryDirectory(dir=DIST) as temp,sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=which('chromium') or which('google-chrome'))
        with install(browser,args.archive,touch=True) as page:
            for width in [320,390]:
                try:run(page,width,Path(temp),args.shots)
                except Exception:
                    if args.shots:page.screenshot(path=args.shots/'fout.png')
                    raise
                if width==320:
                    page.locator('header.mast [data-act="home"]').tap()
                    page.evaluate("localStorage.removeItem('ssl.backup.welcome')")
                    page.reload()
        browser.close()
