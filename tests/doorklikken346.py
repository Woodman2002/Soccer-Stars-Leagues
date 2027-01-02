"""Verder en de kalender in de offline ZIP met aanraaktikken en bewaarde tussenstanden."""
from argparse import ArgumentParser
from os import environ
from pathlib import Path
from shutil import which
from subprocess import run
from tempfile import TemporaryDirectory
from zipfile import ZipFile
from playwright.sync_api import expect, sync_playwright
from coach_upgrade import ZIP, install, export
from facilities import load
from lezen import LARGE


def fixtures(archive, folder):
    with ZipFile(archive) as source:
        source.extract('world/game-worker.js', folder)
    run(['node', '--input-type=module', '-e', """
import {engine} from './tests/bundle.mjs';
import {writeFileSync} from 'node:fs';
import {gzipSync} from 'node:zlib';
import assert from 'node:assert/strict';
const {world_career:C,world_market:M}=await engine(),K=M.clock346;
const save=(name,w)=>writeFileSync(process.argv[1]+'/'+name+'.gz',gzipSync(JSON.stringify({format:'ssl-backup-1',w})));
const w=C.createWorld('c0',249037);
w.invitation={club:'c1',day:12,until:7};
// Plan post via de klok. Een echt tegenvoorstel levert op deze startwaarde
// ook een antwoord op, eerder dan de eerste twee gelijktijdige brieven.
K.report(w,'Proefbericht A',12);
K.report(w,'Proefbericht B',12);
K.report(w,'Proefbericht C',16);
K.plan(w);
const exp=structuredClone(w);exp.invitation.until=0;
save('vervalt',exp);
assert(C.requestFriendly(w,'c1',10,true,true,true));
assert.equal(K.next(w),600);
save('ochtend',w);
""", str(folder)], check=True, env={**environ, 'SSL_SITE': str(folder)})


def tap(p, key, box=None):
    (box or p).locator(f'[data-act="{key}"]:visible').first.tap()
    expect(p.locator('body')).not_to_have_attribute('aria-busy', 'true', timeout=150000)


def now(p, day, hour):
    expect(p.locator('.bar15')).to_contain_text(f'{day} jul · {hour}:00')
    expect(p.locator('#sheet[open]')).to_have_count(0)


def choose(p, target, pause=None):
    tap(p, 'tab:Kalender')
    tap(p, 'go15:Kalender:Maand')
    tap(p, f'day:{target}', p.locator('.month-grid'))
    card=p.locator('#agenda346 .jump346')
    expect(card).to_contain_text('Doorgaan tot deze dag?')
    expect(card.locator('input:checked')).to_have_count(0)
    if pause:
        card.locator('summary').tap()
        card.locator(f'input[name={pause}]').tap()
        expect(card.locator(f'input[name={pause}]')).to_be_checked()
    return card


def devices(p):
    for width in (320,390,412,820):
        p.set_viewport_size(dict(width=width,height=700))
        p.evaluate('document.fonts.ready')
        for large in (False, True):
            if large:
                p.evaluate(LARGE)
            bad=p.evaluate("""() => [document.documentElement,...document.querySelectorAll('.jump346,.jump346 *')]
             .filter(e=>e.clientWidth&&(e.scrollWidth>e.clientWidth+1||
              e.matches('summary,button,label')&&Math.min(e.offsetWidth,e.offsetHeight)<44))
             .map(e=>[e.className,e.innerText.slice(0,40),e.clientWidth,e.scrollWidth])""")
            assert not bad,(width,large,bad[:4])
            if large:
                p.evaluate('normal()')
    p.set_viewport_size(dict(width=320,height=660))


def check_post(w):
    rows=[(n['msg'],n['day'],n['minute346']) for n in w['news'] if n['msg'].startswith('Proefbericht')]
    assert rows==[('Proefbericht C',0,960),('Proefbericht B',0,720),('Proefbericht A',0,720)],rows
    assert not w.get('post346')
    assert [(f['h'],f['a'],f['day']) for f in w['fixtures'] if f['type']=='friendly']==[('c1','c0',10)]


def repeated(p, folder):
    now(p,5,'09')
    for day,hour in [(5,'10'),(5,'12'),(5,'16'),(6,'09'),(7,'09')]:
        expect(p.locator('[data-act=nextday]')).to_have_text('Verder')
        tap(p,'nextday')
        now(p,day,hour)
        print('Verder',day,'jul',hour+':00',flush=True)
    w=export(p,folder/'getikt.gz')
    assert w['day']==w['prepared']==2
    check_post(w)
    return w


def skip(p, folder):
    box=choose(p,2,'reports')
    devices(p)
    tap(p,'day:0',box)
    expect(p.locator('.jump346')).to_have_count(0)
    now(p,5,'09')
    tap(p,'day:2',p.locator('.month-grid'))
    expect(p.locator('.jump346 input:checked')).to_have_count(0)
    tap(p,'arrive:2')
    now(p,7,'09')
    expect(p.locator('.month-grid [aria-current=date]')).to_have_attribute('data-act','day:2')
    tap(p,'tab:Overzicht')
    w=export(p,folder/'gesprongen.gz')
    assert w['day']==w['prepared']==2
    check_post(w)
    print('Kijken, annuleren en zonder extra stops naar 7 juli. Ook getest met dubbele tekstgrootte.',flush=True)
    return w


def selected(p, folder):
    choose(p,2,'friendly')
    tap(p,'arrive:2')
    now(p,5,'10')
    choose(p,2,'reports')
    tap(p,'arrive:2')
    now(p,5,'12')
    assert p.reload().from_service_worker
    p.locator('.hero31 [data-act^="load:"]').first.tap()
    now(p,5,'12')
    choose(p,2,'reports')
    tap(p,'arrive:2')
    now(p,5,'16')
    choose(p,2,'transfers')
    tap(p,'arrive:2')
    got=export(p,folder/'aanbod.gz')
    check_post(got)
    assert got.get('incoming') and got['day']<2
    print('Oefenreactie 10:00, post 12:00 en 16:00 met herladen, daarna een echte bieding.',flush=True)


def expiring(p,folder):
    choose(p,2)
    tap(p,'arrive:2')
    expect(p.locator('#sheet[open]')).to_contain_text('Laatste dag om te reageren')
    expect(p.locator('#sheet [data-act="expire21:arrive:2"]')).to_be_visible()
    tap(p,'close',p.locator('#sheet'))
    now(p,5,'09')
    tap(p,'nextday')
    now(p,5,'12')
    tap(p,'nextday')
    now(p,5,'16')
    tap(p,'nextday')
    expect(p.locator('#sheet[open]')).to_contain_text('Laatste dag om te reageren')
    tap(p,'expire21:nextday')
    now(p,6,'09')
    print('Geen termijnverlies bij overslaan en geen overbodige vraag bij Verder voor de laatste post.',flush=True)


if __name__=='__main__':
    args=ArgumentParser(description=__doc__)
    args.add_argument('--archive',type=Path,default=ZIP)
    args.add_argument('--scratch',type=Path)
    args.add_argument('--case',choices=['skip','selected','repeated','expiring'])
    a=args.parse_args()
    with TemporaryDirectory(dir=a.scratch) as tmp,sync_playwright() as pw:
        path=Path(tmp)
        fixtures(a.archive,path)
        browser=pw.chromium.launch(executable_path=which('chromium') or which('google-chrome'))
        results=[]
        try:
            for case in (skip,selected,repeated,expiring):
                if a.case and a.case!=case.__name__:
                    continue
                with install(browser,a.archive,touch=True) as page:
                    page.set_viewport_size(dict(width=320 if case in (repeated,skip) else 412,height=720))
                    page.emulate_media(reduced_motion='reduce')
                    load(page,path/('vervalt.gz' if case==expiring else 'ochtend.gz'))
                    page.set_default_timeout(30000)
                    w=case(page,path)
                    if w:
                        results.append(w)
        finally:
            browser.close()
        if len(results)==2:
            jump,step=results
            for key in ('day','prepared','seed','fixtures','offers','incoming','inbox28','news'):
                assert jump.get(key)==step.get(key),key
            assert {k:t['cash'] for k,t in jump['teams'].items()}=={k:t['cash'] for k,t in step['teams'].items()}
            print('Doorklikken en doorspoelen geven hetzelfde programma, dezelfde post, biedingen en alle clubkassen.')
