"""Toets ook de tweede en derde ingang naar dezelfde actie op een pagina."""
from argparse import ArgumentParser
from collections import Counter
import json
from pathlib import Path
from shutil import which
from tempfile import TemporaryDirectory

from playwright.sync_api import sync_playwright
from bedieningsproef347 import move, trial
from coach_upgrade import install, ZIP
from owner_office import fixtures, import_fixture


def run(browser, folder, archive, inputs, width):
    records = [json.loads(line) for line in (inputs/'bereik.jsonl').read_text().splitlines()]
    targets = {}
    for row in records:
        if row['width'] != width:
            continue
        repeats = Counter((c['tag'],c['act']) for c in row['controls'] if not c.get('disabled'))
        for (tag,key),count in repeats.items():
            if count > 1:
                targets[row['page'],tag,key] = count
    assert targets
    failed = []
    tested = 0
    with install(browser,archive,touch=True) as page, (inputs/f'dubbel-{width}.jsonl').open('w') as log:
        page.emulate_media(reduced_motion='reduce')
        import_fixture(page,folder,'office',width)
        notices = []
        page.on('dialog',lambda a:(notices.append('dialoog'),a.dismiss()))
        page.on('download',lambda _:notices.append('bestand'))
        # De landkeuze blijft behouden bij een tabwissel. Toets de drie
        # Nederlandse ingangen vóór er via Toernooien een ander land opent.
        for route,tag,key in sorted(targets,key=lambda t:t[0]!='go15:Interlands:Selecties'):
            count = targets[route,tag,key]
            for n in range(count):
                move(page,route)
                outcome = trial(page,route,tag,key,notices,index=n)
                if not outcome or outcome[3] == 'breedte':
                    failed.append((route,key,n,outcome))
                    continue
                if key.startswith('go15:'):
                    target = key.split(':')[1:]
                    if target == ['Scout','Shortlist']:
                        target = ['Transfers','Shortlist']
                    if target[0]!=outcome[-1][0] or (target[1] and target[1]!=outcome[-1][1]):
                        failed.append((route,key,n,outcome[-1]))
                if key.startswith('focus15:') and outcome[-1] != ['Interlands','Selecties',False]:
                    failed.append((route,key,n,outcome[-1]))
                tested += 1
                print(json.dumps([*outcome,n+1],ensure_ascii=False),file=log,flush=True)
    total = sum(targets.values())
    print(width, len(targets),'groepen',tested,'van',total,'knoppen,',total-len(targets),'herhaalde ingangen',flush=True)
    assert not failed, failed


if __name__ == '__main__':
    args = ArgumentParser(description=__doc__)
    args.add_argument('folder',type=Path)
    args.add_argument('--width',type=int,nargs='+',default=[320,390])
    args.add_argument('--archive',type=Path,default=ZIP)
    opts = args.parse_args()
    with sync_playwright() as pw, TemporaryDirectory() as tmp:
        fixtures(opts.archive,Path(tmp))
        browser = pw.chromium.launch(executable_path=which('chromium'))
        try:
            for width in opts.width:
                run(browser,Path(tmp),opts.archive,opts.folder,width)
        finally:
            browser.close()
