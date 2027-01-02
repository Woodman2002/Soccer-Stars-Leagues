"""Twee externe werkgevers. Markt, dossier, rechten en offline bewaren vanuit de ZIP."""
from argparse import ArgumentParser
import re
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
const {world_abroad:B,world_career:C}=await engine();
const open=C.createWorld('c0',23901),trainer=B.employer42(open,'extGEO'),abroad=B.employer42(open,'extENG');
const junior=trainer.roster.find(p=>p.id==='p1i220zz-1');
if(!B.signYouth42(open,abroad,junior,{years:3,weekly:5.328,fee:7,role:1},trainer))
 throw Error('Geen profcontract');
writeFileSync(process.argv[1]+'/jeugd.json',JSON.stringify({format:'ssl-backup-1',w:open}));
const w=oudeBeginstand(23901),s=B.employer42(w,'extESP'),b=B.employer42(w,'extENG');
const p=s.roster.find(x=>x.id==='p1s636f3-0');
// Als jeugdspeler ongedocumenteerd. Hij heeft twee paspoorten
// en koos vóór deze huur voor de andere nationale ploeg.
p.dual49={also:'ARG',rep:'ARG'};
p.caps15=1;
w.day=11;
const share=.5,fee=B.quote42(w,s,p,b,true,share).ask;
const bid=B.submit42(w,b,s,p,{fee,share,loan:true});
if(bid.reason)throw Error(bid.reason);
w.day=bid.due;B.settle42(w);
if(!p.loan||!b.roster.includes(p))throw Error('Geen overeenkomst');
writeFileSync(process.argv[1]+'/huur.json',JSON.stringify({format:'ssl-backup-1',w}));
""",str(folder)],check=True,env={**environ,'SSL_SITE':str(folder)})


def trial(page,folder,shots):
    load(page,folder/'huur.json')
    page.set_viewport_size(dict(width=390,height=844))
    page.set_default_timeout(45000)
    ident='p1s636f3-0'
    target='bid:extENG:'+ident
    def open_player():
        tap(page,'tab:Menu')
        tap(page,'go15:Transfers:')
        tap(page,'dealview:international')
        page.locator('#markettext').fill('Carlos Gil')
        tap(page,'findmarket')
        expect(page.locator('[data-act="'+target+'"]')).to_contain_text('Verhuurd')
        tap(page,target)
        card=page.locator('#sheet .border42')
        expect(card).to_contain_text('Speelt bij Club buiten de speelbare competities · Engeland')
        expect(card).to_contain_text('Onder contract bij Club buiten de speelbare competities · Spanje')
        expect(card).to_contain_text('Verhuurd tot de seizoensafsluiting')
        for label in ('Paspoorten · Spanje en Argentinië','Nationale ploeg · Argentinië · 1 interland',
                      'Werkland · Engeland','Opleiding · Onbekend','Eerste registratie · Spanje'):
            expect(card).to_contain_text(label,timeout=2500)
        expect(card).not_to_contain_text('Opleiding · Spanje')
        expect(card.locator('.scoutSource49 b')).to_have_text('Eerste indruk')
        expect(card.locator('.scoutSource49 span')).to_have_text('Geen rapport')
        expect(card).to_contain_text(re.compile(r'Rating\s*70–75'))
        card.locator('.observed49 summary').tap()
        expect(card.locator('.observed49')).to_contain_text('Het echte niveau kan buiten de marge liggen')
        card.locator('.observed49 summary').tap()
        expect(card.locator('[data-act^="rent42:"],[data-act^="bid:"],#outerPay,#submitBorder42')).to_have_count(0)
        expect(card.locator('[data-act^="compare29:"]')).to_be_visible()
        return card
    card=open_player()
    layout(page,shots,'externe-huur','#sheet .border42')
    page.set_viewport_size(dict(width=390,height=844))
    tap(page,'story20:'+ident)
    page.locator('#sheet .passport26 summary').tap()
    expect(page.locator('#sheet .passport26')).to_contain_text('Argentinië')
    expect(page.locator('#sheet .passport26')).to_contain_text('Engeland')
    page.locator('#sheet [data-part26="2"]').tap()
    expect(page.locator('#sheet')).to_contain_text('Huur')
    tap(page,'close')
    tap(page,target)
    tap(page,'watch:extENG:'+ident)
    expect(page.locator('.wish344')).to_have_attribute('aria-pressed','true')
    tap(page,'close')
    tap(page,'tab:Overzicht')
    def check(world):
        nations=world['globe20']['nations']
        players=lambda c:[p for p in nations[c]['depth21'] if p['id']==ident]
        assert len(players('nENG'))==1 and not players('nESP')
        assert players('nENG')[0]['loan']['owner']=='extESP'
        assert len([p for p in world['watchlist'] if p['id']==ident])==1
    after=export(page,folder/'na.gz')
    check(after)
    assert page.reload().from_service_worker
    tap(page,'load:'+after['id'])
    check(export(page,folder/'hervat.gz'))
    expect(open_player()).to_contain_text('Ontvolgen')
    print('12-34 · Huur tussen externe clubs. Werkgevers, dossier, privégegevens, volgen, offline hervatten.',flush=True)


def opleiding(page,folder,shots):
    load(page,folder/'jeugd.json')
    page.set_viewport_size(dict(width=320,height=700))
    tap(page,'tab:Menu')
    tap(page,'go15:Transfers:')
    tap(page,'dealview:international')
    page.locator('#markettext').fill('Stanislav')
    tap(page,'findmarket')
    tap(page,'bid:extENG:p1i220zz-1')
    card=page.locator('#sheet .border42:has(.identity42)')
    for label in ('Paspoorten · Slowakije en Georgië','Nationale ploeg · Slowakije · 0 interlands · voorlopig',
                  'Werkland · Engeland','Opleiding · Georgië'):
        expect(card).to_contain_text(label,timeout=3500)
    expect(card.locator('.scoutSource49 b')).to_have_text('Eerste indruk')
    expect(card.locator('.scoutSource49 span')).to_have_text('Geen rapport')
    expect(card).to_contain_text(re.compile(r'Rating\s*\d+–\d+'))
    expect(card).not_to_contain_text('Eerste registratie')
    layout(page,shots,'buitenlandse-opleiding','#sheet .border42:has(.identity42)')
    print('12-23 · Georgische opleiding, Engels profcontract, dubbele nationaliteit en voorlopige landkeuze.',flush=True)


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
            with install(chromium,opt.archive,touch=True) as page:
                page.on('pageerror',lambda e:print(e,flush=True))
                try:trial(page,Path(temp),opt.shots)
                except Exception:
                    if opt.shots:page.screenshot(path=opt.shots/'huur-fout.png')
                    print(page.locator('body').inner_text()[:1400])
                    raise
            with install(chromium,opt.archive,touch=True) as page:
                opleiding(page,Path(temp),opt.shots)
        finally:chromium.close()
