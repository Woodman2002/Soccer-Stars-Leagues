"""Gebruik een kopie van de echte stand bij de proef van huurjaar49.mjs --advies."""
from pathlib import Path
from shutil import which
from sys import argv
from playwright.sync_api import sync_playwright,expect
from coach_upgrade import install,ZIP
from facilities import load,tap

def trial(p,source):
    load(p,source,'Sporting CP')
    p.set_default_timeout(25000)
    p.set_viewport_size(dict(width=320,height=568))
    tap(p,'tab:Menu')
    tap(p,'go15:Transfers:')
    p.locator('#markettext').fill('Luca Wagner')
    tap(p,'findmarket')
    tap(p,'bid:c70:p1hf6oi6-2')
    p.select_option('#buyoption','no')
    p.select_option('#loanshare','1')
    p.select_option('#right27','3')
    p.locator('#fee28').fill('742000')
    plan=p.locator('#rentPlan42')
    p.locator('#goal27').fill('28')
    print(plan.inner_text()[:490],flush=True)
    expect(plan).to_contain_text('31% speeltijd bij roulatie')
    risk=plan.locator('.loanRoute49')
    expect(risk).to_contain_text('op de bank')
    expect(risk).to_contain_text('378')
    risk.scroll_into_view_if_needed()
    for w,h in [(390,844),(320,568),(844,390)]:
        p.set_viewport_size(dict(width=w,height=h))
        assert not p.locator('#sheet,#rentPlan42,.loanRoute49').evaluate_all("els=>els.some(e=>e.scrollWidth>e.clientWidth+1)")
        if w==390:
            risk.evaluate("e=>e.scrollIntoView({block:'center'})")
            p.screenshot(path='dist/huur-advies.png')
    p.locator('#goal27').fill('0')
    expect(risk).not_to_contain_text('378')
    p.locator('#goal27').fill('28')
    expect(risk).to_contain_text('378')
    button=p.locator('#sheet [data-act^="borrow:"]')
    expect(button).to_be_enabled()
    button.tap()
    expect(p.locator('#sheet')).not_to_be_visible()
    print('Huur getekend op dezelfde voorwaarden.')

with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path=which('chromium'),args=['--no-sandbox'])
    with install(b,ZIP,touch=True) as page:
        trial(page,Path(argv[1]))
    b.close()
