"""Eerste jeugdlichting voor twee clubs in de offline Pages-ZIP."""
from argparse import ArgumentParser
from os import environ
from pathlib import Path
from shutil import which
from subprocess import run
from tempfile import TemporaryDirectory
from zipfile import ZipFile
from playwright.sync_api import sync_playwright,expect
from coach_upgrade import install,DIST,ZIP,export
from facilities import tap,load
from beslisagenda import layout


def examples(archive,folder):
    with ZipFile(archive) as source:
        source.extract('world/game-worker.js',folder)
    run(['node','--input-type=module','-e',"""
import {opening49,legacy49} from './tests/jeugdlichting49.mjs';
import {writeFileSync} from 'node:fs';
import {gzipSync} from 'node:zlib';
const w=await opening49();
for(const [version,world] of [['nieuw',w],['oud',legacy49(w)]])
 writeFileSync(process.argv[1]+'/'+version+'.gz',gzipSync(JSON.stringify({format:'ssl-backup-1',w:world})));
""",str(folder)],env={**environ,'SSL_SITE':str(folder)},check=True)


def trial(p,folder,case,shots):
    p.emulate_media(reduced_motion='reduce')
    p.set_viewport_size(dict(width=390,height=844))
    load(p,folder/(case+'.gz'),'ADO Den Haag')
    p.set_default_timeout(60000)
    expect(p.locator('#toast')).to_be_hidden()
    tap(p,'go15:Inbox:')
    topic=p.locator('.topicToggle21')
    options=p.locator('#topics21')
    def selected():
        expect(topic).to_have_accessible_name('Filter op onderwerp · Jeugd')
        expect(topic).to_have_text('Jeugd')
        expect(topic).to_have_attribute('aria-expanded','false')
        expect(options).to_be_hidden()
    tap(p,'topics21')
    if case=='nieuw':
        layout(p,shots,'onderwerpen','.mailTop21,#topics21')
        # An isolated letter on the next line is not horizontal overflow.
        for width in (320,360,375,390,412,420):
            p.set_viewport_size(dict(width=width,height=660))
            words=options.locator('button').evaluate_all('''buttons=>buttons.filter(b=>{
              if(b.innerText.includes(' '))return false;
              const r=document.createRange();r.selectNodeContents(b);
              return r.getClientRects().length>1;
            }).map(b=>b.innerText)''')
            assert not words,(width,words)
        p.set_viewport_size(dict(width=320,height=568))
    tap(p,'mailbox:Jeugd')
    selected()
    expect(topic).to_be_focused()
    letters=p.locator('.letters14 .letter14')
    expect(letters).to_have_count(2)
    if case=='nieuw':
        layout(p,shots,'post','.mailTop21,.letters14')
        p.set_viewport_size(dict(width=320,height=568))
        expect(letters.first).to_be_in_viewport()
        assert letters.first.evaluate('''b=>{
          const r=b.getBoundingClientRect();
          return b.contains(document.elementFromPoint(r.left+r.width/2,r.bottom-3));
        }''')
        topic.press('Enter')
        expect(options).to_be_visible()
        expect(options.locator('[aria-pressed=true]')).to_have_text('Jeugd')
        p.keyboard.press('Tab')
        expect(options.locator('button').first).to_be_focused()
        p.keyboard.press('Escape')
        selected()
        expect(topic).to_be_focused()
        p.locator('#mailFind32').fill('Magdeburg')
        expect(letters).to_have_count(1)
    def school(button,owner=False):
        team,learner,route=('Magdeburg','Marco Krause','office42') if owner else ('ADO Den Haag','Lucas van Beek','go15')
        button.tap()
        sheet=p.locator('#sheet[open]')
        expect(sheet).to_contain_text('Jeugd')
        expect(sheet).to_contain_text('jeugdlichting')
        expect(sheet.locator('[data-act="openbids"]')).to_have_count(0)
        if case=='nieuw' and owner:
            layout(p,shots,'brief','#sheet[open] .notice21,#sheet[open] .actions')
        tap(p,route+':Scout:Jeugd')
        expect(p.locator('.bar15 b').first).to_have_text(team)
        expect(p.locator('.hub29').first).to_contain_text('Eigen jeugd')
        expect(p.locator('.hub29').first).to_contain_text(learner)
        tap(p,'back15')
        expect(p.locator('.bar15 b').first).to_have_text('ADO Den Haag')
    school(letters.filter(has_text='Magdeburg'),True)
    selected()
    if case=='nieuw':
        expect(p.locator('#mailFind32')).to_have_value('Magdeburg')
        expect(letters).to_have_count(1)
        p.locator('#mailFind32').clear()
    expect(letters).to_have_count(2)
    school(letters.filter(has_not_text='Magdeburg'))
    selected()
    expect(letters).to_have_count(2)
    expect(p.locator('.letters14 .read14')).to_have_count(2)
    tap(p,'topics21')
    tap(p,'mailbox:Wedstrijden')
    expect(topic).to_have_text('Wedstrijden')
    expect(options).to_be_hidden()
    tap(p,'mailbox:Alles')
    expect(topic).to_have_text('')
    expect(topic).to_have_accessible_name('Filter op onderwerp')
    assert p.reload().from_service_worker
    p.locator('.hero31 [data-act^="load:"]').first.tap()
    tap(p,'tab:Kalender')
    tap(p,'go15:Kalender:Maand')
    notes=p.locator('.daily16').filter(has_text='jeugdlichting')
    expect(notes).to_have_count(2)
    school(notes.filter(has_text='Magdeburg'),True)
    expect(notes).to_have_count(2)
    tap(p,'tab:Overzicht')
    w=export(p,folder/(case+'-na.gz'),download_timeout=60000)
    assert (w['club'],w['owner21']['active'],w['day'])==('c16','c95',1)
    mail=[n for n in w['news'] if 'lichting is bekend.' in n['msg']]
    assert len(mail)==2 and all(n.get('read') for n in mail)
    assert all(('intake49' in n)==(case=='nieuw') for n in mail)
    print(case,'· twee gelezen brieven, eigen jeugd van ADO en Magdeburg, terug, herladen, kalender en export',flush=True)


if __name__=='__main__':
    args=ArgumentParser(description=__doc__)
    args.add_argument('--archive',type=Path,default=ZIP)
    args.add_argument('--shots',type=Path)
    opt=args.parse_args()
    if opt.shots:opt.shots.mkdir(parents=True,exist_ok=True)
    with TemporaryDirectory(dir=DIST) as temp,sync_playwright() as pw:
        directory=Path(temp)
        examples(opt.archive,directory)
        browser=pw.chromium.launch(executable_path=which('chromium'))
        try:
            for case in ('nieuw','oud'):
                with install(browser,opt.archive,touch=True) as page:
                    trial(page,directory,case,opt.shots)
        finally:
            browser.close()
