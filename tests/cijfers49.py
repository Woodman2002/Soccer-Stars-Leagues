"""Controleer de cijfers in de echte mobiele ZIP, na installatie zonder netwerk."""
from pathlib import Path
from argparse import ArgumentParser
import json
from os import environ
from subprocess import run
from zipfile import ZipFile
from shutil import which
from tempfile import TemporaryDirectory
from playwright.sync_api import sync_playwright,expect
from coach_upgrade import install,DIST,ZIP
from mobile import act,begin_match,match_record,pitch
from facilities import load,tap
from gzip import decompress

SIZES=[(320,568),(390,844),(844,390),(820,1180),(1440,900)]
def check(page,scope,name):
    for w,h in SIZES:
        page.set_viewport_size(dict(width=w,height=h))
        page.evaluate('document.fonts.ready')
        bad=page.evaluate("""scope=>{
          const shown=[document.documentElement,...Array.from(document.querySelectorAll(scope)).flatMap(e=>[e,...e.querySelectorAll('p,span,b,small,summary,th,td,table')])];
          return shown.filter(e=>e.clientWidth&&e.scrollWidth>e.clientWidth+1&&getComputedStyle(e).visibility!=='hidden').slice(0,6).map(e=>[e.className,e.textContent.slice(0,40),e.clientWidth,e.scrollWidth]);
        }""",scope)
        if w in {320,390}:
            page.locator(scope).first.evaluate("n=>n.scrollIntoView({block:'center',behavior:'instant'})")
            page.screenshot(path=DIST/f'cijfers-{name}-{w}.png',animations='disabled')
        assert not bad,(w,scope,bad)
    page.set_viewport_size(dict(width=390,height=844))


def career(browser,archive):
    with TemporaryDirectory(dir=DIST) as temp, install(browser,archive,touch=True) as page:
        data=json.loads(decompress((Path(__file__).parent/'beginstanden/23901.json.gz').read_bytes()))
        w=data['w']
        f=min((x for x in w['fixtures'] if x['type']=='league' and w['club'] in [x['h'],x['a']]),key=lambda x:x['day'])
        w['day']=w['prepared']=f['day']
        lineup=w['teams']['c0']['roster']
        visitors=w['teams']['c1']['roster']
        for player in visitors[4:]:
            player['suspended20']=w['day']+4
        lineup[0].update(power=98,aim=40,mass=69,stamina=69,fit=100,profile='Afmaker')
        lineup[1].update(injuredUntil=w['day']+4)
        lineup[2].update(fit=62.12345)
        lineup[3].update(fit=81.789)
        lineup[4].update(suspended20=w['day']+4)
        lineup[5].update(power=40,aim=98,mass=69,stamina=69,fit=100,profile='Regisseur')
        lineup[0]['name']='Álvaro van der Sterrenbergen-Dumont de Figueirêdo'
        path=Path(temp)/'oude-stand.json'
        path.write_text(json.dumps(data))
        page.emulate_media(reduced_motion='reduce')
        load(page,path)
        tap(page,'tab:Selectie')
        tap(page,'go15:Selectie:Ratings')
        page.locator('.sqExpand summary').filter(has_text='fitste vijf').tap()
        expect(page.locator('.sqLead .five49')).to_have_count(3)
        expect(page.locator('#toast')).to_be_hidden()
        primary=page.locator('.sqLead .five49').first
        expect(primary).to_contain_text(lineup[5]['name'])
        expect(primary).not_to_contain_text(lineup[1]['name'])
        expect(primary).not_to_contain_text(lineup[4]['name'])
        clock=primary.locator('span').inner_text().split('ploegklok ')[-1]
        print('Basis, fitste vijf, vaste rating',page.locator('.five49').all_inner_texts(),flush=True)
        for i,v,a in [(0,'161%',188),(5,'55%',1256)]:
            row=page.locator(f'[data-act="player:{i}"].sqBody')
            expect(row).to_contain_text('Bereik '+v)
            expect(row).to_contain_text(str(a)+' richtingen')
        check(page,'.sqRoom','ratings')
        tap(page,'player:0')
        panel=page.locator('.player12')
        expect(panel.locator('.playerTop12 > strong')).to_contain_text('69')
        expect(panel.locator('.abilityGrid49')).to_be_visible()
        panel.locator('summary').filter(has_text='Hoe lees ik').tap()
        expect(panel).to_contain_text('276 ÷ 4 = 69')
        panel.locator('summary').filter(has_text='Hoe telt zijn bedenktijd mee?').tap()
        expect(panel).to_contain_text('1/120 s')
        check(page,'.player12','kaart')
        tap(page,'close')
        tap(page,'go15:Selectie:Vergelijken')
        page.select_option('#plLeft',lineup[0]['id'])
        page.select_option('#plRight',lineup[5]['id'])
        duel=page.locator('#plDuel')
        expect(duel).to_contain_text('106 procentpunt')
        expect(duel).to_contain_text('1068 richtingen')
        expect(duel).not_to_contain_text('Schotkracht nu')
        expect(duel.locator('.pairBar49')).to_have_count(8)
        expect(duel.locator('thead').first.locator('th').nth(1)).to_have_text(lineup[0]['name'])
        expect(duel.locator('thead').first.locator('th').nth(2)).to_have_text(lineup[5]['name'])
        check(page,'#plDuel thead','duel-namen')
        check(page,'#plDuel','duel')
        for area in ['#plDuel','#plClubs']:
            panel=page.locator(area)
            for fold in panel.locator('summary').all():
                fold.tap()
            expect(panel.locator('details[open]')).to_have_count(4)
            expect(panel).not_to_contain_text('undefined')
            expect(panel).not_to_contain_text('NaN')
            expect(panel.locator('details').last).to_contain_text('€')
            check(page,area,area[1:]+'-open')
            check(page,area+' details:last-child',area[1:]+'-geld')
            page.evaluate("document.documentElement.style.fontSize='200%'")
            check(page,area,area[1:]+'-groot')
            page.evaluate("document.documentElement.style.fontSize=''")
        expect(page.locator('#plClubs details').last).to_contain_text('Privé')
        page.select_option('#plRight',lineup[2]['id'])
        expect(duel).to_contain_text('Basisrating')
        expect(duel).to_contain_text('Schotkracht nu')
        expect(duel).to_contain_text('Precisie nu')
        check(page,'#plDuel','duel-moe')
        page.select_option('#plRight',lineup[0]['id'])
        assert page.locator('#plLeft').input_value()!=page.locator('#plRight').input_value()
        tap(page,'tab:Menu')
        tap(page,'go15:Tactiek:')
        tap(page,'go15:Tactiek:Opstelling')
        expect(page.locator('.out14')).to_contain_text(lineup[1]['name'])
        expect(page.locator('.out14')).to_contain_text('Geschorst')
        expect(page.locator('#starter22 [data-assignment="1"] [data-act="player:5"] span')).to_have_attribute('title',lineup[5]['name'])
        page.locator('.profile31 summary').tap()
        expect(page.locator('#focus22')).to_contain_text('ploegklok '+clock)
        check(page,'#focus22','tactiek')
        tap(page,'go15:Tactiek:Voorbereiding')
        tap(page,'prep')
        page.locator('details.match-selection summary').tap()
        expect(page.locator('#clock49')).to_contain_text(clock)
        original=page.locator('#clock49').inner_text()
        select=page.locator('select[data-slot="0"]')
        select.select_option(lineup[7]['id'])
        expect(page.locator('#clock49')).not_to_have_text(original)
        chosen=page.locator('#clock49').inner_text().split('Gekozen vijf · ')[-1]
        tap(page,'readyfive')
        page.locator('summary').filter(has_text='Spelkracht bij huidige fitheid').tap()
        expect(page.locator('#sheet')).to_contain_text(chosen)
        page.locator('summary').filter(has_text='Bereik, richting').tap()
        check(page,'.preview12','voorbereiding')
        print('Voorbereiding',original,chosen,flush=True)
        tap(page,'close')
        tap(page,'tab:Menu')
        tap(page,'go15:Scout:')
        tap(page,'go15:Scout:Tegenstander')
        page.select_option('#opp29','c1')
        tap(page,'opp29')
        expect(page.locator('.hub29')).to_contain_text('4 inzetbare spelers')
        expect(page.locator('.hub29')).to_contain_text('geschorst')
        tap(page,'bid:c1:'+visitors[4]['id'])
        expect(page.locator('#sheet .passport344 [data-act="clubview:c1"]')).to_have_text(w['teams']['c1']['name'])
        expect(page.locator('#sheet')).to_contain_text('Geschorst')
        page.locator('#sheet [data-bid-step=compare]').tap()
        expect(page.locator('#compareplayer > details')).to_have_attribute('open','')
        expect(page.locator('#comparestats')).to_contain_text('Voorstel van de staf')
        check(page,'#comparestats','scout')
        tap(page,'close')

def retired(browser,archive):
    with TemporaryDirectory(dir=DIST) as temp, install(browser,archive,touch=True) as page:
        path=Path(temp)/'carriere.json'
        with ZipFile(archive) as source:
            source.extract('world/game-worker.js',temp)
        run(['node','--input-type=module','-e',"""
import {engine} from './tests/bundle.mjs';
import {oudeBeginstand} from './tests/beginstand.mjs';
import {writeFileSync} from 'node:fs';
const {world_deals:D}=await engine();
const w=oudeBeginstand(23901),t=w.teams.c0;
for(const old of [true,false]){
 const p=t.roster.pop();
 if(old)delete p.birth;
 D.retire20(w,p,t);
}
writeFileSync(process.argv[1],JSON.stringify({format:'ssl-backup-1',w}));
""",str(path)],check=True,env={**environ,'SSL_SITE':temp})
        rows=json.loads(path.read_text())['w']['globe20']['retired'][-2:]
        load(page,path)
        tap(page,'tab:Menu')
        tap(page,'go15:Wereld:')
        tap(page,'go15:Wereld:Spelers')
        tap(page,'filter20:Gestopt')
        for i,row in enumerate(rows):
            tap(page,'story20:'+row[0])
            expect(page.locator('.bio26')).to_contain_text(row[1])
            page.locator('.passport26 summary').tap()
            passport=page.locator('.passport26')
            expect(passport).to_contain_text('Laatste werkgever')
            expect(passport).to_contain_text('PSV')
            life=json.loads(row[9])
            if i:
                expect(passport).to_contain_text('Geboren')
                expect(passport).to_contain_text(str(life['birth']['year']))
                check(page,'.passport26','gestopt')
            else:
                expect(passport).not_to_contain_text('Geboren')
            print('Archief',row[1],passport.inner_text(),flush=True)
            tap(page,'close')

def live(browser,archive):
    with install(browser,archive,touch=True) as page:
        page.set_default_timeout(10000)
        page.emulate_media(reduced_motion='reduce')
        begin_match(page,'local')
        act(page,'pause')
        act(page,'exitlive')
        expect(page.locator('.landing31')).to_be_visible()
        match_record(page,'direct')
        act(page,'resumefree')
        act(page,'lineups')
        for i in [4,5]:
            page.locator(f'[data-inspect="{i}"]').tap()
        preview=page.locator('#subdelta')
        expect(preview).to_contain_text('Deze beurt houdt zijn limiet')
        check(page,'#subdelta','wissel')
        before=preview.locator('.team49').inner_text()
        after=before.split('ploegklok ')[-1].split(' → ')[-1].split(' bij')[0]
        print('Wissel',before,flush=True)
        act(page,'swap:0')
        act(page,'pause')
        act(page,'exitlive')
        expect(page.locator('.landing31')).to_be_visible()
        saved=match_record(page)
        assert saved['on'][0][4]==5 and saved['subs'][0]==1
        limit=saved['limit21']/120
        assert ('%.2f'%limit).replace('.',',')+' s' in before
        assert page.reload().from_service_worker
        act(page,'resumefree')
        expect(page.locator('#board')).to_be_visible()
        page.touchscreen.tap(*pitch(page)(475,248))
        act(page,'profile22')
        expect(page.locator('.profile22')).to_contain_text(saved['teams'][0]['roster'][5]['name'])
        expect(page.locator('#sheet')).to_contain_text('ploegklok '+after)
        expect(page.locator('.liveStats12')).to_contain_text('Richtingen')
        check(page,'.liveStats12','wedstrijd')
        print('Hervat',saved['teams'][0]['roster'][5]['name'],after,flush=True)
        act(page,'close')
        act(page,'pause')
        act(page,'opplive')
        expect(page.locator('#sheet')).to_contain_text('De lopende beurt houdt zijn oorspronkelijke limiet.')
        expect(page.locator('#sheet')).to_contain_text(after)
        check(page,'.scoutcompare','analyse')

if __name__=='__main__':
    parser=ArgumentParser()
    parser.add_argument('archive',nargs='?',type=Path,default=ZIP)
    args=parser.parse_args()
    with sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=which('chromium') or which('google-chrome'))
        try:
            retired(browser,args.archive)
            career(browser,args.archive)
            live(browser,args.archive)
        finally:
            browser.close()
