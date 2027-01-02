"""Controleer alle in de startstand uitgeschakelde knoppen bij 320 en 390 px."""
from argparse import ArgumentParser
from pathlib import Path
from shutil import which
from tempfile import TemporaryDirectory
from playwright.sync_api import sync_playwright,expect
from coach_upgrade import ZIP, install
from facilities import tap
from owner_office import fixtures, import_fixture
from tactiek346 import FRAME, Touch, center


def visit(p,hub,tab):
    tap(p,'tab:Menu')
    p.locator('.hub15 [data-act="go15:'+hub+':"]').tap()
    p.locator('.rail15 [data-act="go15:'+hub+':'+tab+'"]').tap()
    expect(p.locator('#app')).to_have_attribute('data-hub',hub)


def lists(p):
    for hub,tab in [('Scout','Zoeken'),('Wereld','Clubranglijst'),('Wereld','Reputatie'),('Wereld','Spelers')]:
        visit(p,hub,tab)
        previous=p.get_by_role('button',name='Vorige',exact=True)
        expect(previous).to_be_disabled()
        next_button=p.get_by_role('button',name='Volgende',exact=True)
        next_button.tap()
        expect(previous).to_be_enabled()
        expect(p.locator('.pages15')).to_contain_text('Pagina 2 van')
        previous.tap()
        expect(previous).to_be_disabled()
        expect(p.locator('.pages15')).to_contain_text('Pagina 1 van')
        print(hub,tab,'1 → 2 → 1',flush=True)


def calendar(p):
    visit(p,'Kalender','Maand')
    previous=p.get_by_role('button',name='Vorige maand')
    expect(previous).to_be_disabled()
    for day in range(-4,0):
        before=p.locator(f'[data-act="day:{day}"]')
        expect(before).to_be_disabled()
        expect(before).to_have_text(str(day+5))
    expect(p.locator('[aria-controls="agenda346"][data-act="day:0"]')).to_be_enabled()
    p.get_by_role('button',name='Volgende maand').tap()
    expect(previous).to_be_enabled()
    expect(p.locator('.month-top')).to_contain_text('augustus 2026',ignore_case=True)
    previous.tap()
    expect(previous).to_be_disabled()
    expect(p.locator('.month-top')).to_contain_text('juli 2026',ignore_case=True)
    expect(p.locator('.bar15')).to_contain_text('6 jul · 09:00')
    print('Juli → augustus → juli, vóór 5 juli niet speelbaar',flush=True)


def lineup(p):
    visit(p,'Tactiek','Opstelling')
    cancel=p.locator('#cancel22')
    undo=p.get_by_role('button',name='Laatste wijziging ongedaan maken')
    save=p.locator('#apply22')
    rows=p.locator('.person345 span')
    def team():
        return rows.evaluate_all('xs=>xs.map(e=>e.title)')
    def change():
        p.locator('.work345').evaluate("e=>e.scrollIntoView({block:'center',behavior:'instant'})")
        p.locator('.roll345').evaluate('e=>e.scrollTop=0')
        p.evaluate(FRAME)
        start=p.locator('[data-assignment="5"] .person345 span')
        field=p.locator('#formation [data-slot="1"]')
        Touch(p).drag(center(start),center(field))
        expect(p.locator('#hint22')).to_contain_text('op plek')
        for b in (cancel,undo,save):
            expect(b).to_be_enabled()
        assert team()[1]==first[5] and team()[5]==first[1]
    first=team()
    for revert in (undo,cancel):
        for b in (cancel,undo,save):
            expect(b).to_be_disabled()
        change()
        revert.tap()
        assert team()==first
    change()
    changed=team()
    save.tap()
    expect(save).to_be_disabled(timeout=20000)
    assert team()[:5]==changed[:5], (first,changed,team())
    expect(p.locator('body')).not_to_have_attribute('aria-busy','true',timeout=20000)
    assert p.reload().from_service_worker
    p.locator('.hero31 [data-act^="load:"]').first.tap()
    visit(p,'Tactiek','Opstelling')
    expect(save).to_be_disabled()
    assert team()==changed, (first, changed, team())
    print('Opstelling · ongedaan maken, herstellen en toepassen na wijziging. Opgeslagen vijf herladen.',flush=True)


if __name__=='__main__':
    parser=ArgumentParser()
    parser.add_argument('--archive',type=Path,default=ZIP)
    archive=parser.parse_args().archive
    with TemporaryDirectory() as tmp,sync_playwright() as pw:
        fixtures(archive,Path(tmp))
        browser=pw.chromium.launch(executable_path=which('chromium'))
        try:
            for width in (320,390):
                with install(browser,archive,touch=True) as page:
                    page.emulate_media(reduced_motion='reduce')
                    import_fixture(page,Path(tmp),'office',width)
                    page.set_viewport_size(dict(width=width,height=568 if width==320 else 844))
                    page.set_default_timeout(10000)
                    lists(page)
                    calendar(page)
                    lineup(page)
        finally:
            browser.close()
