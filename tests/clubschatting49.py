"""Controleer het clubdossier en de oefenplanner in de geïnstalleerde, offline Pages-ZIP."""
from argparse import ArgumentParser
from pathlib import Path
from shutil import which
from subprocess import run
from tempfile import TemporaryDirectory
from playwright.sync_api import sync_playwright,expect
from coach_upgrade import install,DIST,ZIP
from facilities import tap
from historie49 import open_file
from identiteit49 import chart
from oefenplanner import tactics

def club_pages(browser,folder):
    with install(browser,ZIP,touch=True) as p:
        p.emulate_media(reduced_motion='reduce')
        open_file(p,folder/'trainer.json')
        tap(p,'tab:Menu')
        tap(p,'go15:Competities:')
        sheet=p.locator('#sheet[open]')
        for club,tier,primary,trim in [('c19',2,'#f58a31','#11151b'),('c17',2,'#f1c52d','#11151b'),
                                       ('c4',0,'#e33445','#ffffff'),('c0',0,'#e33445','#ffffff')]:
            tap(p,'tier15:'+str(tier))
            p.locator('.stand22 [data-act="clubview:'+club+'"]').first.tap()
            expect(sheet.locator('.prHead')).to_be_visible()
            colors=sheet.locator('.prClub49').evaluate("e=>['--club','--trim'].map(k=>getComputedStyle(e).getPropertyValue(k))")
            assert colors==[primary,trim],colors
            assert sheet.locator('.prTabs button').all_text_contents()==['Club','Selectie','Statistieken','Erelijst','Prestige','Financiën']
            tap(p,'clubpage:'+club+':squad')
            layout(p,'.prTabs,.prTabs button,.prHead,.clubName345,.prClub49,.roster345,.line345,.stat345,.name345,.top345')
            p.set_viewport_size(dict(width=390,height=844))
            visible=sheet.locator('.line345:visible')
            total=visible.count()
            assert total>4
            pick=lambda k:sheet.locator('[data-pick345="'+k+'"]')
            pick('first').select_option('end')
            pick('second').select_option('worth')
            end=visible.locator('[data-value345=end]')
            labels=end.evaluate_all("els=>els.map(e=>e.getAttribute('aria-label'))")
            assert len(labels)==total and all(s.startswith('Contract t/m ') for s in labels)
            if club=='c0':
                assert all('€' in s for s in visible.locator('[data-value345=worth]').all_text_contents())
            else:
                expect(sheet.locator('.top345')).to_contain_text('≈')
                expect(sheet.locator('[data-sort345=worth]')).to_have_text('Vraagprijs')
            find=sheet.locator('[data-find345]')
            sheet.locator('[data-toggle345]').tap()
            pick('age').select_option('young')
            expect(pick('age').locator('..')).to_contain_text('T/m 21 jaar')
            assert all(int(s.split(' ')[0])<=21 for s in visible.locator('.name345 small:first-of-type').all_text_contents())
            pick('age').select_option('')
            pick('filter').select_option('ending')
            assert all('2026' in s for s in end.all_text_contents())
            pick('filter').select_option('')
            sheet.locator('[data-toggle345]').tap()
            expect(visible).to_have_count(total)
            name=visible.last.locator('.name345 b').inner_text()
            find.fill('geen zoekresultaat voor deze speler')
            expect(visible).to_have_count(0)
            expect(sheet.locator('.count345')).to_contain_text('Geen spelers gevonden')
            find.fill(name.upper())
            expect(visible).to_have_count(1)
            assert visible.first.get_attribute('data-act').startswith('player:' if club=='c0' else 'bid:'+club+':')
            visible.first.tap()
            expect(sheet.locator('#sheetTitle49')).to_have_text(name)
            sheet.locator('.prBack49').tap()
            expect(pick('first')).to_have_value('end')
            expect(pick('second')).to_have_value('worth')
            expect(find).to_have_value(name.upper())
            expect(visible.first).to_be_focused()
            find.clear()
            expect(visible).to_have_count(total)
            tap(p,'clubpage:'+club+':prestige')
            expect(sheet).to_contain_text('Opbouw van de score')
            tap(p,'clubpage:'+club+':honours')
            expect(sheet).to_contain_text('Prijzenkast')
            tap(p,'close')
            print('Stand, clubkleuren, selectie, filter, profiel en terug',club,name,total,flush=True)

def fixtures(path):
    run(['node','--input-type=module','-e',"""
import {oudeBeginstand} from './tests/beginstand.mjs';
import {writeFileSync} from 'node:fs';
const w=oudeBeginstand(23901);
for(const c of ['c0','c32'])for(const p of w.teams[c].roster)p.week17=83.727;
const save=file=>writeFileSync(process.argv[1]+'/'+file+'.json',JSON.stringify({format:'ssl-backup-1',w}));
save('trainer');
w.unemployed20={year:w.year,day:w.day,boss:w.teams[w.club].boss20,rating:w.teams[w.club].manager};
save('werkloos');
""",str(path)],check=True)

def layout(p,scope):
    for w,h in [(320,568),(390,844),(844,390),(820,1180),(1440,900)]:
        p.set_viewport_size(dict(width=w,height=h))
        p.evaluate('document.fonts.ready')
        p.evaluate('new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))')
        bad=p.evaluate("""scope=>[...document.querySelectorAll('html,#sheet[open],.sort14,.sort14 button,.player14,.player14 span,.player14 strong,'+scope)]
          .filter(e=>e.clientWidth&&e.scrollWidth>e.clientWidth+1)
          .map(e=>[e.className,e.textContent.slice(0,40),e.clientWidth,e.scrollWidth])""",scope)
        assert not bad,(w,bad[:5])
    print('Vijf breedten gecontroleerd voor',scope,flush=True)

def all_teams(p):
    for width in (320,360,390,844):
        p.set_viewport_size(dict(width=width,height=660))
        lines=p.locator('.pr36 header h2').evaluate('e=>{const r=document.createRange();r.selectNodeContents(e);return r.getClientRects().length}')
        assert lines==1,(width,lines)
    p.set_viewport_size(dict(width=320,height=660))
    p.evaluate('document.fonts.ready')
    results=p.evaluate(r"""async()=>{
      const rows=[...document.querySelectorAll('.prRow')],$=s=>document.querySelector(s),bad=[];
      const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d');
      const rgb=c=>{ctx.fillStyle=c;ctx.fillRect(0,0,1,1);return [...ctx.getImageData(0,0,1,1).data].slice(0,3)};
      const l=rgb=>rgb.map(v=>v/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4).reduce((a,c,i)=>a+c*[.2126,.7152,.0722][i],0);
      const contrast=(a,b)=>(Math.max(l(a),l(b))+.05)/(Math.min(l(a),l(b))+.05);
      const all=[];
      async function click(e){
        if(!e)throw new Error('mist knop');
        e.click();await Promise.resolve();
        const deadline=Date.now()+15000;
        while(document.body.getAttribute('aria-busy')==='true'){
          if(Date.now()>deadline)throw new Error('Dossier reageert niet '+e.dataset.act);
          await new Promise(r=>setTimeout(r,1));
        }
      }
      for(const row of rows){
        const id=row.dataset.team;
        await click(row);
        await click($('#sheet [data-act="clubpage:'+id+':squad"]'));
        const g=$('.prClub49');
        if(!g||!$('.grade345'))throw new Error('mist '+id);
        const checks=['.prHead','.prTabs','.prTabs button','.prHead span','.clubName345','.list345','.line345','.grade345','.stat345','.name345'];
        const clipped=[...g.querySelectorAll(checks.join(','))].filter(e=>e.clientWidth&&e.scrollWidth>e.clientWidth+1);
        const header=getComputedStyle($('.prHead')),tab=getComputedStyle($('.prTabs .sel')),grade=getComputedStyle($('.grade345'));
        const stops=header.backgroundImage.match(/(?:rgb|color)\([^)]+\)/g);
        if(stops?.length!==2)throw new Error('Controleer achtergrond '+header.backgroundImage);
        const head=rgb(getComputedStyle($('.prHead small')).color);
        const result=[...stops.map(color=>contrast(head,rgb(color))),
          contrast(rgb(tab.color),rgb(tab.backgroundColor)),contrast(rgb(grade.color),rgb(grade.backgroundColor))];
        if(clipped.length||Math.min(...result)<4.5)bad.push([id,result,clipped.slice(0,3).map(e=>[e.className,e.textContent.slice(0,24),e.clientWidth,e.scrollWidth])]);
        all.push(result);
        await click($('#sheet .close'));
      }
      return {n:all.length,min:(all[0]||[]).map((_,i)=>Math.min(...all.map(x=>x[i]))),bad:bad.length,issues:bad.slice(0,8)}
    }""")
    print('Alle clubs op 320 px, contrast kop, actieve tab en rating',results,flush=True)
    assert results['n']==272 and not results['bad'],results
    p.set_viewport_size(dict(width=390,height=844))

def inspect(browser,folder,case,team,all_clubs=False):
    with install(browser,ZIP,touch=True) as p:
        p.emulate_media(reduced_motion='reduce')
        p.set_default_timeout(30000)
        open_file(p,folder/(case+'.json'))
        expect(p.locator('#toast')).to_be_hidden()
        chart(p)
        if all_clubs:all_teams(p)
        p.locator('.prRow[data-team="'+team+'"]').tap()
        sheet=p.locator('#sheet')
        expect(sheet).to_contain_text('≈')
        expect(sheet.locator('.fold345[open]')).to_have_count(0)
        tap(p,'clubpage:'+team+':squad')
        expect(sheet).to_contain_text('contractloon is privé')
        key='worth' if case=='werkloos' else 'salary'
        choose=sheet.locator('[data-pick345=first]')
        if case=='werkloos':expect(choose.locator('option[value=salary]')).to_have_count(0)
        choose.select_option(key)
        expect(sheet.locator('.prTabs .sel')).to_have_text('Selectie')
        expect(sheet).not_to_contain_text('83.727')
        players=sheet.locator('.line345')
        grades=players.locator('[data-value345='+key+'] strong').all_text_contents()
        assert len(grades)>4 and all(text=='–' for text in grades),grades
        assert all('€' not in row for row in players.all_inner_texts())
        names=players.locator('.name345 b').all_text_contents()
        layout(p,'.person345,.name345,.stat345,.sort345,.line345')
        sheet.locator('[data-sort345='+key+']').tap()
        assert players.locator('.name345 b').all_text_contents()==names
        sheet.locator('[data-sort345=potential]').tap()
        layout(p,'.stat345,.line345')
        name=players.first.locator('.name345 b').inner_text()
        players.first.tap()
        expect(sheet).to_contain_text(name)
        if case=='werkloos':
            expect(sheet.locator('.bio26')).to_contain_text('Schatting')
            sheet.locator('.back26').tap()
            expect(sheet.locator('[data-sort345=potential]')).to_have_attribute('aria-pressed','true')
        else:
            sheet.locator('.prBack49').tap()
            expect(sheet.locator('[data-sort345=potential]')).to_have_attribute('aria-pressed','true')
            tap(p,'close')
            tactics(p)
            tap(p,'friendly')
            tap(p,'sparDay:10')
            choices=p.locator('#sparClubs [data-opp] strong').all_text_contents()
            assert len(choices)>4 and all(text=='–' or text.startswith('≈ ') and text[2:].isdigit() for text in choices),choices[:3]
            print(len(choices),'mogelijke tegenstanders op geschatte sterkte',flush=True)
        print(case,team,name,grades[0],grades[-1],flush=True)

if __name__=='__main__':
    parser=ArgumentParser()
    parser.add_argument('--alle-clubs',action='store_true',help='Controleer leesbaarheid en contrast in alle 272 startersdossiers')
    options=parser.parse_args()
    with TemporaryDirectory(dir=DIST) as tmp,sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=which('chromium') or which('google-chrome'))
        try:
            path=Path(tmp)
            fixtures(path)
            club_pages(browser,path)
            inspect(browser,path,'trainer','c32',options.alle_clubs)
            inspect(browser,path,'werkloos','c0')
        finally:browser.close()
