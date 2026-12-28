"""Controleer de archiefcorrectie op een bestaande vrije carrière vóór de inschrijving van S5."""
from argparse import ArgumentParser
from hashlib import sha256
import json
from pathlib import Path
from shutil import which
from subprocess import run
from tempfile import TemporaryDirectory
from time import monotonic
from playwright.sync_api import sync_playwright
from coach_upgrade import install, click, export, ZIP, DIST

# v8.gz is een vertrouwde controlekopie van de simulator, geen publiek importformaat.
PREPARE = """
import {readFileSync,writeFileSync} from 'node:fs';
import {deserialize} from 'node:v8';
import {gunzipSync,gzipSync} from 'node:zlib';
import assert from 'node:assert/strict';
const {w,seed,half,build}=deserialize(gunzipSync(readFileSync(process.argv[1])));
assert(w.unemployed20&&w.year>=5&&w.history.length>=4&&w.day===17&&!w.fixtures.some(f=>f.day===17));
console.log(JSON.stringify({seed,half,build,year:w.year,day:w.day}));
writeFileSync(process.argv[2],gzipSync(JSON.stringify({format:'ssl-backup-1',w})));
"""

# De normale knop voor een vrije trainer gaat zeven dagen verder. Beperk
# alleen het eindmoment van de opdracht, zonder de wereld of de uitslag
# van de inschrijving te vervangen. Er wordt geen wedstrijd gesimuleerd.
ONE_DAY = """() => {
 const send=Worker.prototype.postMessage;
 Worker.prototype.postMessage=function(data,...args){
  if(data?.job==='advance'){
    data.options={until:17,stop:false};
    window.limitSet=true;
  }
  return send.call(this,data,...args);
 };
}"""


def snapshot(page, target, day):
    w = export(page, target)
    assert w['day'] == day and not any(f.get('sc') for f in w['fixtures'])
    assert (w.get('registered42') == w['year']) == (day == 18)
    h = w['history'][0]
    rows = {k: (w['teams'][k]['division'], w['teams'][k].get('pending22', False),
                a.get('next'), a.get('admitted42')) for k, a in h['clubs'].items()}
    # Oudere jaren en verslagen mogen niet veranderen door de overdracht.
    archive = json.dumps([w['history'][1:], h['scores'], h['reports']], separators=(',', ':'))
    return rows, sha256(archive.encode()).hexdigest()


def main():
    parser = ArgumentParser()
    parser.add_argument('checkpoint', type=Path, help='bijv. de bestaande before-5-17.v8.gz met afwijzingen')
    parser.add_argument('--zip', type=Path, default=ZIP)
    args = parser.parse_args()
    start = monotonic()
    print('ZIP', sha256(args.zip.read_bytes()).hexdigest(), flush=True)
    with TemporaryDirectory(dir=DIST) as temp, sync_playwright() as pw:
        source, copy = Path(temp)/'input.gz', Path(temp)/'output.gz'
        run(['node', '--input-type=module', '-e', PREPARE, args.checkpoint, source], check=True)
        browser = pw.chromium.launch(executable_path=which('chromium') or which('google-chrome'))
        with install(browser, args.zip) as page:
            page.set_default_timeout(90000)
            with page.expect_file_chooser() as picker:
                click(page, 'import')
            picker.value.set_files(source)
            load = page.locator('.hero31 [data-act^="load:"]')
            load.click()
            before, earlier = snapshot(page, copy, 17)
            page.evaluate(ONE_DAY)
            click(page, 'freeDay20')
            assert page.evaluate('window.limitSet')
            after, archive = snapshot(page, copy, 18)
            page.reload()
            load.click()
            restored, reread = snapshot(page, copy, 18)
            changes = [k for k in before if before[k][:2] != after[k][:2]]
            print('Gewijzigde plaatsingen', len(changes), 'geen wedstrijd, seconden', round(monotonic()-start, 2))
            for k in changes:
                print(k, 'divisie, geweigerd, archiefdivisie, toegelaten', before[k], after[k], restored[k])
            assert changes and any(after[k][1] for k in changes), 'Gebruik een stand met afgewezen clubs'
            assert any(not after[k][1] for k in changes), 'Gebruik een stand met opvolgende clubs'
            assert earlier == archive == reread
            assert after == restored
            for k in changes:
                division, pending, recorded, admitted = restored[k]
                assert division == recorded and admitted is (not pending), (k, restored[k])
        browser.close()


if __name__ == '__main__':
    main()
