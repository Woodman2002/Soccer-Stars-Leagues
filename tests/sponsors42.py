"""Controle op kaartprijzen, sponsoronderhandeling, kasplanning en opslag op een offline telefoon."""
from pathlib import Path
from tempfile import TemporaryDirectory
from shutil import which
from subprocess import run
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
let w=C.createWorld('c0',23714),t=w.teams.c0;
D.payPrivate21(w,1000000,'Test');t.owner20='Privé';
D.tradeOwner21(w,t,100,D.shareQuote22(w,t,100).ask);
if(w.owner21.active!==t.id)throw Error('ownership');
writeFileSync(process.argv[1],JSON.stringify({format:'ssl-backup-1',w}));
""",str(backup)],check=True)
    with install(browser,archive,touch=True) as p:
        load(p,backup)
        click(p,'tab:Menu')
        click(p,'go15:Geld:')
        bar=p.locator('#planCash42')
        expect(bar).to_contain_text('Direct beschikbaar')
        before=bar.locator('.scenarios42 b').all_inner_texts()
        bar.locator('[data-change42]').select_option(label='Degradatie')
        assert bar.locator('.scenarios42 b').all_inner_texts()!=before
        bar.locator('[data-change42]').select_option(label='Laat het bestuur inschatten')
        assert bar.locator('.scenarios42 b').all_inner_texts()==before
        bar.locator('[data-spend42]').fill('120000')
        assert bar.locator('.scenarios42 b').all_inner_texts()!=before
        tap(p,'sponsor42:search')
        expect(p.locator('#sponsors42 article')).to_have_count(3)
        expect(p.locator('#sponsors42')).to_contain_text('vóór 23 jul')
        expect(p.locator('#toast')).to_be_hidden()
        for width,height in [(320,568),(390,844),(1024,800)]:
            p.set_viewport_size(dict(width=width,height=height))
            proposals=p.locator('.sponsorOffers')
            assert proposals.evaluate("e=>[e,...e.querySelectorAll('article,input,output,button')].every(x=>x.scrollWidth<=x.clientWidth+1)")
            if args.shots:
                p.locator('#sponsors42').evaluate("e=>e.scrollIntoView({block:'start'})")
                p.screenshot(path=args.shots/('sponsor-'+str(width)+'.png'))
        request=p.locator('#askValue-1')
        expect(request).to_contain_text('Je vraagt')
        p.locator('#askSponsor42-1').fill('0')
        expect(request).to_contain_text('heel percentage')
        expect(p.locator('[data-act="sponsor42:ask:1"]')).to_be_disabled()
        p.locator('#askSponsor42-1').fill('7')
        expect(request).to_contain_text('€')
        expect(p.locator('[data-act="sponsor42:ask:1"]')).to_be_enabled()
        price=p.locator('#askSponsor42-1').get_attribute('data-base')
        assert float(price)>0
        expected=p.evaluate("n=>new Intl.NumberFormat('nl-NL',{style:'currency',currency:'EUR'}).format(Math.round(.54*Math.round(n*1.07)*1000)).replace(/,00$/,'')",float(price))
        assert request.inner_text()=='Je vraagt '+expected+' vast.'
        p.locator('#askSponsor42-0').fill('100')
        tap(p,'sponsor42:ask:0')
        expect(p.locator('#sponsors42')).to_contain_text('Teruggetrokken')
        p.locator('summary').filter(has_text='Prijzen en sponsorcontract').first.tap()
        p.locator('#activity42').select_option('service')
        p.locator('#biz9pass').fill('42')
        p.locator('#biz9ticket').fill('98')
        expect(p.locator('.priceNotice')).to_contain_text('protest')
        high=p.locator('.commercial42').inner_text()
        p.locator('#biz9ticket').fill('5')
        expect(p.locator('.priceNotice')).to_contain_text('geen klachten')
        assert high!=p.locator('.commercial42').inner_text()
        p.locator('#biz9ticket').fill('13')
        p.locator('#fiscal42').fill('71')
        expect(p.locator('.commercial42')).to_contain_text('Saldo')
        for width,height in [(320,568),(412,915),(915,412)]:
            p.set_viewport_size(dict(width=width,height=height))
            overflow=p.locator('html,#sponsors42,.biz9-form,#planCash42,.commercial42,.scenarios42').evaluate_all(
               'rows => rows.filter(e=>e.scrollWidth>e.clientWidth+1).map(e=>[e.className,e.innerText.slice(0,100)])')
            assert not overflow,(width,overflow)
            if args.shots:
                for selector in ['#planCash42','#sponsors42','.commercial42']:
                    p.locator(selector).screenshot(path=args.shots/(selector[1:]+'-'+str(width)+'.png'))
        p.set_viewport_size(dict(width=412,height=915))
        tap(p,'business9')
        p.once('dialog',lambda d:d.accept())
        tap(p,'sponsor42:sign:2')
        expect(p.locator('#sponsors42')).to_contain_text('Vastgelegd')
        click(p,'tab:Overzicht')
        saved=export(p,folder/'na.gz')
        t=saved['teams']['c0']
        assert t['sponsor42']['signed']['id']==2 and t['fiscal42']['risk']==.71
        assert t['pricing9']['pass']==42 and t['pricing9']['activity']=='service'
        assert p.reload().from_service_worker
        p.locator('.hero31 [data-act^="load:"]').tap()
        click(p,'tab:Menu')
        click(p,'go15:Geld:')
        expect(p.locator('#sponsors42')).to_contain_text(t['sponsor42']['signed']['name'])
        print('OK offline begroting, tegenbod, sponsoring, activiteit, opslag en herladen')

if __name__=='__main__':
    parser=ArgumentParser(description=__doc__)
    parser.add_argument('--archive',type=Path,default=ZIP)
    parser.add_argument('--shots',type=Path)
    args=parser.parse_args()
    with TemporaryDirectory(dir=DIST) as temp, sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=which('google-chrome') or which('chromium'))
        try:test(browser,Path(temp),args.archive)
        finally:browser.close()
