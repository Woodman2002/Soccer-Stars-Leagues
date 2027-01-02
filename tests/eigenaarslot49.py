"""Offline telefoontoets op de twee spelstanden van tools/eigenaarslot49.mjs."""
from argparse import ArgumentParser
from hashlib import sha256
from json import loads
from pathlib import Path
from shutil import which
from tempfile import TemporaryDirectory
from zipfile import ZipFile
from playwright.sync_api import sync_playwright,expect
from coach_upgrade import install,DIST,ZIP,export
from facilities import tap
from lezen import LARGE
from slotkaart49 import money


def fit(page, selectors):
    for width,height in [(320,568),(844,390)]:
        page.set_viewport_size(dict(width=width,height=height))
        for double in (False,True):
            if double:
                page.evaluate(LARGE)
            bad=page.evaluate("""q=>[...document.querySelectorAll(q)]
                .filter(e=>e.clientWidth&&e.scrollWidth>e.clientWidth+1)
                .map(e=>[e.className,e.innerText.slice(0,55),e.scrollWidth,e.clientWidth])""",
                'html,'+selectors)
            assert not bad,(width,double,bad)
            if double:
                page.evaluate('normal()')
    page.set_viewport_size(dict(width=320,height=568))


def card(p,case,desk):
    tab='Eigendom' if desk else 'Overzicht'
    expect(p.locator('#app')).to_have_attribute('data-hub',tab)
    expect(p.locator('.bar15')).to_contain_text(case['name'])
    finish=p.locator('.finish49')
    expect(finish).to_have_count(1)
    expect(finish.locator('h2')).to_have_text(case['name'])
    expect(finish.locator('.rank49')).to_contain_text('Plaats '+str(case['rank']))
    if not case['trainer']:
        expect(finish.locator('.end-title')).to_have_text('Landskampioen')
    stats=p.locator('.endReview49 .endStats49')
    trainer=case['trainer'] and not desk
    expect(stats.locator(':scope > div > span')).to_have_text(
        (['Vertrouwen bestuur'] if trainer else [])+['Clubkas nu','Sinds de seizoensstart'])
    expect(stats.locator('.cashSum49')).to_have_text([money(case['cash']),money(case['delta'],True)])
    expect(p.locator('.endReview49')).to_contain_text('De jaarafrekening volgt als je doorgaat.')
    expect(p.locator('[data-act="quit20"]')).to_have_count(int(trainer))
    start=p.locator('[data-act="season"]')
    if desk and case['trainer']:
        expect(start).to_have_count(0)
        expect(p.locator('.endNext49 [data-act="go15:Overzicht:"]')).to_have_text('Naar de seizoensafsluiting')
    else:
        expect(start).to_have_text('Start voorbereiding')
    expect(p.locator('.oaMove42')).to_have_count(0)
    print(case['kind'],tab,finish.inner_text().replace('\n',' '),stats.inner_text().replace('\n',' '),flush=True)


def company(p,case,desk):
    card(p,case,desk)
    details=p.locator('.oa42 details.pause49')
    summary=details.locator('summary')
    expect(summary).to_have_text('Clubgegevens en prognose')
    expect(details.locator('.oaBanner42')).to_be_hidden()
    summary.tap()
    identity=details.locator('h2 .oaIdentity346')
    expect(identity).to_have_attribute('data-act','clubview:'+case['id'])
    expect(identity.locator('b')).to_have_text(case['name'])
    division=p.locator('.finish49 .rank49').inner_text().split(' · ')[0]
    expect(identity.locator('small')).to_contain_text(division)
    expect(identity.locator('em')).to_have_text('51% eigendom · Balans')
    expect(details.locator('.oaRoom31 b')).to_have_text(money(round(case['forecast']*1000)))
    expect(details.locator('.oaStat42 small')).to_have_text(['Clubkas','Prognose','Inzetbaar'])
    expect(p.locator('.oaGroups42 .oaUnit42 h3')).to_have_text(
        ['Selectie en markt','Geld en organisatie','Club en wedstrijden'])
    tiles=p.locator('.oaGroups42 .oaTile42')
    expect(tiles).to_have_count(26)
    expect(tiles.locator(':scope > span')).to_have_text([
        'Contracten','Jeugd','Transfers','Biedingen','Scouting','Huur','Clubrelaties','Buitenland','Verkoop','Delegatie',
        'Jaarplan','Clubbeleid','Bouwen','Sponsors','Kaartprijzen','Inleggen','Aandelen','Premies','Toezicht',
        'Wedstrijden','Stand','Tactiek' if case['trainer'] else 'Opstelling','Supporters','Directie','Historie','Spelbeheer'])
    fit(p,'.finish49,.endNext49,.endReview49,.cashSum49,.oa42,.oaBanner42,.oaIdentity346,.oaStat42,.oaTile42')
    summary.tap()
    expect(details.locator('.oaBanner42')).to_be_hidden()
    if not case['trainer']:
        p.locator('.endLinks49 [data-act="office42:Geld:Overzicht"]').tap()
        expect(p.locator('.bar15')).to_contain_text(case['name'])
        expect(p.locator('.treasury49 h2')).to_have_text(money(case['cash']))
        expect(p.locator('[data-act="season"]')).to_have_count(0)
        tap(p,'back15')
        card(p,case,desk)


def quit_trainer(p,case):
    tap(p,'go15:Overzicht:')
    card(p,case,False)
    tap(p,'tab:Menu')
    tap(p,'go15:Trainer:')
    tap(p,'go15:Trainer:Contract')
    leave=p.locator('[data-act="career21:exit:'+case['id']+'"]')
    expect(leave).to_have_text('Zelf vertrekken')
    expect(p.locator('[data-act="season"]')).to_have_count(0)
    leave.tap()
    dialog=p.locator('#sheet[open] .quit49')
    expect(dialog).to_contain_text(case['name'])
    expect(dialog).to_contain_text('geen ontslagvergoeding')
    expect(dialog).to_contain_text('Je houdt je aandelen')
    fit(p,'#sheet[open],.quit49,.quit49 button')
    tap(p,'close')
    expect(leave).to_be_visible()
    confirm='quit20:confirm49:'+case['id']
    decision=p.locator('#sheet[open] .closing44')
    for cancel in (True,False):
        leave.tap()
        tap(p,confirm)
        expect(decision).to_contain_text(case['name'])
        expect(decision).to_contain_text('stadion')
        expect(decision).to_contain_text('nog geen toestemming')
        for action in ('permit44','decline44'):
            expect(decision.locator('[data-act="quit20:'+action+':'+case['id']+'"]')).to_be_visible()
        if cancel:
            fit(p,'#sheet[open],.closing44,.closing44 button')
            tap(p,'close')
            expect(leave).to_be_visible()
    print('Vertrek en toestemming afzonderlijk bevestigd',flush=True)
    decision.locator('[data-act="quit20:permit44:'+case['id']+'"]').tap()


def next_year(p,case):
    bar=p.locator('.bar15')
    expect(bar).to_contain_text('S2 ·',timeout=600000)
    expect(bar).to_contain_text(case['name'])
    expect(bar).to_contain_text('Eigenaar')
    expect(bar).not_to_contain_text('Eigenaar en trainer')
    expect(p.locator('.finish49,.endStats49,[data-act="season"]')).to_have_count(0)
    with TemporaryDirectory(dir=DIST) as temp:
        w=export(p,Path(temp)/'nieuw.gz',download_timeout=180000)
    club=case['id']
    assert w['year']==2 and not w.get('finished')
    assert w['owner21']['active']==club and w['owner21']['portfolio'][club]['pct']==51
    assert w['unemployed20']['boss']['id']=='me' and w['teams'][club]['boss20']['id']!='me'
    assert w['club']==(club if case['trainer'] else case['prior'])
    assert not w['private21'].get('contract')
    season,=w['history']
    assert season['year']==1 and season['clubs'][club]['place']==case['rank']
    if case['trainer']:
        assert any(row.get('reason')=='Vrijwillig vertrek' for row in w['jobHistory'])
    print('S2',club,w['teams'][club]['name'],w['owner21']['portfolio'][club]['pct'],
          'trainer',w['teams'][club]['boss20']['id'],'positie',season['clubs'][club]['place'],flush=True)


def run(browser,archive,folder):
    with ZipFile(archive) as source:
        worker=sha256(source.read('world/game-worker.js')).hexdigest()
    cases=loads((folder/'slot.json').read_text())
    assert [case['kind'] for case in cases]==['eigenaar','dubbel']
    for case in cases:
        backup=folder/(case['kind']+'.json.gz')
        assert worker==case['worker'] and sha256(backup.read_bytes()).hexdigest()==case['backup']
        with install(browser,archive,touch=True) as p:
            p.set_default_timeout(120000)
            p.set_viewport_size(dict(width=320,height=568))
            p.emulate_media(reduced_motion='reduce')
            with p.expect_file_chooser() as picker:
                tap(p,'import')
            picker.value.set_files(backup)
            p.locator('.hero31 [data-act^="load:"]').first.tap(timeout=180000)
            expect(p.locator('.bar15')).to_contain_text(case['name'],timeout=120000)
            if case['trainer']:
                card(p,case,False)
            else:
                company(p,case,False)
            tap(p,'tab:Menu')
            tap(p,'go15:Eigendom:')
            company(p,case,True)
            if case['trainer']:
                quit_trainer(p,case)
            else:
                p.locator('[data-act="season"]').tap()
            next_year(p,case)


if __name__=='__main__':
    args=ArgumentParser()
    args.add_argument('--archive',type=Path,default=ZIP)
    args.add_argument('--folder',type=Path,default=DIST/'eigenaarslot49')
    opt=args.parse_args()
    with sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=which('chromium'))
        try:
            run(browser,opt.archive,opt.folder)
        finally:
            browser.close()
