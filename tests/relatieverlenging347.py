"""Verleng een actieve samenwerking in de offline Pages-ZIP en controleer de opslag.

De worker sluit zelf de eerste afspraak. Alleen het seizoen en de dagen van
de partnerbesprekingen worden klaargezet, zonder een heel seizoen te spelen.
De uitnodiging van Liverpool, de reactietermijn en het bericht komen uit het spel.
"""
from argparse import ArgumentParser
import gzip
import json
from pathlib import Path
from shutil import which
from subprocess import run
from tempfile import TemporaryDirectory
from zipfile import ZipFile

from playwright.sync_api import expect, sync_playwright
from coach_upgrade import ZIP, export, install
from facilities import load, tap

PAIR = 'c0/c36'
OPEN = 'clubpair49:c36'
ACTION = 'pairact49:c36:'
ONGOING = {'start': 1, 'until': 2}


def fixtures(archive, sent, received):
    with ZipFile(archive) as site:
        worker = site.read('world/game-worker.js')
    run(['node', '--input-type=module', '-e', r"""
import {readFileSync,writeFileSync} from 'node:fs';
import {gzipSync} from 'node:zlib';
import assert from 'node:assert/strict';
globalThis.self={};
const keys=JSON.parse(readFileSync('src/bundles.json'))['world/game-worker.js'];
const names=keys.map((p,i)=>'module'+i+' as '+p.split('.')[0].replace(/[/-]/g,'_'));
const source=readFileSync(0,'utf8')+'\nexport {'+names.join(',')+'};\n//# sourceURL=relatieverlenging347.js';
const {world_career:C,world_market:M}=await import('data:text/javascript;base64,'+Buffer.from(source).toString('base64'));
const w=C.createWorld('c0',23901),P=M.partners49;
function round(day){
 w.day=w.prepared=day;
 for(const item of P.day(w))M.note(w,item.msg,item.office32);
}
function save(path){
 assert.ok(P.valid(w));
 writeFileSync(path,gzipSync(JSON.stringify({format:'ssl-backup-1',w})));
}
assert.ok(P.act(w,'c36','propose').ok);
round(0);round(1);
assert.deepEqual(P.view(w,'c36').actions,['end']);
w.year=2;round(0);
assert.deepEqual(P.view(w,'c36').actions,['renew','end']);
save(process.argv[1]);
for(let d=1;d<20&&!P.view(w,'c36').from;d++)round(d);
const invite=P.view(w,'c36');
assert.ok(invite.renewal&&invite.from==='c36');
assert.ok(w.news.some(n=>P.deadline(w,n)?.id==='c36'));
save(process.argv[2]);
""", sent, received], input=worker, check=True)


def reopen(page):
    assert page.reload().from_service_worker
    page.locator('.hero31 [data-act^="load:"]').first.tap()
    expect(page.locator('.bar15')).to_contain_text('PSV', timeout=20000)


def relations(page, status):
    tap(page, 'tab:Transfers')
    tap(page, 'go15:Transfers:Clubrelaties')
    link = page.locator(f'.pairPanel49 [data-act="{OPEN}"]:visible')
    expect(link).to_have_count(1)
    expect(link).to_contain_text(status)
    link.tap()


def check_data(page, folder, base):
    tap(page, 'tab:Overzicht')
    current = export(page, folder/'controle.gz', download_timeout=90000)
    assert current['year'] == base['year'] == 2 and current['day'] == base['day']
    for club in PAIR.split('/'):
        before, after = base['teams'][club], current['teams'][club]
        assert before['cash'] == after['cash']
        assert [p['id'] for p in before['roster']] == [p['id'] for p in after['roster']]
    return current['partners49']['pairs'][PAIR]


def verify(page, folder, path, action, width):
    base = json.loads(gzip.decompress(path.read_bytes()))['w']
    original = base['partners49']['pairs'][PAIR]
    page.set_viewport_size(dict(width=width, height=844))
    page.emulate_media(reduced_motion='reduce')
    load(page, path)
    card = page.locator('#sheet[open] .pairCard49')
    status = card.locator('[role=status]')
    choices = card.locator('[data-act^="pairact49:"]')
    entry = page.locator('.entry28').filter(has_text='Samenwerking met Liverpool')
    if action == 'withdraw':
        assert original == ONGOING
        relations(page, 'Samenwerking t/m seizoen 2')
        tap(page, ACTION+'renew')
        expect(status).to_contain_text('Voorstel voor verlenging naar Liverpool verstuurd.')
        expect(card).to_contain_text('Verlenging verstuurd')
        tap(page, 'close')
        sent = check_data(page, folder, base)
        assert sent == {**ONGOING, 'invite': {'from':'c0', 'year':2, 'day':0, 'expires':7, 'user':True}}, sent
        reopen(page)
        relations(page, 'Verlenging verstuurd')
        expect(choices).to_have_count(2)
    else:
        assert original['invite']['from'] == 'c36' and not original['invite']['user']
        tap(page, 'tab:Kalender')
        tap(page, 'agenda:actions')
        expect(entry).to_have_count(1)
        expect(entry).to_contain_text('Laatste dag om te verlengen.')
        entry.locator(f'[data-act="{OPEN}"]').tap()
        expect(card).to_contain_text('Verlenging ontvangen')
        expect(choices).to_have_count(3)
    expect(card).to_contain_text('PSV en Liverpool')
    expect(card).to_contain_text('wil verlengen tot en met seizoen 3.')
    expect(card).to_contain_text('De lopende afspraak blijft geldig tot en met seizoen 2.')
    assert not card.evaluate('e=>e.scrollWidth>e.clientWidth+1')
    if action == 'accept':
        feedback = 'Samenwerking met Liverpool verlengd tot en met seizoen 3.'
        explanation = 'Verlengen kan in het laatste seizoen van de afspraak.'
        until = 3
    else:
        feedback = 'Voorstel '+('ingetrokken.' if action == 'withdraw' else 'afgewezen.')
        feedback += ' De huidige afspraak loopt door tot en met seizoen 2.'
        explanation = 'De clubs hebben dit al besproken.'
        until = 2
        # Terug uit de eerste bevestiging mag het voorstel niet intrekken.
        tap(page, ACTION+action)
        expect(card).to_contain_text('Dit voorstel vervalt.')
        back = card.get_by_role('button', name='Terug', exact=True)
        back.tap()
        expect(back).to_have_count(0)
        expect(card).to_contain_text('Verlenging verstuurd' if action == 'withdraw' else 'Verlenging ontvangen')
        tap(page, ACTION+action)
        expect(back).to_be_visible()
    tap(page, ACTION+action)
    expect(status).to_have_text(feedback)
    for reload in (False, True):
        if reload:
            reopen(page)
            relations(page, f'Samenwerking t/m seizoen {until}')
        expect(card).to_contain_text(f'Samenwerking t/m seizoen {until}')
        expect(card).to_contain_text(explanation)
        expect(choices).to_have_count(1)
        expect(choices).to_have_attribute('data-act', ACTION+'end')
        tap(page, 'close')
        if action != 'withdraw':
            tap(page, 'tab:Kalender')
            tap(page, 'agenda:actions')
            expect(page.locator('.schedule28')).to_be_visible()
            expect(entry).to_have_count(0)
    final = check_data(page, folder, base)
    if action == 'accept':
        assert final == {'start':1, 'until':3}, final
    else:
        assert isinstance(final.get('closed'), int) and final == {**ONGOING, 'closed':final['closed']}, final
    print(width, feedback, 'Opnieuw geladen, selecties en clubkassen behouden.', flush=True)


def main():
    parser = ArgumentParser()
    parser.add_argument('--archive', type=Path, default=ZIP)
    args = parser.parse_args()
    with TemporaryDirectory() as work, sync_playwright() as pw:
        folder = Path(work)
        sent, received = folder/'actief.json.gz', folder/'uitnodiging.json.gz'
        fixtures(args.archive, sent, received)
        browser = pw.chromium.launch(executable_path=which('chromium'))
        try:
            for path, action, width in [(sent,'withdraw',320), (received,'decline',390), (received,'accept',820)]:
                with install(browser, args.archive, touch=True) as page:
                    verify(page, folder, path, action, width)
        finally:
            browser.close()


if __name__ == '__main__':
    main()
