"""Offline zesclubcompetitie, van gescrolde teamkeuze tot herladen eindstand.

python3 tests/eigencompetitie346.py [--archive dist/...zip] [--images pad]
"""
from argparse import ArgumentParser
from hashlib import sha256
from itertools import permutations
from pathlib import Path
from shutil import which
from tempfile import TemporaryDirectory

from playwright.sync_api import sync_playwright, expect
from coach_upgrade import DIST, ZIP, export, install
from mobile import act, seed_next_draw
from modusroutes import idle


def snap(p, folder, name):
    assert p.evaluate("document.documentElement.scrollWidth <= innerWidth+1"), name
    if folder:
        folder.mkdir(parents=True, exist_ok=True)
        p.screenshot(path=folder/(name+'.png'), animations='disabled')


def reopen(p):
    assert p.reload().from_service_worker
    p.locator('.hero31 [data-act^="load:"]').tap()
    expect(p.locator('.bar15')).to_contain_text('Eigen competitie')
    idle(p)


def check_table(p, world):
    # Recompute the figures independently. A decider can settle the title
    # without contributing matches, goals or points to the league table.
    clubs = world['custom']
    games = [f for f in world['fixtures'] if f['type']=='custom']
    assert len(set(clubs))==len(clubs)==6 and len(games)==30
    assert {(f['h'], f['a']) for f in games}==set(permutations(clubs, 2))
    assert world['finished'] and all(f.get('sc') for f in world['fixtures'])
    rows = p.locator('.stand22 tbody tr')
    expect(rows).to_have_count(6)
    for club in clubs:
        scored = conceded = points = 0
        for match in games:
            if club not in (match['h'], match['a']):
                continue
            home, away = match['sc']
            a, b = (home, away) if match['h']==club else (away, home)
            scored += a
            conceded += b
            if not (match.get('forfeit14') or {}).get('double'):
                points += 3 if a>b else int(a==b)
        row = rows.filter(has=p.locator(f'[data-act="clubview:{club}"]'))
        expect(row).to_have_count(1)
        values = row.locator('td').all_inner_texts()[2:]
        assert values==['10', f'{scored}–{conceded}', str(points)], (club, values)


def run(p, tmp, images):
    p.set_default_timeout(30000)
    p.emulate_media(reduced_motion='reduce')
    p.set_viewport_size(dict(width=320, height=568))
    act(p, 'setup:custom')
    # Replace the random initial selection via the ordinary UI.
    for _ in range(4):
        act(p, 'removeclub:0')
    for _ in range(6):
        act(p, 'addclub')
    expect(p.locator('[data-act^="removeclub:"]')).to_have_count(6)
    start = p.locator('[data-act=newcustom]')
    start.scroll_into_view_if_needed()
    scroll = p.locator('#sheet').evaluate('d=>d.scrollTop')
    assert scroll>0, 'De eerdere dialoog moet daadwerkelijk gescrold zijn'
    snap(p, images, 'keuze')
    seed_next_draw(p, 2493011)
    start.tap()
    expect(p.locator('.bar15')).to_contain_text('Eigen competitie')
    print('Zes clubs gestart, eerdere scrollpositie', scroll, flush=True)

    # Seven rounds are played before the career transfer deadline of
    # 31 July. Here each tap must go directly to the next human fixture.
    for n in range(1, 15):
        if p.locator('[data-act=advance]:visible').count():
            act(p, 'advance')
            idle(p)
        if p.locator('.upcoming21 h2').filter(has_text='Seizoen afgerond').count():
            break
        assert p.locator('[data-act=csim]:visible').count(), (
            n, p.locator('.bar15').inner_text(), p.locator('.upcoming21').inner_text(),
            p.locator('#toast').text_content())
        act(p, 'csim')
        expect(p.locator('#sheet[open] h2').first).to_have_text('Wedstrijduitslag', timeout=90000)
        idle(p)
        score = p.locator('#sheet .fixture-pair')
        expect(score).to_be_visible()
        if n==1:
            snap(p, images, 'uitslag')
        top, y, header, bottom, limit = score.evaluate("""e=>{
            const d=e.closest('dialog'), box=e.getBoundingClientRect();
            return [d.scrollTop, box.top, d.querySelector('header').getBoundingClientRect().bottom,
                    box.bottom, d.getBoundingClientRect().bottom]
        }""")
        assert top==0 and y>=header-1 and bottom<=limit+1, (n, top, y, header, bottom, limit)
        act(p, 'close')
        idle(p)
        print('Duel', n, 'uitslag zichtbaar', flush=True)
        if n==5:
            reopen(p)
            act(p, 'tab:Kalender')
            snap(p, images, 'kalender')
            act(p, 'tab:Competities')
            expect(p.locator('.stand22 tbody tr')).to_have_count(6)
            snap(p, images, 'tussenstand')
            act(p, 'tab:Overzicht')
    expect(p.locator('.upcoming21 h2')).to_have_text('Seizoen afgerond')
    world = export(p, tmp/'einde.gz')
    if p.locator('#sheet[open]').count():
        act(p, 'close')
    act(p, 'tab:Competities')
    check_table(p, world)
    if images:
        expect(p.locator('#toast')).to_be_hidden(timeout=10000)
    snap(p, images, 'eindstand')
    reopen(p)
    again = export(p, tmp/'hervat.gz')
    assert again['finished'] and again['fixtures']==world['fixtures']
    print('30 competitieduels, doelpunten en punten van alle 6 clubs en herladen eindstand kloppen.')


if __name__=='__main__':
    args = ArgumentParser()
    args.add_argument('--archive', type=Path, default=ZIP)
    args.add_argument('--images', type=Path)
    opt = args.parse_args()
    print('ZIP', sha256(opt.archive.read_bytes()).hexdigest(), flush=True)
    with TemporaryDirectory(dir=DIST) as temp, sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=which('chromium'))
        try:
            with install(browser, opt.archive, touch=True) as page:
                run(page, Path(temp), opt.images)
        finally:
            browser.close()
