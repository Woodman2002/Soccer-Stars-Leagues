"""Controleer het bedrag en de risicodag bij een vrijwillig trainingsblok."""
from pathlib import Path
from shutil import which
from subprocess import check_output
from tempfile import TemporaryDirectory
import json
from playwright.sync_api import sync_playwright,expect
from coach_upgrade import install,click,export,DIST,ZIP
from facilities import load,tap

def trial(browser,folder,risk):
    backup=folder/'training.json'
    facts=json.loads(check_output(['node','--input-type=module','-e',"""
import {engine} from './tests/bundle.mjs';
import {oudeBeginstand} from './tests/beginstand.mjs';
import {writeFileSync} from 'node:fs';
const {world_career:C,world_finance:F,world_training:T}=await engine();
const w=oudeBeginstand(23901),t=w.teams.c0;
w.day=1;t.cash=Number(process.argv[2]);
const i=t.roster.findIndex(a=>T.trainingFee(a)===9);
const q=F.payPressure44(w,t,null,{fee:9});
console.log(JSON.stringify({i,cash:t.cash,q,date:q&&C.dateLabel(w,q.day)}));
writeFileSync(process.argv[1],JSON.stringify({format:'ssl-backup-1',w}));
""",str(backup),'99.449' if risk else '200']))
    with install(browser,ZIP,touch=True) as page:
        load(page,backup)
        click(page,'tab:Menu')
        tap(page,'go15:Selectie:')
        page.locator('.rail15 [data-act="go15:Selectie:Contracten"]').tap()
        i=str(facts['i'])
        tap(page,'player:'+i+':Beheer')
        page.locator('#sheet [data-player12="Groei"]').tap()
        block=page.locator('#sheet .manage15').filter(has_text='Extra training')
        expect(block).to_contain_text('9.000')
        if risk:
            # De vaste beginstand van 5 juli 2026 bereikt op speeldag 17 het eerste tekort.
            q=facts['q']
            assert q['first']==q['day']==17 and facts['date']=='22 jul'
            assert q['without']==0 and q['peak']==q['extra']>0
            amount=f"{round(1000*q['extra']):,}".replace(',','.')
            expect(block).to_contain_text(f"Op {facts['date']} 2026 komt de club naar verwachting € {amount} tekort.")
            expect(block).to_contain_text('Zonder deze keuze kan de club die betaling wel doen.')
            expect(block).to_contain_text('Je kunt de training uitstellen')
        else:
            assert not facts['q']
            expect(block).not_to_contain_text('tekort')
        for width,height in [(320,568),(568,320),(390,844)]:
            page.set_viewport_size(dict(width=width,height=height))
            assert block.evaluate('e=>e.scrollWidth<=e.clientWidth+1')
            expect(block.locator('[data-act^="train:"]')).to_be_enabled()
        tap(page,'train:'+i)
        expect(page.locator('#sheet')).not_to_be_visible()
        tap(page,'tab:Overzicht')
        state=export(page,folder/'bewaar.gz')
        assert state['training']['club']=='c0' and state['training']['start21']==1
        assert abs(state['teams']['c0']['cash']-(facts['cash']-9))<.00001
        print('Training',risk,facts['q'],'op 320, 568 en 390 px, keuze en één boeking gecontroleerd')

if __name__=='__main__':
    with TemporaryDirectory(dir=DIST) as temp,sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=which('chromium'))
        try:
            for risk in [True,False]:trial(browser,Path(temp),risk)
        finally:
            browser.close()
