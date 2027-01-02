"""Vergelijk een eerste profcontract van één en drie jaar vóór ondertekening."""
from pathlib import Path
from shutil import which
from subprocess import check_output
from tempfile import TemporaryDirectory
import json
from playwright.sync_api import sync_playwright,expect
from coach_upgrade import install,export,DIST,ZIP
from facilities import tap

def trial(browser,folder):
    backup=folder/'jeugd.json'
    facts=json.loads(check_output(['node','--input-type=module','-e',"""
import {engine} from './tests/bundle.mjs';
import {oudeBeginstand} from './tests/beginstand.mjs';
import {writeFileSync} from 'node:fs';
const {world_career:C,world_finance:F,talent29:T}=await engine();
const w=oudeBeginstand(23901,'c93'),t=w.teams.c93;
w.day=1;C.academy14.open(w);w.day=2;t.cash=22.01;t.licenceYear9=w.year;
const p=T.list(w,t).find(a=>a.id==='p1gdhs1u-0');
const q=y=>F.payPressure44(w,t,p,T.ask(w,t,t,p,1.424,y));
const reply=T.ask(w,t,t,p,1.424,3);
p.refusals44={'c93/3':[1.424,3,reply.role,Math.round(reply.minutes),reply.fee,reply.indication],
              'c104/1':[8.888,1,reply.role,0,200,9]};
console.log(JSON.stringify({id:p.id,name:p.name,one:q(1),three:q(3),wages:[1,2,3,4].map(y=>Math.round(T.ask(w,t,t,p,undefined,y).weekly*1000))}));
writeFileSync(process.argv[1],JSON.stringify({format:'ssl-backup-1',w}));
""",str(backup)]))
    assert facts['one'] is None and facts['three']['peak']==1.999,facts
    ident=facts['id']
    with install(browser,ZIP,touch=True) as page:
        page.set_default_timeout(20000)
        with page.expect_file_chooser() as picker:tap(page,"import")
        picker.value.set_files(backup)
        page.locator('.hero31 [data-act^="load:"]').first.tap()
        expect(page.locator(".bar15")).to_contain_text("Darmstadt")
        def open_card():
            tap(page,'tab:Menu')
            tap(page,'go15:Scout:')
            tap(page,'go15:Scout:Jeugd')
            tap(page,'academy14:inspect:'+ident)
            expect(page.locator('#sheet')).to_contain_text(facts['name'])
        open_card()
        block=page.locator('#preview29')
        send='academy14:send:'+ident
        wage=page.locator('#wage29')
        def check_quote(y):
            page.locator('#length29').select_option(str(y))
            n=facts['wages'][y-1]
            expect(page.locator('#youthAsk49')).to_contain_text(f'{n:,}'.replace(',','.'))
            expect(page.locator('#youthAsk49')).to_contain_text('24 dec '+str(2025+y))
            return n
        for y in (1,4,3,2):
            expect(wage).to_have_value(f'{check_quote(y):,}'.replace(',','.'))
        wage.fill('1')
        n=check_quote(4)
        expect(wage).to_have_value('1')
        page.locator('#useAsk49').tap()
        expect(wage).to_have_value(f'{n:,}'.replace(',','.'))
        wage.fill('1424')
        for width,height in [(320,568),(568,320),(390,844)]:
            page.set_viewport_size(dict(width=width,height=height))
            for years in ['1','3']:
                page.locator('#length29').select_option(years)
                if years=='3':
                    expect(block).to_contain_text('Op 22 jul 2026 komt de club naar verwachting')
                    expect(block).to_contain_text('1.999 tekort')
                    expect(block).not_to_contain_text('Op dag 17')
                    expect(block).to_contain_text('Hij wees bij jouw club')
                    expect(block).to_contain_text('Je voorstel lijkt erop')
                    page.locator('#wage29').fill("1499")
                    expect(block).to_contain_text('Je kunt opnieuw bieden')
                    page.locator('#wage29').fill("1424")
                else:
                    expect(block).not_to_contain_text('Op 22 jul 2026 komt de club naar verwachting')
                    expect(block).not_to_contain_text('Hij wees bij jouw club')
                    expect(block).not_to_contain_text('8.888')
                expect(page.locator('[data-act="'+send+'"]')).to_be_enabled()
                assert block.evaluate('e=>e.scrollWidth<=e.clientWidth+1')
        tap(page,send)
        expect(page.locator('#sheet')).not_to_be_visible()
        assert page.reload().from_service_worker
        page.locator('.hero31 [data-act^="load:"]').first.tap()
        open_card()
        expect(block).to_contain_text('Je voorstel ligt al bij de speler')
        expect(block).to_contain_text('Hij wees bij jouw club')
        print('Eigen weigering terug na offline laden. Advies en loonwijziging getoetst, andere club blijft privé.',flush=True)
        expect(block).not_to_contain_text('Ook je andere biedingen')
        expect(block).to_contain_text('1.999 tekort')
        page.locator('#length29').select_option('1')
        expect(block).not_to_contain_text('Op 22 jul 2026 komt de club naar verwachting')
        tap(page,send)
        expect(page.locator('#sheet')).not_to_be_visible()
        tap(page,'tab:Overzicht')
        state=export(page,folder/'na.gz')
        t=state['teams']['c93']
        def find(x):
            if isinstance(x,list):
                for v in x:yield from find(v)
            elif isinstance(x,dict):
                if x.get('id')==ident and 'race29' in x:yield x['race29']
                for v in x.values():yield from find(v)
        groups=list(find(state))
        assert t['cash']==22.01 and len(groups)==1,(t['cash'],groups)
        offers=groups[0]['offers']
        assert len(offers)==1 and offers[0]['fee']==1 and offers[0]['years']==1 and offers[0]['weekly']==1.424,offers
        print('Darmstadt · Julian Walter · 3 jaar geeft € 1.999 tekort op 22 juli 2026, 1 jaar is gedekt. Ook offline één gewijzigd bod, nog geen afschrijving.',flush=True)

if __name__=='__main__':
    with TemporaryDirectory(dir=DIST) as temp,sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=which('chromium'))
        try:trial(browser,Path(temp))
        finally:browser.close()
