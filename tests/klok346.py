"""Speluren, scoutpost en oefenduels via de geïnstalleerde offline Pages-ZIP."""
from argparse import ArgumentParser
import json
from os import environ
from pathlib import Path
import re
from shutil import which
from subprocess import run
from tempfile import TemporaryDirectory
from zipfile import ZipFile

from playwright.sync_api import expect, sync_playwright
from coach_upgrade import DIST, ZIP, click, export, install
from facilities import load, tap
from oefenplanner import tactics
from scouting49 import goto


def fixtures(archive, folder):
    with ZipFile(archive) as source:
        source.extract('world/game-worker.js', folder)
    run(['node', '--input-type=module', '-e', """
import {engine} from './tests/bundle.mjs';
import {oudeBeginstand} from './tests/beginstand.mjs';
import {writeFileSync} from 'node:fs';
import assert from 'node:assert/strict';
const {world_career:C,talent29:T}=await engine();
const save=(name,w)=>writeFileSync(process.argv[1]+'/'+name+'.json',JSON.stringify({format:'ssl-backup-1',w}));
const opening=C.createWorld('c0',249037);
opening.invitation={club:'c1',day:12,until:7};
save('uitnodiging',opening);
// Het rapport, de kosten en het tijdstip van de brief komen uit de spelkern.
const w=oudeBeginstand(23901),t=w.teams.c0;
w.day=1;t.facilities.scouting=0;
C.academy14.open(w);
assert.ok(T.start(w,'Nederland','aim'));
const due=w.scout.due,fee=w.scout.price29;
C.advance(w,{until:due,arrive:due,stop:false,interactive346:true});
assert.equal(w.day,due);
assert.equal(T.orders42(w).length,0);
assert.equal(w.teams[w.club].flows.missions29,fee);
assert.equal(w.reports15.length,1);
save('ochtend',w);
""", str(folder)], check=True, env={**environ, 'SSL_SITE': str(folder)})


def clock(p, label):
    expect(p.locator('.bar15')).to_contain_text(label)


def resume(p, label):
    assert p.reload().from_service_worker
    p.locator('.hero31 [data-act^="load:"]').first.tap()
    expect(p.locator('.bar15')).to_contain_text('PSV')
    clock(p, label)


def wait_until(p, minute):
    tap(p, 'clock346')
    tap(p, f'wait346:{minute}')


def scout_letter(p, folder):
    path = folder/'ochtend.json'
    morning = json.loads(path.read_text())['w']
    report, = morning['reports15']
    target = report['rows'][0]
    letter, = [item for item in morning['post346'] if item['msg'].startswith('Scoutingrapport')]
    assert letter['at'] == 12*60 and letter['club'] == morning['club']
    text = letter['msg']
    assert not any(n['msg']==text for n in morning['news'])
    load(p, path)
    clock(p, '09:00')
    goto(p, 'Rapporten')
    expect(p.locator('#app')).to_contain_text(target['name'])
    tap(p, 'tab:Overzicht')
    wait_until(p, 11*60)
    clock(p, '11:00')
    before = export(p, folder/'elf.gz')
    assert before['post346'].count(letter) == 1
    assert not any(n['msg']==text for n in before['news'])
    resume(p, '11:00')
    click(p, 'nextday')
    clock(p, '12:00')
    after = export(p, folder/'twaalf.gz')
    notice, = [n for n in after['news'] if n['msg']==text]
    assert notice['minute346'] == 12*60 and notice['office32'] == morning['club']
    assert notice['day'] == after['day'] == before['day'] == morning['day']
    assert not any(n['msg']==text for n in after.get('post346', []))
    for saved in (before, after):
        assert saved['reports15'] == [report]
        assert saved['teams']['c0']['cash'] == morning['teams']['c0']['cash']
        assert saved['teams']['c0']['flows']['missions29'] == report['price29']
    tap(p, 'go15:Inbox:')
    item = p.locator('.letters14 .letter14').filter(has_text='Scoutingrapport')
    expect(item).to_have_count(1)
    expect(item).to_contain_text('12:00')
    item.tap()
    expect(p.locator('#sheet')).to_contain_text(text)
    tap(p, 'go15:Scout:Rapporten')
    expect(p.locator('#app')).to_contain_text(target['name'])
    print(f'Rapport 09:00, herladen 11:00, één brief 12:00 · {target["name"]} · '
          f'€ {round(report["price29"]*1000)} één keer geboekt', flush=True)


def friendlies(w):
    return [(f['h'], f['a'], f['day']) for f in w['fixtures'] if f['type']=='friendly']


def counter(p):
    tap(p, 'sparOffer:c1')
    expect(p.locator('#sheetTitle49')).to_have_text('Uitnodiging')
    tap(p, 'sparCounter:c1')
    later = p.locator('#sheet [data-act="sparLater:c1"]')
    expect(later).to_be_disabled()
    expect(p.locator('#friendlyday')).to_have_value('12')
    p.locator('#sparVenue').select_option('away')
    p.locator('#friendlyday').select_option('10')
    expect(p.locator('.sparCompare strong')).to_have_count(2)
    return later


def friendly(p, folder):
    load(p, folder/'uitnodiging.json')
    wait_until(p, 12*60)
    clock(p, '12:00')
    tactics(p)
    later = counter(p)
    expect(later).to_be_enabled()
    # Gebruik het daadwerkelijk getoonde antwoorduur, onafhankelijk van de seed.
    h, m = map(int, re.search(r'(\d\d):(\d\d)', later.inner_text()).groups())
    at = h*60+m
    assert 12*60 < at < 23*60
    label = f'{h:02}:{m:02}'
    expect(p.locator('#friendinfo')).to_contain_text(label)
    tap(p, 'sparLater:c1')
    expect(p.locator('.sparOpen')).to_contain_text('In behandeling')
    expect(p.locator('.sparOpen')).to_contain_text(label)
    tap(p, 'tab:Overzicht')
    sent = export(p, folder/'verstuurd.gz')
    request, = sent['friendlyRequests']
    assert (request['club'], request['away'], request['day']) == ('c1', True, 10)
    assert request['due'] == sent['day'] == 0 and request['at346'] == at
    assert request['origin'] == dict(club='c1', day=12, away=False)
    assert sent['minute346'] == 12*60 and not sent.get('invitation') and not friendlies(sent)
    resume(p, '12:00')
    tactics(p)
    tap(p, 'sparOffer:c1')
    expect(p.locator('#sheet')).to_contain_text(label)
    expect(p.locator('.sparCompare s')).to_have_count(2)
    tap(p, 'close')
    tap(p, 'tab:Overzicht')
    wait_until(p, 23*60)
    clock(p, label)
    resume(p, label)
    result = export(p, folder/'antwoord.gz')
    assert result['day'] == sent['day'] and result['minute346'] == at
    assert not result.get('friendlyRequests') and not result.get('invitation')
    assert friendlies(result) == [('c1', 'c0', 10)]
    notice, = [n for n in result['news'] if 'Oefenduel gepland' in n['msg'] and 'Feyenoord' in n['msg']]
    assert notice['day'] == result['day'] and notice['minute346'] == at
    assert result['teams']['c0']['cash'] == sent['teams']['c0']['cash']
    tap(p, 'tab:Kalender')
    tap(p, 'go15:Kalender:Maand')
    tap(p, 'day:10')
    expect(p.locator('#day28 .game28')).to_contain_text('Feyenoord')
    expect(p.locator('#day28 .game28')).to_contain_text('Uit')
    tap(p, 'day:12')
    expect(p.locator('#day28 .game28')).to_have_count(0)
    print(f'Tegenvoorstel 12:00 · wachten tot 23:00 stopt om {label} · na herladen één uitduel', flush=True)


def late_invitation(p, folder):
    load(p, folder/'uitnodiging.json')
    wait_until(p, 23*60+59)
    clock(p, '23:59')
    tactics(p)
    expect(counter(p)).to_be_hidden()
    expect(p.locator('#sheet [data-act="sparSend:c1"]')).to_be_enabled()
    tap(p, 'sparOffer:c1')
    expect(p.locator('#sheetTitle49')).to_have_text('Uitnodiging')
    tap(p, 'close')
    tap(p, 'tab:Overzicht')
    resume(p, '23:59')
    still_open = export(p, folder/'uitnodiging.gz')
    assert still_open['invitation'] == dict(club='c1', day=12, until=7)
    assert not still_open.get('friendlyRequests') and not friendlies(still_open)
    tactics(p)
    tap(p, 'sparOffer:c1')
    tap(p, 'invite:yes')
    tap(p, 'tab:Overzicht')
    agreed = export(p, folder/'ingepland.gz')
    assert not agreed.get('invitation') and friendlies(agreed) == [('c0', 'c1', 12)]
    print('23:59 · na teruggaan en herladen bleef de oorspronkelijke uitnodiging geldig', flush=True)


if __name__ == '__main__':
    parser = ArgumentParser(description=__doc__)
    parser.add_argument('--archive', type=Path, default=ZIP)
    args = parser.parse_args()
    with TemporaryDirectory(dir=DIST) as temp, sync_playwright() as pw:
        folder = Path(temp)
        fixtures(args.archive, folder)
        browser = pw.chromium.launch(executable_path=which('chromium') or which('google-chrome'))
        try:
            for case in (scout_letter, friendly, late_invitation):
                with install(browser, args.archive, touch=True) as page:
                    page.set_viewport_size(dict(width=390, height=844))
                    page.emulate_media(reduced_motion='reduce')
                    case(page, folder)
        finally:
            browser.close()
