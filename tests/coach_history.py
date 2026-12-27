"""Load a played coach-audit or simulate V8 snapshot in an offline release."""
from argparse import ArgumentParser
import json
from pathlib import Path
from shutil import which
from subprocess import check_output
from tempfile import TemporaryDirectory
from playwright.sync_api import sync_playwright,expect
from browser import DIST,ZIP
from mobile import expect_fit
from coach_upgrade import install,click

CONVERT="""
import {readFileSync,writeFileSync} from 'node:fs';
import {gzipSync} from 'node:zlib';
import {deserialize} from 'node:v8';
const data=deserialize(readFileSync(process.argv[1])),w=data.w||data;
writeFileSync(process.argv[2],gzipSync(JSON.stringify({format:'ssl-backup-1',w})));
const seasons=w.history.map(h=>[h.year,h.track32?.form.me?.length||0]).filter(([,n])=>n);
console.log(JSON.stringify({seasons,cash:w.private21.cash,
 periods:w.hall32.spells.filter(s=>s.id==='me').map(s=>w.teams[s.c]?.name),seed:w.seed}));
"""

def check(browser,source,folder,export=None):
    backup=folder/'snapshot.json.gz'
    info=json.loads(check_output(['node','--input-type=module','-e',CONVERT,str(source),str(backup)]))
    if export:
        backup=export.resolve()
    print(info,flush=True)
    with install(browser,ZIP) as p:
        p.set_viewport_size(dict(width=384,height=854))
        with p.expect_file_chooser() as picker:
            click(p,'import')
        picker.value.set_files(backup)
        p.locator('.hero31 [data-act^="load:"]').click(timeout=90000)
        expect(p.locator('.bar15')).to_be_visible(timeout=90000)
        if p.locator('[data-act="tab:Trainer"]:visible').count():
            click(p,'tab:Trainer')
        else:
            click(p,'tab:Menu')
            click(p,'go15:Trainer:')
        click(p,'go15:Trainer:Cijfers')
        stats=p.locator('.staff32[data-tab32="Cijfers"]')
        expect(stats).to_be_visible()
        totals=stats.locator('.cells32 b').first
        if not info['seasons']:
            expect(stats).to_contain_text('Nog geen officiële duels')
        else:
            expect(totals).to_have_text(str(sum(n for _,n in info['seasons'])))
            for year,n in info['seasons']:
                stats.locator('[data-q32="s"]').select_option(str(year))
                expect(totals).to_have_text(str(n))
            stats.locator('[data-q32="s"]').select_option('')
        assert not expect_fit(p,'Cijfers met historie')['clipped']
        click(p,'go15:Trainer:Loopbaan')
        spells=p.locator('.staff32[data-tab32="Loopbaan"] .deal32')
        expect(spells).to_have_count(len(info['periods']))
        for i,name in enumerate(reversed(info['periods'])):
            expect(spells.nth(i)).to_contain_text(name)
        assert not expect_fit(p,'Werkgevers na inladen')['clipped']
        click(p,'go15:Trainer:Vermogen')
        value=f"{round(info['cash']*1000):,}".replace(',','.')
        expect(p.locator('.privateHead10 + b')).to_contain_text(value)
        print('OK',info['seed'],'offline totaalcijfers, seizoensfilters, werkgevers en saldo',flush=True)

if __name__=='__main__':
    parser=ArgumentParser()
    parser.add_argument('snapshots',type=Path,nargs='+')
    parser.add_argument('--export',type=Path,help='Load the verified backup directly')
    args=parser.parse_args()
    with TemporaryDirectory(dir=DIST) as temp,sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=which('google-chrome') or which('chromium'))
        try:
            for src in args.snapshots:
                check(browser,src,Path(temp),args.export)
        finally:
            browser.close()
