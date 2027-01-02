"""Verkoop aan AZ met afgesproken winstaandeel, offline vanaf de uit te geven ZIP."""
from argparse import ArgumentParser
from pathlib import Path
from shutil import which
from subprocess import run
from tempfile import TemporaryDirectory
from json import loads
from playwright.sync_api import sync_playwright,expect
from coach_upgrade import install,DIST,ZIP,click,export
from verkoopruimte49 import fit

def check(browser,archive,tmp,images,prior=False):
    source=tmp/'eerste.json'
    run(['node','--input-type=module','-e',"""
import {engine} from './tests/bundle.mjs';
import {writeFileSync} from 'node:fs';
const {world_career:C,world_deals:D,world_incoming:I}=await engine();
const w=C.createWorld('c0',23901),seller=w.teams.c0,buyer=w.teams.c3,p=seller.roster.find(a=>a.id==='p11sdxwd-0');
if(process.argv[2]==='yes')p.sellOn={price:32,percent:10,club:'c2',holder:seller.id};
const deal=D.aiDeal(w,buyer,p,seller,37,0,{},37);
I.submit28(w,buyer,{seller,p,fee:37,deal,sellOn:10});
writeFileSync(process.argv[1],JSON.stringify({format:'ssl-backup-1',w}));
""",str(source),"yes" if prior else "no"],check=True)
    before=loads(source.read_text())['w']
    suffix='-eerder' if prior else ''
    with install(browser,archive,touch=True) as p:
        errors=[]
        p.on('pageerror',lambda e: errors.append(str(e)))
        p.set_default_timeout(90000)
        p.set_viewport_size(dict(width=320,height=568))
        p.emulate_media(reduced_motion='reduce')
        with p.expect_file_chooser() as picker:click(p,'import')
        picker.value.set_files(source)
        p.locator('.hero31 .primary').filter(has_text='hervatten').tap()
        expect(p.locator('.bar15')).to_contain_text('PSV',timeout=90000)
        click(p,'tab:Transfers')
        click(p,'go15:Transfers:Ontvangen')
        card=p.locator('section.panel:has(#incomingShare49)')
        share=card.locator('#incomingShare49')
        expect(share).to_have_value('10')
        expect(card).to_contain_text('10% van de doorverkoopwinst')
        expect(card.locator('.buyer49 strong')).to_have_text('€ 37.000')
        info=card.locator('#netBid14')
        if prior:
            expect(info).to_contain_text('€ 500 naar Ajax')
            expect(info).to_contain_text('netto € 36.500')
        else:
            expect(info).to_contain_text('Betaling direct na akkoord')
        expect(p.locator('#toast')).to_be_hidden(timeout=30000)
        fit(p,card,'bod'+suffix,images)
        p.set_viewport_size(dict(width=320,height=568))
        share.select_option('0')
        expect(info).to_contain_text('Zonder winstaandeel')
        expect(info).to_contain_text('€ 37.000')
        share.select_option('20')
        expect(card.locator('#netBid14')).to_contain_text('Directe transfersom €')
        expect(card.locator('#netBid14')).not_to_contain_text('€ 37.000')
        click(p,'counterincoming')
        expect(p.locator('#sheet')).to_contain_text('10% van de doorverkoopwinst')
        p.locator('#askprice').fill('37001')
        click(p,'askincoming')
        expect(p.locator('#askprice')).to_be_visible()
        expect(p.locator('#toast')).to_contain_text('hele duizenden')
        click(p,'close')
        share.select_option('10')
        click(p,'acceptincoming')
        review=p.locator('.reviewSale49')
        expect(review).to_contain_text('10%')
        expect(review).to_contain_text('€ 37.000')
        if prior:
            expect(review).to_contain_text('Naar Ajax')
            expect(review).to_contain_text('€ 500')
            expect(review).to_contain_text('€ 36.500')
        fit(p,review,'bevestiging'+suffix,images)
        click(p,'approveSale49')
        expect(p.locator('#sheet')).to_be_hidden()
        p.locator('.rail15 [data-act="go15:Transfers:Bodarchief"]').tap()
        expect(p.locator('#app')).to_contain_text('10% van de doorverkoopwinst')
        click(p,'go15:Transfers:Transacties')
        card=p.locator('.row').filter(has_text=before['incoming']['name']).first
        if prior:
            expect(card.locator('.moneyrow').filter(has_text='Winstdeel voor Ajax').locator('b')).to_have_text('€ 500')
            expect(card.locator('.moneyrow').filter(has_text='Netto-opbrengst').locator('b')).to_have_text('+€ 36.500')
        else:
            expect(card.locator('.moneyrow').filter(has_text='Transfersom').locator('b')).to_have_text('+€ 37.000')
        fit(p,card,'afrekening'+suffix,images)
        click(p,'tab:Overzicht')
        after=export(p,tmp/('na'+suffix+'.gz'),download_timeout=90000)
        player=next(x for x in after['teams']['c3']['roster'] if x['id']==before['incoming']['id'])
        assert player['sellOn']==dict(club='c0',holder='c3',price=37,percent=10)
        for club,fee in [('c0',36500 if prior else 37000),('c2',500 if prior else 0)]:
            assert round(1000*(after['teams'][club]['cash']-before['teams'][club]['cash']))==fee
        assert after['moves']==before['moves']+1
        assert after['bidLog'][0]['sellOn']==10
        assert not errors,errors
        print('AZ betaalde € 37.000.', 'PSV ontving € 36.500 en Ajax € 500.' if prior else 'Alles ging naar PSV.', 'PSV houdt 10% van de latere winst.')

if __name__=='__main__':
    args=ArgumentParser()
    args.add_argument('--archive',type=Path,default=ZIP)
    args.add_argument('--images',type=Path)
    opt=args.parse_args()
    if opt.images:
        opt.images.mkdir(parents=True,exist_ok=True)
    with TemporaryDirectory(dir=DIST) as temp,sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=which('chromium'))
        try:
            for prior in (False,True):
                check(browser,opt.archive,Path(temp),opt.images,prior)
        finally:
            browser.close()
