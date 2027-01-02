"""Controleer oude dienstverbanden via de offline Pages-ZIP, ook na opnieuw laden."""
from argparse import ArgumentParser
from gzip import decompress
from json import loads
from pathlib import Path
from shutil import which
from subprocess import run
from tempfile import TemporaryDirectory
from playwright.sync_api import sync_playwright,expect
from coach_upgrade import install,DIST,ZIP,click,export
from historie49 import open_file

def prepare(path,folder):
    target=folder/'oud.json.gz'
    run(['node','--input-type=module','-e',"""
import {readFileSync,writeFileSync} from 'node:fs';
import {deserialize} from 'node:v8';
import {gunzipSync,gzipSync} from 'node:zlib';
const raw=readFileSync(process.argv[1]),saved=deserialize(raw[0]===31?gunzipSync(raw):raw);
writeFileSync(process.argv[2],gzipSync(JSON.stringify({format:'ssl-backup-1',w:saved.w??saved})));
""",path,target],check=True)
    return target

def facts(w):
    club={k:(t['boss20']['id'],t.get('assistant40',{}).get('id'),t['cash']) for k,t in w['teams'].items()}
    national={k:n['coach']['id'] for k,n in w['globe20']['nations'].items()}
    free=sorted(b['id'] for b in w['globe20']['coaches'])
    return (w['hall32']['spells'],club,national,free,w['private21']['cash'])

def trial(browser,source,folder):
    file=prepare(source,folder)
    initial=loads(decompress(file.read_bytes()))['w']
    assert 'education49' not in initial
    with install(browser,ZIP,touch=True) as page:
        page.set_default_timeout(60000)
        page.emulate_media(reduced_motion='reduce')
        open_file(page,file)
        for k in range(2):
            current=export(page,folder/'controle.gz')
            assert facts(initial)==facts(current)
            assert not current.get('education49',{}).get('people')
            if not k:
                assert page.reload().from_service_worker
                page.locator('.hero31 [data-act^="load:"]').first.tap()
                expect(page.locator('.bar15')).to_be_visible(timeout=90000)
        spells=initial['hall32']['spells']
        print(source.name,initial['year'],initial['day'],len(spells),
              sum(r.get('why')=='Ontslag' for r in spells),'ontslagen',
              sum(r.get('why')=='Einde interim' for r in spells),'afgesloten interimperiodes',flush=True)

if __name__=='__main__':
    args=ArgumentParser()
    args.add_argument('source',type=Path,nargs='+')
    with sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=which('chromium') or which('google-chrome'))
        for source in args.parse_args().source:
            with TemporaryDirectory(dir=DIST) as temp:trial(browser,source,Path(temp))
        browser.close()
