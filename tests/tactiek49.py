"""Privénotitie, versievaste code, verwijderen en herladen in de uitgepakte app."""
from pathlib import Path
from sys import argv
from shutil import which
from playwright.sync_api import sync_playwright,expect
from coach_upgrade import install,ZIP
from mobile import act
from lab_en_beker import snap

def edit(p,width):
    p.set_viewport_size(dict(width=width,height=700))
    p.set_default_timeout(12000)
    act(p,'tacticsLab')
    p.locator('#labNew').tap()
    p.locator('#labTitle').fill('Druk langs de lijn')
    p.locator('#labNote').fill('Privé tactiek in Breda')
    p.locator('#labTarget').fill('SV Nog onbekend')
    expect(p.locator('#labPast')).to_contain_text('Geen eerdere opening')
    p.select_option('#labIdea','band')
    p.locator('#labShare').tap()
    code=p.locator('#labCode').input_value()
    assert code.startswith('SSL2.band.') and 'Breda' not in code
    snap(p,Path('dist'),'code'+str(width))
    p.locator('#labSave').tap()
    expect(p.locator('.labList')).to_contain_text('SV Nog onbekend')
    assert p.reload().from_service_worker
    act(p,'tacticsLab')
    p.locator('#labRead').tap()
    p.locator('#labCode').fill(code.replace('band','druk'))
    p.locator('#labOpen').tap()
    expect(p.locator('.labRoom [role=alert]').first).to_contain_text('Ongeldige')
    p.locator('#labCode').fill(code)
    p.locator('#labOpen').tap()
    expect(p.locator('#labIdea')).to_have_value('band')
    for el in ['#labNote','#labTitle','#labTarget']:expect(p.locator(el)).to_have_value('')
    p.locator('#labTitle').fill('Druk langs de lijn')
    p.locator('#labSave').tap()
    expect(p.locator('.labRoom [role=alert]')).to_contain_text('bestaat al')
    p.locator('#labTitle').fill('Test van een ander')
    p.locator('#labSave').tap()
    expect(p.locator('.labList button')).to_have_count(2)
    p.locator('.labList button').first.tap()
    expect(p.locator('#labNote')).to_have_value('Privé tactiek in Breda')
    p.locator('#labTitle').fill('Eigen plan')
    p.locator('#labSave').tap()
    expect(p.locator('.labList button')).to_have_count(2)
    expect(p.locator('.labList')).not_to_contain_text('Druk langs de lijn')
    p.locator('.labList button',has_text='Eigen plan').tap()
    p.locator('summary',has_text='Opstelling verwijderen').tap()
    p.locator('#labDelete').tap()
    expect(p.locator('.labList button')).to_have_count(1)
    expect(p.locator('.labList')).to_contain_text('Test van een ander')
    assert p.evaluate("!Object.values(localStorage).some(x=>x.includes('Privé tactiek'))")
    print(width,'hernoemen, verwijderen, delen en privégegevens goed',flush=True)

if __name__=='__main__':
    with sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=which('chromium') or which('google-chrome'))
        for width in [320,390,800,1280]:
            with install(browser,Path(argv[1]) if len(argv)>1 else ZIP,touch=True) as page:edit(page,width)
        browser.close()
