"""One introduction per browser, manual return, plain access to the actual market."""
from pathlib import Path
from shutil import which
from playwright.sync_api import sync_playwright,expect
from coach_upgrade import install,click,seed_next_draw,ZIP

def new(p,seed):
    click(p,'setup:career')
    p.locator('#sheet [data-act^="pickleague:"]').filter(has_text='Nederland').tap()
    p.locator('#sheet [data-act^="pickdivision:"]').first.tap()
    click(p,'pickteam:c0')
    seed_next_draw(p,seed)
    click(p,'newcareer')
    click(p,'ct34:sign:c0')
    expect(p.locator('.bar15')).to_contain_text('PSV',timeout=20000)

def trial(p):
    p.emulate_media(reduced_motion='reduce')
    p.set_viewport_size(dict(width=320,height=568))
    new(p,23901)
    guide=p.locator('.careerGuide')
    expect(guide).to_contain_text('Je eerste schot')
    click(p,'guideSkip')
    expect(guide).to_have_count(0)
    click(p,'tab:Transfers')
    expect(p.locator('#markettext')).to_be_visible()
    expect(p.locator('.offer16 .abilities16')).to_have_count(0)
    assert p.locator('.offer16').count()
    click(p,'marketStats')
    expect(p.locator('.offer16 .abilities16').first).to_be_visible()
    p.reload()
    p.locator('.hero31 [data-act^="load:"]').first.click()
    expect(p.locator('.bar15')).to_contain_text('PSV',timeout=20000)
    expect(guide).to_have_count(0)
    click(p,'tab:Transfers')
    expect(p.locator('.offer16 .abilities16').first).to_be_visible()
    p.locator('header.mast [data-act=home]').click()
    new(p,4711)
    expect(guide).to_have_count(0)
    click(p,'tab:Menu')
    click(p,'guideAgain')
    for title in ['Je eerste schot','Je opstelling','Je eerste duel','Je selectie','Je geld']:
        expect(guide).to_contain_text(title)
        click(p,'guideNext')
    expect(guide).to_have_count(0)
    click(p,'tab:Menu')
    click(p,'go15:Selectie:')
    click(p,'go15:Selectie:Planning')
    p.get_by_role('button',name='Wat als…',exact=True).focus()
    p.keyboard.press('Enter')
    expect(p.locator('#plType')).to_be_visible()
    p.get_by_role('button',name='Na de transferperiode',exact=True).click()
    expect(p.locator('#plType')).to_be_hidden()
    print('OK 23901 en 4711, eerste uitleg, overslaan, offline hervatten en vrijwillig herhalen, compacte markt, scenario met toetsenbord')

if __name__=='__main__':
    with sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=which('chromium') or which('google-chrome'))
        with install(browser,ZIP,touch=True) as page:trial(page)
        browser.close()
