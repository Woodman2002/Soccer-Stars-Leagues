"""Speelbare offline loopbaankaarten uit de vijfde opening van proef 68."""
import json
from pathlib import Path
import sys
from shutil import which
from tempfile import TemporaryDirectory
from subprocess import check_output
from playwright.sync_api import sync_playwright,expect
from coach_upgrade import install,DIST,ZIP
from facilities import tap
from historie49 import open_file
from cijfers49 import check

def prepare(source,dest):
    return json.loads(check_output(['node','--input-type=module','-e',"""
import {deserialize} from 'node:v8';
import {readFileSync as read,writeFileSync as write} from 'node:fs';
import {gzipSync as zip} from 'node:zlib';
import assert from 'node:assert/strict';
const {w}=deserialize(read(process.argv[1]));
assert.equal(w.seed,23901);assert.equal(w.year,5);
const rows=w.globe20.retired.map(row=>({row,l:JSON.parse(row[9])}));
const need=[rows.find(x=>x.row[0]==='pebeqnx-3'),rows.find(x=>x.row[0]==='p2s0sno-4'),
 rows.find(x=>x.l.school29&&!x.l.school29[4]&&!x.l.job29&&x.l.outside&&x.l.end26===4),
 rows.find(x=>x.l.events?.some(e=>e[2]==='Voorcontract vervallen')),
 rows.find(x=>x.l.coach26)];
assert.ok(need.every(x=>!!x));
write(process.argv[2],zip(JSON.stringify({format:'ssl-backup-1',w})));
console.log(JSON.stringify(need.map(({row,l})=>[row[0],row[1],row[3],row[4],l.end26])));
""",str(source),str(dest)],text=True))

def run(browser,source,folder):
    dest=folder/'vijfde-opening.gz'
    profiles=prepare(source,dest)
    print(profiles,flush=True)
    with install(browser,ZIP,touch=True) as page:
        errors=[]
        page.on('pageerror',lambda e: errors.append(str(e)))
        page.emulate_media(reduced_motion='reduce')
        open_file(page,dest)
        if page.locator('[data-act="tab:Wereld"]:visible').count():
            tap(page,'tab:Wereld')
        else:
            tap(page,'tab:Menu')
            tap(page,'go15:Wereld:')
        tap(page,'go15:Wereld:Spelers')
        cases=[('Gestopt','Gestopt','Gestopt · S4'),('Uit beeld','Ander werk','Na 2 seizoenen zonder contract'),
               ('Uit beeld','Na de opleiding','verliet de opleiding zonder profcontract'),
               ('Gestopt','Gestopt','ging het getekende voorcontract niet meer in'),
               ('Gestopt','Gestopt','koos hij voor het trainersvak')]
        for i,((key,name,age,peak,year),(part,kind,why)) in enumerate(zip(profiles,cases,strict=True)):
            tap(page,'filter20:'+part)
            expect(page.locator('body')).to_contain_text('geregistreerde niveau')
            page.locator('#query20').fill(name)
            tap(page,'query20')
            sel=f'[data-act="story20:{key}"]'
            link=page.locator(sel)
            expect(link).to_have_count(1)
            for txt in [name,kind,f'{age} jaar',f'Piek {peak}']:expect(link).to_contain_text(txt)
            check(page,sel,'einde-lijst-'+str(i))
            link.tap()
            header=page.locator('.bio26')
            for txt in [name,f'{age} jaar',f'S{year}']:expect(header).to_contain_text(txt)
            expect(page.locator('body')).to_contain_text(why)
            check(page,'.bio26','einde-kaart-'+str(i))
            tap(page,'close')
        assert not errors,errors

if __name__=='__main__':
    with TemporaryDirectory(dir=DIST) as temp,sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=which('chromium') or which('google-chrome'))
        try:run(browser,Path(sys.argv[1]),Path(temp))
        finally:browser.close()
