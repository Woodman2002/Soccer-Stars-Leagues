"""12-38 en X-17. Een mislukte of uitgevoerde handtekening staat in de loopbaan, ook na pensioen."""
from argparse import ArgumentParser
from os import environ
from pathlib import Path
from shutil import which
from subprocess import run
from tempfile import TemporaryDirectory
from zipfile import ZipFile
from playwright.sync_api import sync_playwright
from coach_upgrade import install,ZIP,DIST
from facilities import tap
from beslisagenda import layout
from historie49 import open_file
from loopbaankaart49 import lookup


def fixtures(archive,folder):
    with ZipFile(archive) as source:
        source.extract("world/game-worker.js",folder)
    run(["node","--input-type=module","-e",r"""
import {signed,summer,bankruptcy} from './tests/voorcontractpad.mjs';
import {writeFileSync} from 'node:fs';
import {gzipSync} from 'node:zlib';
const save=(key,w)=>writeFileSync(process.argv[1]+'/'+key+'.json.gz',gzipSync(JSON.stringify({format:'ssl-backup-1',w})));
for(const tired of [true,false]){
 const {w,p}=signed(true);
 if(tired)p.fit=18;
 summer(w);save(tired?'stop':'start',w);
}
const {w,t,x}=signed(false);
writeFileSync(process.argv[1]+'/week.txt',String(Math.round(x.weekly*1000)));
bankruptcy(w,t);
save('failure',w);
const later=signed(true,'c23');
bankruptcy(later.w,later.t);
later.p.fit=18;
summer(later.w);
save('after',later.w);
const simultaneous=signed(true);
bankruptcy(simultaneous.w,simultaneous.s);
simultaneous.p.fit=18;
simultaneous.t.cash=-1e7;
summer(simultaneous.w);
save('same',simultaneous.w);
""",str(folder)],check=True,env={**environ,'SSL_SITE':str(folder)})


def check(browser,archive,folder):
    fixtures(archive,folder)
    for key,reason in [('failure','Faillissement nieuwe werkgever'),('stop','Speler met pensioen'),('start','Voorcontract uitgevoerd'),('after','Faillissement nieuwe werkgever'),('same','Speler met pensioen')]:
        with install(browser,archive,touch=True) as page:
            errors=[]
            page.on('pageerror',lambda e: errors.append(str(e)))
            page.set_default_timeout(12000)
            page.emulate_media(reduced_motion='reduce')
            open_file(page,folder/(key+'.json.gz'))
            tap(page,'tab:Menu')
            tap(page,'go15:Wereld:')
            tap(page,'go15:Wereld:Spelers')
            if key=='failure':lookup(page,'p11iec7e-1','Bradley Dupont')
            else:lookup(page,'pm5v126-7','Amadou Kalulu','Gestopt' if key in ['stop','after','same'] else '')
            assert ('Door zijn afscheid als speler' in page.locator('.story26').inner_text())==(key in ['stop','same'])
            page.locator('[data-part26="2"]').tap()
            page.locator('#part26 summary').filter(has_text='Tijdlijn').tap()
            timeline=page.locator('#part26 details').first.inner_text()
            print(key,timeline,flush=True)
            assert timeline.count('Voorcontract')==(3 if key=='same' else 2) and timeline.count(reason)==1
            if key=='same':
                assert 'Voorcontract blijft geldig' in timeline
                assert 'Faillissement nieuwe werkgever' not in timeline
            assert ('Voorcontract vervallen' in timeline)==(key!='start')
            if key=='failure':
                actual=int((folder/'week.txt').read_text())
                assert f"{actual:,}".replace(',','.') not in timeline
                assert str(actual) not in timeline
            if key=='start':
                assert 'Transfervrij' in timeline
            layout(page,None,'voorcontract-'+key,'.story26')
            assert not errors,errors


if __name__=='__main__':
    args=ArgumentParser(description=__doc__)
    args.add_argument('--zip',type=Path,default=ZIP)
    opt=args.parse_args()
    with TemporaryDirectory(dir=DIST) as temp,sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=which('chromium') or which('google-chrome'))
        try:check(browser,opt.zip,Path(temp))
        finally:browser.close()
