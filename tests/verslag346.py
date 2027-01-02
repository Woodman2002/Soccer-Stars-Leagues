"""Calendar, standings, match events and inspectable totals in the offline ZIP."""
from pathlib import Path
from shutil import which
from tempfile import TemporaryDirectory
from playwright.sync_api import sync_playwright,expect
from coach_upgrade import install,ZIP
from facilities import load,tap
from indeling49 import prepare
from wedstrijdtaal49 import fixtures

def return_to_table(browser,folder):
    prepare(ZIP,folder,2)
    with install(browser,ZIP,touch=True) as p:
        p.set_default_timeout(10000)
        p.set_viewport_size(dict(width=320,height=568))
        p.emulate_media(reduced_motion='reduce')
        load(p,folder/'begin.json')
        tap(p,'tab:Menu')
        tap(p,'go15:Competities:')
        p.locator('.stand22 tr.my22 [data-act="sport346:points"]').tap()
        box=p.locator('#sheet[open]')
        reports=box.locator('.sportDetail346 [data-act^="report:"]')
        expect(reports).to_have_count(2)
        for close in ['.return345','header .close','Escape','.sheetbody > [data-act="close"]']:
            row=reports.last
            row.evaluate('e=>e.scrollIntoView({block:"center",behavior:"instant"})')
            scroll=box.evaluate('e=>e.scrollTop')
            row.tap()
            expect(box.locator('.matchStamp49')).to_be_visible()
            if close=='Escape':
                p.keyboard.press('Escape')
            else:
                box.locator(close).tap()
            expect(reports).to_have_count(2)
            assert abs(scroll-box.evaluate('e=>e.scrollTop'))<2
            expect(row).to_be_focused()
        print('Stand → punten → duel → terug met eigen knop, kruis, Escape en Verder',flush=True)

def source(folder,match):
    from subprocess import check_output
    from json import loads
    from os import environ
    return loads(check_output(['node','--input-type=module','-e',"""
import {readFileSync} from 'node:fs';
import {engine} from './tests/bundle.mjs';
const {core_match_stats:M}=await engine();
const {w}=JSON.parse(readFileSync(process.argv[1]));
const f=w.fixtures.find(f=>f.id===process.argv[2]);
const r=f.analysis21||M.unpackReport23(f.packed23);
console.log(JSON.stringify({sides:[f.h,f.a],names:[w.teams[f.h].name,w.teams[f.a].name],
  expected:f.expected,attempts:f.stats.map(row=>row[2]),rows:r.rows,
  goalTurns:r.actions.filter(a=>a[9]>=0).map(a=>a[0])}));
""",folder/'twee.json',match],env={**environ,'SSL_SITE':str(folder)}))

def widths(p,scope):
    for width,height in [(320,568),(412,915),(1024,768)]:
        p.set_viewport_size(dict(width=width,height=height))
        p.evaluate('document.fonts.ready')
        bad=p.evaluate("""scope=>[...document.querySelectorAll('html,#sheet[open],#sheet[open] .sheetbody,'+scope)]
          .filter(e=>e.clientWidth&&e.scrollWidth>e.clientWidth+1)
          .map(e=>[e.className,e.textContent.slice(0,40),e.clientWidth,e.scrollWidth])""",scope)
        assert not bad,(width,bad[:5])
    p.set_viewport_size(dict(width=320,height=568))

def goal_maps(p,names,score):
    """A change of perspective must swap the two cards, not the colours or shot paths."""
    lab=p.locator('#sheet[open] .lab23')
    lab.locator('[data-set23="tab"][data-v="Analyse"]').tap()
    legend=lab.locator('.legend23 b')
    expect(legend).to_have_text(names)
    colors=legend.evaluate_all('els=>els.map(e=>getComputedStyle(e).color)')
    assert colors[0]!=colors[1]
    original={}
    for focus in [0,1,0]:
        lab.locator('[data-set23="view06"]').select_option(str(focus))
        for i,side in enumerate([focus,1-focus]):
            card=lab.locator('.danger06').nth(i)
            expect(card.locator('strong')).to_contain_text(('Voor','Tegen')[i]+' · '+str(score[side])+' ')
            expect(card.locator('strong span')).to_have_text(names[side])
            expect(card.locator('polyline')).to_have_count(score[side])
            if not score[side]:continue
            expect(card.locator('svg')).to_have_accessible_name('Doel steeds rechts. Laatste balcontact en richting naar het doel')
            paths=card.locator('polyline').evaluate_all("""els=>els.map(e=>[
              getComputedStyle(e).stroke,e.getAttribute('points'),e.points[e.points.length-1].x
            ])""")
            assert all(stroke==colors[side] and x>840 for stroke,points,x in paths),(side,paths,colors)
            assert paths==original.setdefault(side,paths)
    widths(p,'.goals06,.danger06,.legend23')
    lab.locator('[data-set23="tab"][data-v="Schoten"]').tap()
    expect(legend).to_have_text([names[0]+' →','← '+names[1]])
    print('Analyse → thuis, uit en terug. Clubkleuren en doelbanen kloppen voor',names,score,flush=True)

def result(browser,folder):
    info=fixtures(folder)
    data=source(folder,info['first'])
    with install(browser,ZIP,touch=True) as p:
        p.emulate_media(reduced_motion='reduce')
        load(p,folder/'twee.json')
        p.set_default_timeout(12000)
        for action in ['tab:Kalender','go15:Kalender:Agenda','agenda:past']:
            tap(p,action)
        widths(p,'.gameLine346,.game28,.gameLogo28')
        target=p.locator('.gameLine346').filter(has=p.locator('[data-act="report:'+info['first']+'"]'))
        target.locator('.gameLogo28').tap()
        box=p.locator('#sheet[open]')
        opp=next(s for s in data['sides'] if s!='c0')
        expect(box.locator('.dossier345')).to_have_attribute('data-club',opp)
        box.locator('header .close').tap()
        expect(target).to_be_visible()
        target.locator('.game28').tap()
        expect(box.locator('.fixture-pair')).to_contain_text(' – '.join(map(str,info['score'])))
        first=box.locator('.fixture-pair button').first
        first.tap()
        expect(box.locator('.dossier345')).to_have_attribute('data-club',data['sides'][0])
        box.locator('.backClub345').tap()
        expect(first).to_be_visible()
        box.locator('.fixture-pair .score346').tap()
        expect(box.locator('.allGoals49[open]')).to_be_visible()
        goals=box.locator('.ssl-goals li')
        for index,goal in enumerate(info['goals']):
            side=1-goal['side'] if goal['own'] else goal['side']
            row=next(row for row in data['rows'] if row['name']==goal['player'] and row['s']==side)
            expect(goals.nth(index).locator('.reportName346')).to_have_attribute('data-act','clubplayer345:'+row['id'])
            expect(goals.nth(index).locator('[data-set23="jump"]')).to_have_attribute('data-v',str(data['goalTurns'][index]))
        widths(p,'.ssl-goals li,.ssl-goals button,.ssl-x,.bar23,.bar23 span')
        goals.first.locator('.reportName346').tap()
        expect(box.locator('.identity344,.story26').first).to_be_visible()
        box.locator('.return345,.back26').first.tap()
        expect(box.locator('.allGoals49[open]')).to_be_visible()
        goals.first.locator('.goalTime346').tap()
        expect(box.locator('.pick23')).to_contain_text('Zet '+str(data['goalTurns'][0])+' van ')
        for side in range(2):
            xg=box.locator('.chance346').nth(side)
            expected=xg.inner_text()
            xg.tap()
            expect(box.locator('[data-set23="side"]')).to_have_value(str(side))
            expect(box.locator('[data-set23="outcome"]')).to_have_value('Met xG')
            expect(box.locator('.lab23 h4').first).to_contain_text(expected+' xG')
        box.locator('[data-set23="tab"][data-v="Overzicht"]').tap()
        attempts=box.locator('.proof346').filter(has_text='Pogingen').first
        expect(attempts.locator('.sources346')).to_have_count(0)
        attempts.locator('summary').tap()
        contributions=attempts.locator('.contribution346')
        expect(contributions.first).to_be_visible()
        widths(p,'.bar23,.sources346,.contribution346')
        for side,total in enumerate(data['attempts']):
            expect(attempts.locator('summary b').nth(side)).to_have_text(str(total))
            players=[r for r in data['rows'] if r['s']==side and r['v'].get('fires')]
            assert sum(r['v']['fires'] for r in players)==total
            for r in players:
                key=str(r['s']*100+r['i'])
                player=attempts.locator('[data-v="'+key+'"]')
                expect(player.locator('b')).to_have_text(str(r['v']['fires']))
                expect(player.locator('span')).to_have_text(r['name'])
        who=contributions.first.locator('span').inner_text()
        contributions.first.tap()
        player=box.locator('details[open][data-player346]')
        expect(player.locator('summary')).to_contain_text(who)
        key=player.get_attribute('data-player346')
        attempts=player.locator('.shotTile346').filter(has_text='Pogingen')
        count=int(attempts.locator('b').inner_text())
        attempts.tap()
        expect(box.locator('[data-set23="player"]')).to_have_value(key)
        expect(box.locator('[data-set23="outcome"]')).to_have_value('Poging')
        expect(box.locator('.line23')).to_have_count(count)
        box.locator('[data-set23="tab"][data-v="Overzicht"]').tap()
        for key in ['Controle','Terrein']:
            summary=box.locator('.proof346').filter(has_text=key).first
            summary.locator('summary').tap()
            turn=summary.locator('.sources346 button.line23').first
            number=turn.get_attribute('data-v')
            turn.tap()
            expect(box.locator('.pick23')).to_contain_text('Zet '+number+' van ')
            box.locator('[data-set23="tab"][data-v="Overzicht"]').tap()
        # If dots overlap the same physical position, every moment remains selectable.
        tab=lambda title: box.locator('[data-set23="tab"][data-v="'+title+'"]').tap()
        tab('Verloop')
        def targets(selector):
            return box.locator(selector).evaluate_all("els=>els.map(e=>e.dataset.v||e.value).filter(Boolean)")
        graph=targets('.graph23 [data-set23="jump"]')
        assert sorted(graph)==sorted(targets('select[data-set23=graph346] option'))
        for n in graph:
            tab('Verloop')
            box.locator('select[data-set23=graph346]').select_option(n)
            expect(box.locator('.pick23')).to_contain_text('Zet '+n+' van ')
        shots=targets('button.line23')
        assert shots==targets('select[data-set23=moment346] option')
        for n in shots:
            box.locator('select[data-set23=moment346]').select_option(n)
            expect(box.locator('.pick23')).to_contain_text('Zet '+n+' van ')
        print(len(graph),'grafiekpunten en',len(shots),'schotmomenten afzonderlijk bereikbaar',flush=True)
        goal_maps(p,data['names'],info['score'])
        box.locator('[data-stats49] > summary').tap()
        box.locator('[data-side49] > summary').first.tap()
        team=box.locator('.ssl-individual').first
        expect(team.locator('.reportName346').first).to_be_visible()
        widths(p,'.ssl-individual,.ssl-individual .reportName346')
        tap(p,'close')
        tap(p,'report:'+info['defaultId'])
        expect(box.locator('.reportName346,.proof346,.chance346')).to_have_count(0)
        tap(p,'close')
        tap(p,'agenda:upcoming')
        p.locator('.quick28').tap()
        centre=box.locator('.op37')
        widths(p,'.op37,.compare37,.compare37>div')
        centre.locator('[data-team37]').filter(has_text='PSV').tap()
        side=centre.locator('[data-team37][aria-pressed=true]').get_attribute('data-team37')
        centre.locator('[data-compare346="'+side+'"]').first.tap()
        reports=centre.locator('.sources37')
        expect(reports.locator('input')).to_be_checked()
        row=reports.locator('button').first
        row.tap()
        expect(box.locator('.fixture-pair')).to_contain_text(' – '.join(map(str,info['score'])))
        expect(box.locator('.fixture-pair .inlineClub345')).to_have_count(2)
        box.locator('.previewGoals49 .reportName346').first.tap()
        expect(box.locator('.identity344,.story26').first).to_be_visible()
        p.keyboard.press('Escape')
        expect(box.locator('.previewGoals49')).to_be_visible()
        p.keyboard.press('Escape')
        expect(row).to_be_focused()
        expect(reports.locator('input')).to_be_checked()
        expect(centre.locator('[data-team37][aria-pressed=true]')).to_contain_text('PSV')
        print('Analyse per 100 zetten → cijfers per duel → verslag → speler, tweemaal terug behoudt bron en ploeg.',flush=True)
        print('Agenda → club, uitslag → club/speler/goal, pogingen per speler',data['attempts'],
              'en kansmetingen, controle en terrein → zet. Reglementair resultaat zonder verzonnen details.',flush=True)

if __name__=='__main__':
    with sync_playwright() as pw,TemporaryDirectory() as work:
        browser=pw.chromium.launch(executable_path=which('chromium'))
        return_to_table(browser,Path(work))
        result(browser,Path(work))
        browser.close()
