"""Gebruik de kalender zonder tijd te verzetten en beheer echte oefenvoorstellen."""
from argparse import ArgumentParser
from pathlib import Path
from shutil import which
from tempfile import TemporaryDirectory
from playwright.sync_api import sync_playwright, expect
from coach_upgrade import DIST, ZIP, install, export
from facilities import tap
from oefenplanner import fixtures
from kalender import fixtures as calendar_fixtures
from mobile import match_record
from beslisagenda import view
from lezen import LARGE


def check_layout(p, month):
    for width in (320, 360, 378, 412, 700, 740, 768, 820, 1180):
        p.set_viewport_size(dict(width=width, height=800))
        p.evaluate('document.fonts.ready')
        for scale in (1, 2):
            if scale == 2:
                p.evaluate(LARGE)
            data = p.evaluate("""() => {
              const card = document.querySelector('.cal28');
              const area = q=>card.querySelector(q)?.getBoundingClientRect();
              const grid = area('.dates346'), panel = area('.clock28');
              const controls = [...card.querySelectorAll('button,summary')].filter(e=>e.offsetWidth);
              const nodes = [document.documentElement, card, ...card.querySelectorAll('button,.card346,b,span,strong,small,h3')];
              return {cut:nodes.filter(e=>e.clientWidth && e.scrollWidth>e.clientWidth+1).map(e=>[e.className,e.textContent.slice(0,40)]).slice(0,3),
                small:controls.filter(e=>Math.min(e.offsetWidth,e.offsetHeight)<44).map(e=>[e.className,e.textContent]).slice(0,3),
                split:grid && panel && panel.left>=grid.right,
                stacked:grid && panel && panel.top>=area('#agenda346').bottom};
            }""")
            assert not (data['cut'] or data['small']), (width, scale, data)
            if month:
                if width >= 820:
                    assert data['split'], (width, data)
                if width <= 412:
                    assert data['stacked'], (width, data)
            if scale == 2:
                p.evaluate('normal()')
    p.set_viewport_size(dict(width=390, height=844))


def day(p, number):
    button = p.locator('.month-grid [data-act="day:'+str(number)+'"]')
    button.tap()
    expect(button).to_have_attribute('aria-pressed', 'true')
    expect(p.locator('#agenda346')).to_be_focused()


def opening(p, folder):
    start = view(p, folder, 'opening')
    tap(p, 'tab:Kalender')
    tap(p, 'go15:Kalender:Maand')
    check_layout(p, True)
    expect(p.locator('.month-grid small')).to_have_text(['ma','di','wo','do','vr','za','zo'])
    expect(p.locator('.proposal346')).to_contain_text('Reageer t/m 12 jul')
    expect(p.locator('.invite346')).to_contain_text('17 jul')
    photo = p.locator('.prepCal346 .photo346')
    expect(photo).to_contain_text('Start van de voorbereiding')
    assert photo.evaluate(r"""async e=>{
        const url=getComputedStyle(e).backgroundImage.match(/url\("(.*?voorbereiding\.webp)"\)/);
        if(!url)return false;
        const image=new Image();
        image.src=url[1];
        await image.decode();
        return image.naturalWidth>0&&image.naturalHeight>0;
    }""")
    welcome = p.locator('.news346 .daily16').filter(has_text='Welkom bij PSV')
    index = int(welcome.get_attribute('data-act').split(':')[1])
    welcome.tap()
    expect(p.locator('#sheet[open]')).to_contain_text(start['news'][index]['msg'])
    tap(p, 'close')
    expect(welcome).to_be_visible()
    expect(p.locator('.answers346 button')).to_have_count(3)
    expect(p.locator('[data-act="nextday"]')).to_have_count(1)
    expect(p.locator('[data-act="advance"]')).to_have_count(1)
    expect(p.locator('.time49 [data-act="nextday"]')).to_have_text('Verder')
    expect(p.locator('.time49 [data-act="advance"]')).to_have_text('Doorspoelen')
    arrows = p.locator('.month-top button')
    arrows.last.press('Enter')
    expect(arrows.last).to_be_focused()
    expect(p.locator('.month-top')).to_contain_text('augustus')
    arrows.first.press('Enter')
    expect(p.locator('.month-top')).to_contain_text('juli')
    day(p, 7)
    expect(p.locator('.month-grid [aria-current=date]')).to_have_attribute('data-act', 'day:0')
    expect(p.locator('[data-act="arrive:7"]')).to_have_count(1)
    expect(p.locator('#agenda346 .jump346 [data-act="arrive:7"]')).to_have_text('Doorspoelen tot 12 jul')
    expect(p.locator('.time49 [data-act="nextday"]')).to_have_text('Verder')
    expect(p.locator('[data-act="advance"]')).to_have_count(0)
    tap(p, 'calendarOffer346:c1')
    expect(p.locator('#offer346-c1')).to_be_focused()
    tap(p, 'sparCounter:c1')
    expect(p.locator('#sheet .sparCompare')).to_be_visible()
    tap(p, 'close')
    tap(p, 'invite:no')
    expect(p.locator('.proposal346,.proposalLink346')).to_have_count(0)
    day(p, 12)
    expect(p.locator('#agenda346 .game28')).to_have_count(0)
    tap(p, 'go15:Tactiek:Voorbereiding')
    expect(p.locator('.prep49')).to_be_visible()
    tap(p, 'back15')
    expect(p.locator('.month-grid [aria-pressed=true]')).to_have_attribute('data-act', 'day:12')
    tap(p, 'go15:Kalender:Verjaardagen')
    check_layout(p, False)
    first = p.locator('.birth346').first
    name = first.locator('.birthPlayer346 b').inner_text()
    first.locator('.birthPlayer346').tap()
    expect(p.locator('#sheet[open]')).to_contain_text(name)
    tap(p, 'close')
    first.locator('.birthDate346').tap()
    expect(p.locator('#agenda346')).to_contain_text(name)
    tap(p, 'tab:Overzicht')
    after = export(p, folder/'opening.gz')
    assert after['day'] == start['day'] == 0
    assert not after.get('invitation')
    assert not any(f['type']=='friendly' for f in after['fixtures'])
    print('Maand, agenda, datumpijlen, uitnodiging, tegenvoorstel, afwijzing, spelersprofiel en terug zonder tijdsverloop', flush=True)


def reply(p, folder):
    start = view(p, folder, 'reply')
    tap(p, 'tab:Kalender')
    tap(p, 'go15:Kalender:Maand')
    expect(p.locator('.proposal346')).to_contain_text('Tegenvoorstel')
    day(p, 9)
    expect(p.locator('#agenda346 .game28')).to_have_count(0)
    tap(p, 'sparOffer:c1')
    tap(p, 'sparYes:c1')
    expect(p.locator('.proposal346')).to_have_count(0)
    match = p.locator('#agenda346 .game28')
    expect(match).to_contain_text('Feyenoord')
    match.tap()
    expect(p.locator('#sheet .op37')).to_contain_text('Feyenoord')
    tap(p, 'close')
    day(p, 8)
    expect(match).to_have_count(0)
    day(p, 5)
    expect(match).to_have_count(1)
    tap(p, 'tab:Overzicht')
    after = export(p, folder/'reply.gz')
    assert after['day'] == start['day'] == 1
    assert sorted(f['day'] for f in after['fixtures'] if f['type']=='friendly') == [5,9]
    print('Voorstel en geboekte oefenduels gescheiden, alleen nieuwe datum toegevoegd, wedstrijdanalyse geopend', flush=True)


def on_matchday(p, folder):
    start = view(p, folder, 'busy')
    tap(p, 'tab:Kalender')
    tap(p, 'go15:Kalender:Maand')
    game = p.locator('#agenda346 .game28')
    expect(game).to_have_count(1)
    target = game.get_attribute('data-act').split(':', 1)[1]
    fixture = next(f for f in start['fixtures'] if str(f['id']) == target)
    assert fixture['day'] == start['day']
    game.tap()
    expect(p.locator('#sheet .op37')).to_be_visible()
    tap(p, 'prep')
    tap(p, 'tactics:prep')
    expect(p.locator('#formation [data-slot]')).to_have_count(5)
    p.locator('#once17').tap()
    expect(p.locator('#sheet .fixture17')).to_be_visible()
    tap(p, 'cplay')
    expect(p.locator('#board')).to_be_visible()
    tap(p, 'pause')
    tap(p, 'exitlive')
    expect(p.locator('.bar15')).to_be_visible()
    after = export(p, folder/'aftrap.gz')
    assert after['day'] == start['day']
    saved = match_record(p, key='match/'+after['id'])
    assert [t['id'] for t in saved['teams']] == [fixture['h'], fixture['a']]
    used = next(f for f in after['fixtures'] if str(f['id']) == target)['start17']
    side = int(fixture['a'] == after['club'])
    assert [saved['teams'][side]['roster'][i]['id'] for i in saved['on'][side]] == used['ids']
    assert saved['active21'][side]['points'] == used['points']
    assert saved['subs'] == [0, 0] and saved['score'] == [0, 0]
    print('Maand → analyse → voorbereiding → tactiek → aftrap, met exact de gekozen vijf en tien coördinaten.')


if __name__ == '__main__':
    args = ArgumentParser()
    args.add_argument('--archive', type=Path, default=ZIP)
    opt = args.parse_args()
    with TemporaryDirectory(dir=DIST) as temp, sync_playwright() as pw:
        folder = Path(temp)
        fixtures(opt.archive, folder)
        calendar_fixtures(opt.archive, folder)
        browser = pw.chromium.launch(executable_path=which('chromium'))
        try:
            for test in (opening, reply, on_matchday):
                with install(browser, opt.archive, touch=True) as p:
                    errors = []
                    p.on('pageerror', lambda e: errors.append(str(e)))
                    test(p, folder)
                    assert not errors, errors
        finally:
            browser.close()
