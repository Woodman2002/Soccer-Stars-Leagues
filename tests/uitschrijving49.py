"""Aanbieden en ontbinding na gemiste inschrijving, twee rollen uit 3.0. Onafhankelijk van de historische 2.44-replay."""
import json
from argparse import ArgumentParser
from os import environ
from pathlib import Path
from shutil import which
from subprocess import run
from tempfile import TemporaryDirectory
from zipfile import ZipFile
from playwright.sync_api import sync_playwright,expect
from coach_upgrade import install,export,ZIP,DIST
from facilities import tap,load
from beslisagenda import layout



def fixtures(archive,folder):
    with ZipFile(archive) as source:
        source.extract("world/game-worker.js",folder)
    run(["node","--input-type=module","-e",r"""
import {engine} from './tests/bundle.mjs';
import {oudeBeginstand} from './tests/beginstand.mjs';
import {writeFileSync} from 'node:fs';
const {world_market:M,world_deals:D}=await engine();
for(const role of ['trainer','eigenaar']){
 const w=oudeBeginstand(23901);
 const t=w.teams[role==='trainer'?'c0':'c95'];
 if(role==='eigenaar'){
  t.owner20='Consortium';const ask=D.shareQuote22(w,t,51).ask;
  D.payPrivate21(w,ask+6500,'Loopbaan','c1');
  D.tradeOwner21(w,t,51,ask);
  if(w.owner21.active!==t.id)throw Error('Geen eigendom');
 }
 w.day=19;w.registered42=w.year;
 w.fixtures=w.fixtures.filter(f=>f.h!==t.id&&f.a!==t.id);
 t.pending22=true;t.division=4;
 t.roster=t.roster.slice(-4);
 for(const p of t.roster){
  p.contract=1;p.terms20={};p.mood17.request='Transfer';
  p.mood17.state=3;p.mood17.role=7;p.mood17.recent=Array(8).fill(0);
 }
 const p=t.roster.find(p=>M.separation.quote(w,t,p).ok);
 if(!p||!D.noFieldRisk45(w,t,p))throw Error('Geen aflopende speler');
 writeFileSync(process.argv[1]+'/'+role+'.json',JSON.stringify({format:'ssl-backup-1',w}));
 writeFileSync(process.argv[1]+'/'+role+'-info.json',JSON.stringify({i:t.roster.indexOf(p),id:p.id,club:t.id,name:p.name}));
}
""",str(folder)],check=True,env={**environ,'SSL_SITE':str(folder)})


def trial(page,folder,role,shots):
    load(page,folder/(role+'.json'))
    data=json.loads((folder/(role+'-info.json')).read_text())
    page.set_viewport_size(dict(width=390,height=844))
    page.set_default_timeout(45000)
    if role=='trainer':
        tap(page,'tab:Selectie')
        tap(page,'go15:Selectie:Contracten')
    else:
        tap(page,'tab:Menu')
        tap(page,'go15:Eigendom:')
        tap(page,'office42:Selectie:Contracten')
    who='player:'+str(data['i'])+':Beheer'
    tap(page,who)
    tap(page,'listplayer:'+data['id'])
    sheet=page.locator('#sheet')
    expect(sheet).to_contain_text('Dit seizoen speel je geen wedstrijden meer')
    expect(sheet).to_contain_text('Zijn contract loopt af')
    expect(sheet).not_to_contain_text('reglementair verliezen')
    expect(sheet).not_to_contain_text('hierdoor de inschrijving missen')
    page.locator('#listask').fill('832000')
    expect(sheet.locator('[data-act^="confirmlist:"]')).to_be_enabled()
    for width,height in [(320,568),(568,320),(390,844)]:
        page.set_viewport_size(dict(width=width,height=height))
        assert not sheet.evaluate('e=>e.scrollWidth>e.clientWidth+1')
    tap(page,'close')
    tap(page,who)
    tap(page,'proposeExit:'+data['id'])
    tap(page,'checkExit')
    detail=page.locator('#sheet .reviewSale49')
    expect(detail).to_contain_text('Dit seizoen speel je geen wedstrijden meer')
    expect(detail).not_to_contain_text('reglementaire nederlaag')
    expect(detail).to_contain_text('0 → 0')
    layout(page,shots,'geen-programma-'+role,'#sheet .reviewSale49')
    tap(page,'approveExit')
    expect(page.locator('#sheet[open]')).to_have_count(0)
    expect(page.locator('[data-act*=":Beheer"]').filter(has_text=data['name'])).to_have_count(0)
    print(role,data['name'],'· verkopen en ontbinden bij definitieve uitsluiting, geen onterechte wedstrijdwaarschuwing',flush=True)


if __name__=='__main__':
    args=ArgumentParser()
    args.add_argument('--archive',type=Path,default=ZIP)
    args.add_argument('--shots',type=Path)
    opt=args.parse_args()
    if opt.shots:opt.shots.mkdir(exist_ok=True,parents=True)
    with TemporaryDirectory(dir=DIST) as temp,sync_playwright() as pw:
        fixtures(opt.archive,Path(temp))
        chromium=pw.chromium.launch(executable_path=which('chromium') or which('google-chrome'))
        try:
            for role in ['trainer','eigenaar']:
                with install(chromium,opt.archive,touch=True) as page:
                    try:trial(page,Path(temp),role,opt.shots)
                    except Exception:
                        if opt.shots:page.screenshot(path=opt.shots/'uitschrijving-fout.png')
                        print(page.locator('body').inner_text()[:1000])
                        raise
        finally:chromium.close()
