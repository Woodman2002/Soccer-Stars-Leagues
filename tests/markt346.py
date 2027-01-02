"""De compacte transferlijst en de twee opleidingsschermen in dezelfde offline carrière."""
from argparse import ArgumentParser
import json
from os import environ
from pathlib import Path
from shutil import which
from subprocess import check_output
from tempfile import TemporaryDirectory
from zipfile import ZipFile

from playwright.sync_api import sync_playwright, expect
from coach_upgrade import DIST, ZIP, install
from facilities import load, tap
from beslisagenda import layout


def fixture(archive, folder):
    with ZipFile(archive) as source:
        source.extract('world/game-worker.js', folder)
    return json.loads(check_output(['node', '--input-type=module', '-e', """
import {engine} from './tests/bundle.mjs';
import {writeFileSync} from 'node:fs';
import assert from 'node:assert/strict';
const {world_career:C,world_market:M,world_deals:D,world_abroad:B,talent29:T}=await engine();
const w=C.createWorld('c19',23901),t=w.teams.c19;
w.day=1;C.academy14.open(w);
const save=file=>writeFileSync(process.argv[1]+'/'+file+'.json',JSON.stringify({format:'ssl-backup-1',w}));
const youth=T.list(w,t),seller=w.teams.c1,p=seller.roster.find(a=>!a.loan);
const far=B.employer42(w,'extBRA'),q=far.roster.find(a=>!a.young42);
assert.ok(youth.length&&T.capacity42(t)>=2);
assert.ok(T.start(w,far.country,'aim',null,0,{},q.id));
w.day=w.scout.due;T.complete(w);
assert.ok(T.start(w,seller.country,'power',null,0,{},p.id));
w.day++;
const data={home:t.name,name:p.name,id:p.id,owner:seller.id,
  youth:youth.map(p=>p.name),other:q.name,otherAct:'bid:'+far.id+':'+q.id,
  days:w.scout.due-w.day,capacity:T.capacity42(t),cost:M.cash(t.flows.missions29),
  stats:{age:''+p.age,contract:''+p.contract,info:Math.round(M.scouting20(w,p))+'%',games:'0',goals:'0',grade:'–'}};
for(const key of ['rating','potential','power','aim','mass','stamina']){
  const [a,b]=M.guess20(w,p,key);
  data.stats[key]=a===b?''+a:a+'–'+b;
}
save('normaal');
w.day=26;save('deadline');
console.log(JSON.stringify(data));
""", str(folder)], env={**environ, 'SSL_SITE': str(folder)}))


def snapshot(p, shots, key):
    if not shots:
        return
    expect(p.locator('#toast')).to_be_hidden()
    for width, height in ((320, 568), (412, 891), (768, 1024)):
        p.set_viewport_size(dict(width=width, height=height))
        p.evaluate('document.fonts.ready')
        p.screenshot(path=shots/f'{key}-{width}.png', animations='disabled')
    p.set_viewport_size(dict(width=412, height=891))


def trial(p, folder, data, shots):
    load(p, folder/'normaal.json', data['home'])
    p.set_default_timeout(30000)
    p.emulate_media(reduced_motion='reduce')
    p.set_viewport_size(dict(width=412, height=891))
    tap(p, 'tab:Transfers')
    first = p.locator('[data-market-col346="0"]')
    second = p.locator('[data-market-col346="1"]')
    expect(first).to_have_value('rating')
    expect(second).to_have_value('potential')
    snapshot(p, shots, 'markt')
    layout(p, shots, 'kandidaten', '.market346')
    field = p.locator('#markettext')
    field.fill(data['name'])
    field.press('Enter')
    row = p.locator('[data-act="bid:'+data['owner']+':'+data['id']+'"]')
    expect(row).to_have_count(1)
    expect(row.locator('.grade346')).to_have_class('grade346 ssl-rating346 ssl-unknown346')
    count = first.locator('option').count()
    assert count == len(data['stats'])
    field.fill('nog niet gezocht')
    for index, pick in enumerate((first, second)):
        for key, value in data['stats'].items():
            pick.select_option(key)
            assert first.input_value() != second.input_value()
            expect(row.locator('.num346').nth(index)).to_have_text(value)
            expect(field).to_have_value('nog niet gezocht')
    field.fill(data['name'])
    first.select_option('games')
    second.select_option('grade')
    row.tap()
    expect(p.locator('#sheet[open] .passport344')).to_contain_text(data['name'])
    expect(p.locator('#sheet .rating344')).to_contain_text(data['stats']['rating'])
    tap(p, 'close')
    expect(first).to_have_value('games')
    expect(second).to_have_value('grade')
    star = p.locator('.star346[data-act="watch:'+data['owner']+':'+data['id']+'"]')
    expect(star).to_have_attribute('aria-pressed', 'false')
    star.tap()
    expect(star).to_have_attribute('aria-pressed', 'true')
    expect(p.locator('#sheet')).to_be_hidden()
    expect(first).to_have_value('games')
    expect(field).to_have_value(data['name'])
    for key in ('games', 'goals', 'grade', 'info'):
        p.select_option('#sort31', key)
        expect(p.locator('#sort31')).to_have_value(key)
        expect(row).to_be_visible()
    p.locator('.links346 [data-act="go15:Transfers:Shortlist"]').tap()
    expect(first).to_have_value('rating')
    expect(row).to_be_visible()
    expect(star).to_have_attribute('aria-pressed', 'true')
    tap(p, 'back15')
    expect(first).to_have_value('games')
    tap(p, 'dealview:international')
    field.fill(data['other'])
    field.press('Enter')
    foreign = p.locator('[data-act="'+data['otherAct']+'"]')
    expect(foreign.locator('.num346')).to_have_text(['–', '–'])
    second.select_option('goals')
    expect(foreign.locator('.num346')).to_have_text(['–', '–'])
    print(count, 'kolommen in beide posities, onbekend tegenover nul en terugkeer uit profiel', flush=True)
    tap(p, 'go15:Scout:Zoeken')
    snapshot(p, shots, 'zoeken')
    tap(p, 'go15:Scout:Rapporten')
    cards = p.locator('.reports346 .meter346>b')
    expect(cards.nth(1)).to_have_text('1 / '+str(data['capacity']))
    expect(cards.nth(2)).to_have_text(data['cost'])
    mission = p.locator('.ongoing49')
    expect(mission).to_contain_text(data['name'])
    expect(mission).to_contain_text('Nog '+str(data['days']))
    progress = mission.locator('.meterBar346 i').evaluate('e=>parseFloat(e.style.width)')
    assert 0 < progress < 100
    expect(foreign).to_have_count(1)
    snapshot(p, shots, 'rapporten')
    layout(p, shots, 'reizen', '.reports346')
    foreign.tap()
    expect(p.locator('#sheet .passport344')).to_contain_text(data['other'])
    tap(p, 'close')
    tap(p, 'go15:Scout:Jeugd')
    own = p.locator('.academy346')
    expect(own.locator('.discover346')).to_have_count(len(data['youth']))
    snapshot(p, shots, 'jeugd')
    layout(p, shots, 'opleiding', '.academy346')
    child = own.locator('.discover346').first
    trainee = child.locator('.profile346>b').inner_text()
    assert trainee in data['youth']
    child.tap()
    expect(p.locator('#sheet .passport344')).to_contain_text(trainee)
    expect(p.locator('#sheet .rating344')).to_contain_text(child.locator('.grade346').inner_text())
    snapshot(p, shots, 'jeugdspeler')
    choices = p.locator('#sheet summary').filter(has_text='Verder in opleiding')
    choices.tap()
    for key in ('invite', 'release', 'reset'):
        p.locator('#sheet [data-act^="academy14:'+key+':"]').tap()
        expect(p.locator('#sheet [data-act^="academy14:'+key+':"]')).to_have_count(0)
    tap(p, 'close')
    tap(p, 'support35:academy')
    expect(p.locator('#sheet')).to_contain_text('Jeugdstaf')
    tap(p, 'close')
    tap(p, 'go15:Scout:Rapporten')
    tap(p, 'go15:Transfers:Clubrelaties')
    expect(p.locator('.rail15 .on')).to_contain_text('Clubrelaties')
    assert p.reload().from_service_worker
    p.locator('.hero31 [data-act^="load:"]').first.tap()
    tap(p, 'tab:Transfers')
    tap(p, 'go15:Transfers:Shortlist')
    expect(star).to_have_attribute('aria-pressed', 'true')
    star.tap()
    expect(star).to_have_count(0)
    print('Scoutingkosten, voortgang, jeugdkeuze, relaties en offline verlanglijst', flush=True)


def main():
    parser = ArgumentParser(description=__doc__)
    parser.add_argument('--archive', type=Path, default=ZIP)
    parser.add_argument('--shots', type=Path)
    opt = parser.parse_args()
    if opt.shots:
        opt.shots.mkdir(exist_ok=True, parents=True)
    with TemporaryDirectory(dir=DIST) as temp, sync_playwright() as pw:
        folder = Path(temp)
        data = fixture(opt.archive, folder)
        browser = pw.chromium.launch(executable_path=which('chromium'))
        try:
            with install(browser, opt.archive, touch=True) as page:
                trial(page, folder, data, opt.shots)
            with install(browser, opt.archive, touch=True) as page:
                load(page, folder/'deadline.json', data['home'])
                tap(page, 'tab:Transfers')
                expect(page.locator('.urgent28')).to_contain_text('Laatste transferdag')
                expect(page.locator('.clock31 summary')).to_contain_text('Laatste dag')
                expect(page.locator('.market346 [data-act="nextday"],.market346 [data-act="go15:Overzicht:"]').first).to_be_visible()
                snapshot(page, opt.shots, 'deadline')
                print('Laatste transferdag en bestaande kalenderactie', flush=True)
        finally:
            browser.close()


if __name__ == '__main__':
    main()
