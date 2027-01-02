"""Eerste jeugdlichting via de gewone knoppen van een nieuwe offline loopbaan."""
from argparse import ArgumentParser
from pathlib import Path
from shutil import which
from tempfile import TemporaryDirectory
from playwright.sync_api import sync_playwright, expect
from coach_upgrade import install, export, DIST, ZIP
from mobile import seed_next_draw, expect_fit
from rodastart49 import act, button


def start(p, seed):
    act(p, 'firstSteps')
    p.locator('#learn [data-learn="skip"]:visible').first.tap()
    act(p, 'setup:career')
    p.locator('#sheet [data-act^="pickleague:"]').filter(has_text='Nederland').tap()
    p.locator('#sheet [data-act^="pickdivision:"]').nth(2).tap()
    act(p, 'pickteam:c23')
    seed_next_draw(p, seed)
    act(p, 'newcareer')
    act(p, 'ct34:sign:c23')
    expect(p.locator('.bar15')).to_contain_text('Roda JC Kerkrade')
    if button(p, 'guideSkip').is_visible():
        act(p, 'guideSkip')


def youth(p, seed, day, n, shots):
    act(p, 'tab:Menu')
    act(p, 'go15:Scout:')
    act(p, 'go15:Scout:Jeugd')
    expect(p.locator('#toast')).to_be_hidden()
    own = p.locator('.hub29').first
    title = own.locator('h2').first
    players = own.locator('[data-act^="academy14:inspect:"]')
    text = 'Morgen, 6 juli' if day == 0 else (
        '1 speler in de eerste lichting.' if n else 'Geen nieuwe spelers in de eerste lichting.')
    for width, height in ((320, 568), (568, 320), (390, 844), (412, 915), (430, 932)):
        p.set_viewport_size(dict(width=width, height=height))
        p.evaluate('document.fonts.ready')
        if shots:
            p.screenshot(path=shots/f'jeugd-{seed}-{day}-{width}.png')
        expect(title).to_have_text('Eigen jeugd · '+str(n))
        expect(own).to_contain_text(text)
        expect(players).to_have_count(n)
        expect(title).to_be_in_viewport()
        if height > 320:
            first = players.first if n else own.locator('p').first
            assert first.evaluate("""e=>{
              const r=e.getBoundingClientRect();
              return [r.top+3,r.bottom-3].every(y=>e.contains(document.elementFromPoint(r.left+r.width/2,y)));
            }"""), (width, day, first.inner_text(),first.bounding_box(),p.locator('.nav15').bounding_box())
        fit = expect_fit(p, f'Jeugd {seed} dag {day}')
        assert not fit['grammar'] and not fit['clipped'], fit
    if day:
        expect(own).not_to_contain_text('Morgen')
        if n:
            expect(players.first).to_contain_text('Mees de Bruijn')
            help_text = own.locator('summary').filter(has_text='profcontract aanbieden')
            help_text.tap()
            expect(own).to_contain_text('Je krijgt niet altijd een waarschuwing.')
            help_text.tap()
            players.first.tap()
            expect(p.locator('#sheet[open]')).to_contain_text('Mees de Bruijn')
            expect(p.locator('#sheet[open]')).to_contain_text('Eerste profcontract')
            act(p, 'close')
        else:
            expect(own).to_contain_text('seizoenswissel')
    else:
        expect(own).not_to_contain_text('Geen nieuwe spelers')
    act(p, 'tab:Overzicht')


def trial(p, folder, seed, n, shots):
    p.emulate_media(reduced_motion='reduce')
    p.set_default_timeout(45000)
    start(p, seed)
    youth(p, seed, 0, 0, shots)
    act(p, 'nextday')
    youth(p, seed, 1, n, shots)
    assert p.reload().from_service_worker
    p.locator('.hero31 [data-act^="load:"]').first.tap()
    youth(p, seed, 1, n, None)
    act(p, 'nextday')
    w = export(p, folder/'opening.gz')
    t = w['teams']['c23']
    assert (w['club'], w['day'], w['year']) == ('c23', 2, 1) and not w.get('academy14')
    assert t['intake14']['new29'] == len(t['intake14']['players']) == n
    letters = [m for m in w['news'] if m.get('intake49') == 'trainer']
    assert len(letters) == int(n > 0) and all(m['office32'] == 'c23' for m in letters)
    print('Roda JC', seed, '· 5 juli, 6 juli, offline hervat, 7 juli · instroom', n, flush=True)


if __name__ == '__main__':
    args = ArgumentParser(description=__doc__)
    args.add_argument('--archive', type=Path, default=ZIP)
    args.add_argument('--shots', type=Path)
    opt = args.parse_args()
    if opt.shots:
        opt.shots.mkdir(parents=True, exist_ok=True)
    with TemporaryDirectory(dir=DIST) as temp, sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=which('chromium'))
        try:
            for seed, n in ((23901, 1), (717, 0)):
                with install(browser, opt.archive, touch=True) as page:
                    trial(page, Path(temp), seed, n, opt.shots)
        finally:
            browser.close()
