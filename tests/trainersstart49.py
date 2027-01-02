"""Eerste contract, trainer, opdracht en vacaturekeuze via de geïnstalleerde Pages-ZIP."""
from argparse import ArgumentParser
from pathlib import Path
from shutil import which
from playwright.sync_api import sync_playwright,expect
from coach_upgrade import install,ZIP
from mobile import seed_next_draw
from facilities import tap
from beslisagenda import layout,SIZES

def profile(p):
    p.emulate_media(reduced_motion='reduce')
    p.set_default_timeout(30000)
    tap(p,'setup:career')
    p.locator('#sheet [data-act^="pickleague:"]').filter(has_text='Nederland').tap()
    p.locator('#sheet [data-act^="pickdivision:"]').nth(2).tap()
    tap(p,'pickteam:c23')
    seed_next_draw(p,23901)
    tap(p,'previewClub')
    intro=p.locator('#sheet .challengeBrief')
    expect(intro).to_contain_text('Reservebank')
    expect(intro).to_contain_text('3 spelers')
    expect(intro).to_contain_text('één uitvaller')
    preview=intro.text_content()
    tap(p,'newcareer')
    expect(p.locator('.ctStart .challengeBrief')).to_have_text(preview)
    expect(p.locator('#showMarks49')).not_to_be_checked()
    p.locator('.coachAutograph49').tap()
    expect(p.locator('#showMarks49')).to_be_checked()
    tap(p,'ct34:sign:c23')
    marks=p.locator('.coachSigned49')
    expect(marks).to_contain_text('Roda JC')
    expect(marks.locator('svg path')).to_have_count(2)
    expect(marks).to_contain_text('Hoofdtrainer')
    expect(marks).to_contain_text('Voorzitter')
    layout(p,None,'ondertekening','.coachSigned49')
    tap(p,'close')
    tap(p,'tab:Menu')
    tap(p,'go15:Trainer:')
    root=p.locator('.staff32[data-coach32="me"]')
    expect(root.locator('.coachNumbers49 b')).to_have_count(6)
    expect(root.locator('.nav32 button')).to_have_count(9)
    for width,height in SIZES:
        p.set_viewport_size(dict(width=width,height=height))
        p.evaluate('document.fonts.ready')
        issues=root.evaluate("""root=>{
          const nodes=[...root.querySelectorAll('.hero32>b small,.coachNumbers49 small,.nav32 button')];
          return nodes.filter(el=>{
           const range=document.createRange();range.selectNodeContents(el);
           return el.scrollWidth>el.clientWidth+1||range.getClientRects().length>1;
          }).map(el=>el.textContent);
        }""")
        assert not issues,(width,issues)
    layout(p,None,'trainersprofiel','.hero32,.nav32,.coachNumbers49')
    p.set_viewport_size(dict(width=320,height=660))
    root.locator('[data-bio32="Kwaliteit"]').tap()
    expect(root).to_contain_text('Persoonlijkheid')
    assert root.locator('.grade32 i').count()>=10
    root.locator('[data-bio32="Cijfers"]').tap()
    expect(root).to_contain_text('Oefenduels')
    tap(p,'tab:Menu')
    tap(p,'go15:Bestuur:')
    p.locator('.goalBasis49 summary').tap()
    expect(p.locator('.goalBasis49')).to_contain_text('clubprestige')
    layout(p,None,'doelkeuze','.goalBasis49')
    tap(p,'go15:Bestuur:Overleg')
    expect(p.locator('[data-act="career21:ask:wages"]').first).to_be_visible()
    print('Clubintro, ondertekening, trainersprofiel en bestuursdoelen gecontroleerd',flush=True)

def vacancies(p):
    p.emulate_media(reduced_motion='reduce')
    p.set_default_timeout(30000)
    tap(p,'setup:career')
    seed_next_draw(p,15)
    tap(p,'newavailable')
    tap(p,'go15:Trainer:Vacatures')
    vacancy=p.locator('.coachVacancy49').filter(has=p.locator('[data-act="ct34:apply:c200"]'))
    expect(vacancy.locator('summary img')).to_be_visible()
    club=vacancy.locator('summary b').inner_text()
    country=vacancy.locator('summary small').inner_text().split(' · ')[0]
    assert club and country
    vacancy.locator('summary').tap()
    layout(p,None,'vacature','.coachVacancy49[open]')
    tap(p,'ct34:apply:c200')
    expect(p.locator('#sheet h2')).to_have_text(club)
    expect(p.locator('.coachOpening49')).to_contain_text(country)
    expect(p.locator('.coachOpening49 img')).to_be_visible()
    layout(p,None,'sollicitatie','.coachDraft')
    tap(p,'ct34:send:c200')
    expect(p.locator('.coachDialogue')).to_contain_text('In behandeling')
    print('Vacature en sollicitatie',club,country,flush=True)

if __name__=='__main__':
    args=ArgumentParser()
    args.add_argument('--archive',type=Path,default=ZIP)
    opt=args.parse_args()
    with sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=which('chromium') or which('google-chrome'))
        try:
            for case in (profile,vacancies):
                with install(browser,opt.archive,touch=True) as p:case(p)
        finally:browser.close()
