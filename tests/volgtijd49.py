"""Controleer de melding voor een vervroegde loonvraag in beide kantoren."""
import json,os,subprocess
from pathlib import Path
from tempfile import TemporaryDirectory
from zipfile import ZipFile
from shutil import which
from playwright.sync_api import sync_playwright,expect
from coach_upgrade import install,ZIP,DIST
from facilities import tap,load

def check(browser,root):
    with ZipFile(ZIP) as z:
        z.extract('world/game-worker.js',root)
    args=subprocess.check_output(['node','--input-type=module','-e',"""
import {dated,cadiz,psg} from './tests/volgtijd49.mjs';
import {engine} from './tests/bundle.mjs';
import {writeFileSync} from 'node:fs';
import {gzipSync} from 'node:zlib';
const {world_career:C}=await engine();
for(const [trainer,owner] of [[cadiz,psg],[psg,cadiz]]){
 const w=dated(trainer,owner);
 writeFileSync(process.argv[1]+'/'+trainer+'.gz',gzipSync(JSON.stringify({format:'ssl-backup-1',w})));
 console.log(JSON.stringify([trainer,w.teams[trainer].name,C.dateLabel(w)]));
}
""",str(root)],env={**os.environ,'SSL_SITE':str(root)},text=True)
    for line in args.splitlines():
        trainer,name,when=json.loads(line)
        with install(browser,ZIP,touch=True)as page:
            errors=[]
            page.on('pageerror',lambda e: errors.append(str(e)))
            page.emulate_media(reduced_motion='reduce')
            page.on('dialog',lambda dialog:dialog.accept())
            load(page,root/(trainer+'.gz'),name)
            tap(page,'tab:Overzicht')
            tap(page,'nextday')
            msg=page.locator('#sheet[open]')
            expect(msg).to_contain_text('Een bod vervalt vandaag.')
            if trainer!='c131':
                expect(msg).to_contain_text('Cádiz')
            tap(page,'openbids:counter' if trainer=='c131' else 'office42:Transfers:Tegenbod')
            card=page.locator('article.bid17:visible').filter(has_text='Adrián Álvarez')
            expect(card).to_contain_text('Reageer t/m '+when)
            txt=card.inner_text()
            assert '55.000' not in txt and '317.000' not in txt and not errors,(txt,errors)
            print(name,when,'→',txt[:200],flush=True)

if __name__=='__main__':
    with TemporaryDirectory(dir=DIST) as folder,sync_playwright()as pw:
        browser=pw.chromium.launch(executable_path=which('chromium')or which('google-chrome'))
        try:check(browser,Path(folder).resolve())
        finally:browser.close()
