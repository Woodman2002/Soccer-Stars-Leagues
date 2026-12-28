"""Opt-in voor hoofdsponsoring via het offline eigenaarsbureau. Geen kalenderstappen."""
from pathlib import Path
from tempfile import TemporaryDirectory
from subprocess import run
from shutil import which
from argparse import ArgumentParser
from playwright.sync_api import sync_playwright,expect
from coach_upgrade import install,click,export,DIST,ZIP
from facilities import load,tap

def test(browser,folder,archive):
    backup=folder/'eigenaar.json'
    run(['node','--input-type=module','-e',"""
import {engine} from './tests/bundle.mjs';
import {writeFileSync} from 'node:fs';
const {world_career:C,world_deals:D}=await engine();
const w=C.createWorld('c0',23714),t=w.teams.c0;
D.payPrivate21(w,1000000,'Test');t.owner20='Privé';
D.tradeOwner21(w,t,100,D.shareQuote22(w,t,100).ask);
if(w.owner21.active!==t.id)throw Error('ownership');
writeFileSync(process.argv[1],JSON.stringify({format:'ssl-backup-1',w}));
""",str(backup)],check=True)
    with install(browser,archive,touch=True) as page:
        load(page,backup)
        def desk():
            click(page,'tab:Menu')
            click(page,'go15:Geld:')
        desk()
        root=page.locator('#sponsors42')
        expect(root).to_contain_text('Je kiest zelf')
        tap(page,'sponsor42:search')
        page.locator('#askSponsor42-0').fill('100')
        tap(page,'sponsor42:ask:0')
        expect(root).to_contain_text('Teruggetrokken')
        tap(page,'sponsor42:delegate:c0')
        expect(root).to_contain_text('Het bestuur kiest')
        expect(root.locator('[data-act^="sponsor42:sign"]')).to_have_count(0)
        for width,height in [(320,568),(412,915),(915,412)]:
            page.set_viewport_size(dict(width=width,height=height))
            for scale in [1,2]:
                root.evaluate("""(e,z)=>{
                    for (const el of e.querySelectorAll('p,button,b')) {
                        el.dataset.orig ||= parseFloat(getComputedStyle(el).fontSize);
                        el.style.fontSize=el.dataset.orig*z+'px';
                    }
                }""",scale)
                overflowing=root.evaluate("""e=>[e,...e.querySelectorAll('p,button')].filter(k=>k.scrollWidth>k.clientWidth+1).map(k=>k.tagName)""")
                assert not overflowing,(width,scale,overflowing)
        page.set_viewport_size(dict(width=412,height=915))
        click(page,'tab:Overzicht')
        first=export(page,folder/'eerste.gz')['teams']['c0']
        assert first['policy21']['sponsorMandate'] is True
        assert first['sponsor42']['asked']=={'0':100} and 'signed' not in first['sponsor42']
        assert page.reload().from_service_worker
        page.locator('.hero31 [data-act^="load:"]').first.tap()
        desk()
        expect(root).to_contain_text('Het bestuur kiest')
        tap(page,'sponsor42:revoke:c0')
        expect(root).to_contain_text('Teruggetrokken')
        page.once('dialog',lambda d:d.accept())
        tap(page,'sponsor42:sign:2')
        expect(root).to_contain_text('Vastgelegd')
        tap(page,'sponsor42:delegate:c0')
        expect(root).to_contain_text('Het bestuur kiest vanaf volgend seizoen')
        tap(page,'sponsor42:revoke:c0')
        expect(root).to_contain_text('Je kiest zelf vanaf volgend seizoen')
        click(page,'tab:Overzicht')
        end=export(page,folder/'eind.gz')['teams']['c0']
        assert 'sponsorMandate' not in end['policy21']
        assert end['sponsor42']['signed']['id']==2 and end['sponsor42']['asked']=={'0':100}
        assert first['cash']==end['cash']
        print('OK 23714, dag 0, 0 duels. Offline overdracht, 100/200% in sponsorblok, 3 schermmaten, herladen, intrekken, zelf tekenen en contract behouden.')

if __name__=='__main__':
    args=ArgumentParser(description=__doc__)
    args.add_argument('--archive',type=Path,default=ZIP)
    opts=args.parse_args()
    with TemporaryDirectory(dir=DIST) as temp, sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=which('google-chrome') or which('chromium'))
        try:test(browser,Path(temp),opts.archive)
        finally:browser.close()
