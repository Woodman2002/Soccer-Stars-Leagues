"""Herstel een apart aangeleverde opening in het offline spel, via het menu."""
from argparse import ArgumentParser
import gzip
from hashlib import sha256
import json
from pathlib import Path
from shutil import which
from tempfile import TemporaryDirectory
from zipfile import ZipFile
from playwright.sync_api import sync_playwright,expect
from coach_upgrade import DIST, ZIP, install, export, click


def check_game(archive, backup, marker):
    sha=lambda b:sha256(b).hexdigest()
    proof=json.loads(marker.read_text())
    assert proof['day']==0 and proof['valid'] and proof['history']==proof['year']-1
    raw=backup.read_bytes()
    assert len(raw)==proof['exportBytes'] and sha(raw)==proof['backupHash']
    with ZipFile(archive) as z:
        for name,field in [('ui/game.js','ui'),('world/game-worker.js','build'),('world/game-round.js','round')]:
            assert sha(z.read(name))==proof[field],name
    return proof


def load_menu(p):
    p.locator('.hero31 [data-act^="load:"]').first.click(timeout=120000)
    expect(p.locator('.bar15')).to_be_visible(timeout=120000)
    expect(p.locator('body')).not_to_have_attribute('aria-busy','true',timeout=120000)


def attest(p,folder,backup):
    w=json.loads(gzip.decompress(backup.read_bytes()))['w']
    assert w['day']==0 and w['unemployed20'] and len(w['teams'])==272
    with p.expect_file_chooser() as picker:
        click(p,'import')
    picker.value.set_files(backup)
    load_menu(p)
    after=export(p,folder/'nieuw.json.gz',download_timeout=120000)
    assert w['id']!=after['id']
    changes=[k for k in sorted(w.keys()|after.keys()) if w.get(k)!=after.get(k)]
    print('Opening',w['year'],'na import en export',changes,flush=True)
    if w['year']==1 and 'externalRegistry42' not in w:
        # Op de eerste dag kan de browser het eenmalige nazicht van het externe
        # register nog uitvoeren. Geen enkele opgeslagen werknemer of club mag wijzigen.
        assert after['externalRegistry42'] is True
        assert changes==['externalRegistry42','id'] and after.keys()==w.keys()|{'externalRegistry42'}
        assert after['globe20']==w['globe20']
    else:
        assert changes==['id'] and w.keys()==after.keys()
    p.locator('[data-act=freeDay20]:visible').first.click()
    expect(p.locator('body')).not_to_have_attribute('aria-busy','true',timeout=300000)
    assert p.reload().from_service_worker
    load_menu(p)
    continued=export(p,folder/'verder.json.gz',download_timeout=120000)
    assert continued['id']==after['id'] and 0<continued['day']<=7
    for field in ('year','seed','exact','perHalf','history'):
        assert continued[field]==w[field],field
    print('Offline hervat op dag',continued['day'],'Gespeelde jaren',len(w['history']),flush=True)


if __name__=='__main__':
    args=ArgumentParser()
    args.add_argument('backup',type=Path)
    args.add_argument('marker',type=Path)
    args.add_argument('--archive',type=Path,default=ZIP)
    opt=args.parse_args()
    evidence=check_game(opt.archive,opt.backup,opt.marker)
    with TemporaryDirectory(dir=DIST) as temp,sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=which('google-chrome') or which('chromium'))
        try:
            with install(browser,opt.archive,touch=True) as page:
                page.set_default_timeout(120000)
                attest(page,Path(temp),opt.backup)
        finally:
            browser.close()
    print('OK',sha256(opt.archive.read_bytes()).hexdigest(),evidence['backupHash'])
