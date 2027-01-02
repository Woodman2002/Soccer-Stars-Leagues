"""Externe schoolkosten en contractredenen vanuit de ZIP."""
from argparse import ArgumentParser
from hashlib import sha256
import json
from os import environ
from pathlib import Path
from shutil import which
from subprocess import run
from tempfile import TemporaryDirectory
from zipfile import ZipFile
from playwright.sync_api import sync_playwright,expect
from coach_upgrade import install,ZIP
from facilities import tap,load
from beslisagenda import layout



def fixtures(archive,folder):
    with ZipFile(archive) as source:
        source.extract("world/game-worker.js",folder)
    run(["node","--input-type=module","-e",r"""
import {engine} from './tests/bundle.mjs';
import {writeFileSync} from 'node:fs';
const {world_abroad:B,world_career:C,world_international:I}=await engine();
const w=C.createWorld('c0',23901),s=B.employer42(w,'extESP');
const opening=s.receipts42,teaching=14;
if(B.tuition(s)!==teaching||!(opening>0))throw Error('Ongeldige openingsraming');
const save=key=>writeFileSync(process.argv[1]+'/'+key+'.json',JSON.stringify({format:'ssl-backup-1',w}));
save('opening');
w.day=172;w.finished=true;I.finishDepth12(w);B.close42(w);
const [year]=s.years42;
if(year.receipts!==opening||year.teaching!==teaching)throw Error('Afwijkende afrekening');
const balance=year.opening+year.receipts+year.proceeds-year.scouts-year.fees-year.payroll-year.teaching;
if(Math.round(balance*1000)!==Math.round(year.closing*1000))throw Error('Onjuist eindsaldo');
// Advance the external season and opening clock only. The domestic clubs
// stay identical so the same viewer checks both published statements.
w.year++;w.day=0;w.finished=false;I.depth21(w);
save('afrekening');
""",str(folder)],check=True,env={**environ,'SSL_SITE':str(folder)})


def trial(page,folder,shots,closed):
    path=folder/('afrekening.json' if closed else 'opening.json')
    # De actuele loonafspraken beïnvloeden de ontvangsten bij de start.
    # Lees de referentiewaarden vóór de gewone import uit de testcarrière.
    team=json.loads(path.read_text())['w']['globe20']['nations']['nESP']['employer42']
    load(page,path)
    page.set_viewport_size(dict(width=390,height=844))
    page.set_default_timeout(45000)
    ident='p1s636f3-0'
    target='bid:extESP:'+ident
    tap(page,'tab:Menu')
    tap(page,'go15:Transfers:')
    tap(page,'dealview:international')
    page.locator('#markettext').fill('Carlos Gil')
    tap(page,'findmarket')
    tap(page,target)
    card=page.locator('#sheet .foreignBook')
    expect(card.locator('summary')).to_contain_text('Clubbeleid · Spanje')
    card.locator('summary').tap()
    def cash(n):
        return ('−' if n<0 else '')+'€ '+f'{round(abs(n)*1000):,}'.replace(',','.')
    def value(label,expected):
        row=card.locator('.stat29').filter(has=page.get_by_text(label,exact=True))
        expect(row.locator('b')).to_have_text(str(expected))
    value('Verwachte ontvangsten',cash(team['receipts42']))
    value('Jaarbudget opleiding','€ 14.000')
    expect(card).to_contain_text('Raming seizoen '+('2' if closed else '1'))
    if closed:
        expect(card).to_contain_text('Afgesloten seizoen 1')
        year,=team['years42']
        value('Ontvangsten',cash(year['receipts']))
        value('Betaald voor opleiding',cash(year['teaching']))
        value('Saldo koop en verhuur',cash(year['proceeds']))
        for label,key in [('Verlengd bij afloop','renewed'),('Vrij door geldgebrek','funds'),
                          ('Geen plek in de plannen','notNeeded'),('Speler zoekt hoger niveau','perspective'),
                          ('Geen akkoord','noDeal')]:
            value(label,year['contracts'][key])
        print('Afrekening S1',cash(year['receipts']),'· opleiding',cash(year['teaching']),
              '· eindsaldo',cash(year['closing']),'· contracten',year['contracts'],flush=True)
    else:
        expect(card).not_to_contain_text('Afgesloten seizoen')
        expect(card).not_to_contain_text('Betaald voor opleiding')
    layout(page,shots,'buitenschool-'+('slot' if closed else 'start'),'#sheet .foreignBook')
    print('12-34 · Raming S'+('2' if closed else '1'),cash(team['receipts42']),'· opleiding € 14.000',flush=True)


if __name__=='__main__':
    args=ArgumentParser()
    args.add_argument('--archive',type=Path,default=ZIP)
    args.add_argument('--shots',type=Path)
    opt=args.parse_args()
    if opt.shots:opt.shots.mkdir(exist_ok=True,parents=True)
    digest=sha256(opt.archive.read_bytes()).hexdigest()
    print('Pages-ZIP',digest,flush=True)
    with TemporaryDirectory() as temp,sync_playwright() as pw:
        fixtures(opt.archive,Path(temp))
        chromium=pw.chromium.launch(executable_path=which('chromium') or which('google-chrome'))
        try:
            for closed in [False,True]:
             with install(chromium,opt.archive,touch=True) as page:
                page.on('pageerror',lambda e:print(e,flush=True))
                try:trial(page,Path(temp),opt.shots,closed)
                except Exception:
                    if opt.shots:page.screenshot(path=opt.shots/'school-fout.png')
                    print(page.locator('body').inner_text()[:1400])
                    raise
        finally:chromium.close()
    assert digest==sha256(opt.archive.read_bytes()).hexdigest()
