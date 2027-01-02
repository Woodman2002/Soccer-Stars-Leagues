"""Overleg met de voorzitter op de werkelijke offline pagina na lokale import."""
from pathlib import Path
from shutil import which
from tempfile import TemporaryDirectory
from subprocess import run
from playwright.sync_api import sync_playwright,expect
from facilities import DIST,ZIP,tap,export,install
from beslisagenda import layout,view

def task(browser,folder):
    run(['node','--input-type=module','-e',"""
import {engine} from './tests/bundle.mjs';
import {writeFileSync} from 'node:fs';
const {world_career:C,world_deals:D}=await engine();
const sample=C.createWorld('c0',23901);
const save=(name,w)=>writeFileSync(process.argv[1]+'/'+name+'.json',JSON.stringify({format:'ssl-backup-1',w}));
for(const p of sample.teams.c0.roster.slice(0,2))p.injuredUntil=12;
sample.teams.c0.board20.risk=.5;
sample.teams.c0.roster[1].name='Álex Kloosterman van Vleuten-de la Fontaine';
sample.teams.c0.roster[1].mood17.state=2;
save('gesprek',sample);
const old=structuredClone(sample),a=old.private21,chair=old.teams.c0.board20;
old.teams.c0.assignment.count=2;
a.promises.unshift({key:'project',year:1,until:2,value:8,club:'c0',terms:'Acht speelbeurten voor de jeugd'});
a.invite={year:1,day:0,topic:'policy',text:'Welke koers wil je met ons inslaan?'};
a.talks.unshift({year:1,day:0,club:'c0',chair:chair.name,key:'project',answer:'Tegenvoorstel',player:'',text:'We willen dit doen als je de kas bewaakt. '+D.cashPledge45});
old.news.unshift({year:1,day:0,office32:'c0',msg:'Bestuur · '+a.invite.text+' Ga naar Overleg in de bestuurskamer.'});
save('jeugdbelofte',old);
const w=structuredClone(sample),t=w.teams.c0;
w.day=w.prepared=2;D.board20(w,t,'Bestuurswissel');
writeFileSync(process.argv[1]+'/voorzitter.txt',[t.board20.name,C.dateLabel(w,2)].join('|'));
save('nieuw',w);
""",str(folder)],check=True)
    with install(browser,ZIP,touch=True) as p:
        w=view(p,folder,'gesprek')
        tap(p,'tab:Menu')
        tap(p,'go15:Bestuur:')
        board=p.locator('.chairBudget49')
        board.locator('summary').tap()
        expect(board).to_contain_text('Inkomsten volgend seizoen')
        expect(board).to_contain_text('Joey de Haan')
        print('Begroting',board.inner_text(),flush=True)
        layout(p,None,'bestuur','.chairBudget49,.scoreExplain21,.trust14,.goal15')
        tap(p,'go15:Bestuur:Overleg')
        tap(p,'career21:ask:wages')
        sheet=p.locator('#sheet')
        expect(sheet).to_contain_text('Verzoek aan de voorzitter')
        expect(sheet.locator('.chairReasons49')).to_have_count(0)
        tap(p,'career21:discuss:wages')
        print('Loonverzoek',sheet.inner_text(),flush=True)
        expect(sheet).to_contain_text('Tegenvoorstel')
        expect(sheet).to_contain_text('Weinig gewicht')
        expect(sheet).to_contain_text('minstens € 0')
        layout(p,None,'tegenbod','#sheet')
        tap(p,'career21:close:')
        tap(p,'career21:approve:wages')
        expect(sheet).to_contain_text('Akkoord')
        tap(p,'career21:close:')
        expect(p.locator('#chairPledges49')).to_be_visible()
        expect(p.locator('[data-act="career21:approve:wages"]:visible')).to_have_count(0)
        tap(p,'career21:ask:squadPlan')
        expect(sheet).to_contain_text('Vraag zonder verplichtingen')
        tap(p,'career21:discuss:squadPlan')
        expect(sheet).to_contain_text('Álex Kloosterman')
        sheet.locator('[data-act^="player:"]:visible').tap()
        expect(sheet).to_contain_text('Álex Kloosterman')
        tap(p,'close')
        tap(p,'career21:ask:goal')
        expect(sheet).to_contain_text('doelpremie')
        expect(sheet).to_contain_text('13.000')
        tap(p,'career21:discuss:goal')
        print('Doelwijziging',sheet.inner_text(),flush=True)
        expect(sheet).to_contain_text('top 3')
        expect(sheet).to_contain_text('top 2')
        tap(p,'career21:close:')
        layout(p,None,'vergadering','.chairHistory,.chairFacts,.chairTopics,.chairReasons49,.chairAnswer')
        p.locator('.chairHistory').first.locator('[data-act="go15:Bestuur:Bestuur"]').tap()
        expect(p.locator('.goal15').first).to_contain_text('Joey de Haan')
        layout(p,None,'herzien','.goal15')
        tap(p,'tab:Overzicht')
        signed=export(p,folder/'na.gz')
        assert w['teams']['c0']['cash']==signed['teams']['c0']['cash']
        a=signed['private21']
        assert len([x for x in a['promises'] if x['key']=='solvency'])==1
        assert 'considerations49' in a['talks'][0]
        assert signed['teams']['c0']['objective45']['target']==3
        assert p.reload().from_service_worker
        tap(p,'load:'+signed['id'])
        tap(p,'tab:Menu')
        tap(p,'go15:Bestuur:')
        expect(p.locator('.goal15').first).to_contain_text('13.000')
        tap(p,'go15:Bestuur:Overleg')
        expect(p.locator('.chairHistory').first).to_contain_text('Afweging van de voorzitter')
        print('Heropend met dezelfde afspraken en doelpremie',flush=True)
    with install(browser,ZIP,touch=True) as p:
        old=view(p,folder,'jeugdbelofte')
        tap(p,'go15:Inbox:')
        p.locator('.letter14').filter(has_text='Welke koers').first.tap()
        expect(p.locator('#sheet[open] .notice21')).to_contain_text('Welke koers',timeout=30000)
        tap(p,'go15:Bestuur:Overleg')
        action=p.locator('.chairAnswer').filter(has_text='Tegenvoorstel van')
        expect(action).to_have_count(1)
        expect(action).to_contain_text('minstens 8 officiële speelbeurten')
        expect(action).to_contain_text('minstens € 0')
        expect(p.locator('.chairHistory').filter(has_text='Tegenvoorstel')).to_have_count(0)
        expect(p.locator('[data-act="career21:answer:project"]')).to_contain_text('22 jaar of jonger in seizoen 1 en 2')
        pledge=p.locator('#chairPledges49 + .item15')
        expect(pledge).to_contain_text('2 van 8')
        expect(pledge).to_contain_text('leeftijd op de wedstrijddag')
        expect(pledge).not_to_contain_text('zes officiële')
        layout(p,None,'jeugdafspraak','.chairAnswer,#chairPledges49 + .item15')
        tap(p,'career21:ask:project')
        expect(p.locator('.chairRequest')).to_contain_text('eerdere afspraak blijft gelden')
        expect(p.locator('.chairRequest')).to_contain_text('minstens 8 officiële speelbeurten')
        layout(p,None,'jeugdverzoek','#sheet')
        tap(p,'close')
        tap(p,'tab:Overzicht')
        after=export(p,folder/'gelezen.gz')
        for k in ['promises','invite','talks']:
            assert old['private21'][k]==after['private21'][k]
        print('Bestaande jeugdafspraak, uitnodiging en tegenvoorstel ongewijzigd',flush=True)
    with install(browser,ZIP,touch=True) as p:
        view(p,folder,'nieuw')
        tap(p,'tab:Menu')
        tap(p,'go15:Bestuur:')
        tap(p,'go15:Bestuur:Directie')
        current,when=(folder/'voorzitter.txt').read_text().split('|')
        expect(p.locator('#app')).to_contain_text('Joey de Haan')
        expect(p.locator('#app')).to_contain_text(current)
        expect(p.locator('#app')).to_contain_text(when)
        print('Voorzitterswissel',current,when)

if __name__=='__main__':
    with TemporaryDirectory(dir=DIST) as folder,sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=which('chromium'))
        task(browser,Path(folder))
        browser.close()
