"""Controleer alle zichtbare zoekroutes bij een trainer met een tweede kantoor."""
from pathlib import Path
from shutil import which
from tempfile import TemporaryDirectory
from playwright.sync_api import sync_playwright,expect
from coach_upgrade import install,ZIP
from facilities import tap
from owner_office import fixtures,import_fixture


def menu(p,folder):
    import_fixture(p,folder,'office',384)
    p.emulate_media(reduced_motion='reduce')
    tap(p,'tab:Menu')
    main=p.locator('#app')
    field=p.locator('#route49')
    results=p.locator('#routes49')
    field.fill('nergens-346')
    expect(results).to_contain_text('Geen onderdeel gevonden')
    expect(results.locator('button')).to_have_count(0)
    field.press('Escape')
    expect(field).to_have_value('')
    expect(results).not_to_be_visible()
    for alias,key in [('FINANCIEN prognose','go15:Geld:Prognose'),('landenlijst europa','go15:Europa:Coëfficiënten'),
                      ('knock-out','go15:Europa:Poule & KO'),('plaatsen competities','go15:Competities:Coëfficiënten'),
                      ('volglijst transfers','go15:Transfers:Shortlist'),('backup','manage49'),
                      ('bewaarde','openPins49'),('trainingsschema','training49')]:
        field.fill(alias)
        field.press('ArrowDown')
        expect(results.locator('button:focus')).to_have_attribute('data-act',key)
    field.fill('  FiNaNciËn  PROGNOSE ')
    field.press('Enter')
    p.keyboard.press('Enter')
    expect(p.locator('.rail15 .on')).to_have_text('Prognose')
    tap(p,'back15')
    expect(field).to_have_value('  FiNaNciËn  PROGNOSE ')
    tiles=p.locator('.tile15[data-act^="go15:"]')
    hubs=tiles.evaluate_all("a=>a.map(e=>e.dataset.act.split(':')[1])")
    assert len(set(hubs))==16
    visited=set()
    for hub in hubs:
        field.fill(hub)
        keys=results.locator('[data-act^="go15:'+hub+':"]').evaluate_all("a=>a.map(e=>e.dataset.act)")
        assert len(keys)>0,hub
        for key in keys:
            link=results.locator('[data-act="'+key+'"]')
            link.tap()
            target=key.replace('go15:Scout:Shortlist','go15:Transfers:Shortlist')
            expect(main).to_have_attribute('data-hub',target.split(':')[1])
            if hub!='Inbox' and key!='go15:Eigendom:Mijn club':
                expect(p.locator('.rail15 .on')).to_have_attribute('data-act',target)
            assert p.evaluate('document.documentElement.scrollWidth<=innerWidth+1'),key
            tap(p,'back15')
            expect(field).to_have_value(hub)
            expect(link).to_be_visible()
            visited.add(key)
        print(hub,len(keys),'geopend en terug met de oorspronkelijke zoekterm',flush=True)
    assert len(visited)==114,visited
    print(len(visited),'routes in de Pages-export',flush=True)


if __name__=='__main__':
    with TemporaryDirectory() as tmp,sync_playwright() as pw:
        fixtures(ZIP,Path(tmp))
        b=pw.chromium.launch(executable_path=which('chromium'))
        with install(b,ZIP,touch=True) as page:menu(page,Path(tmp))
        b.close()
