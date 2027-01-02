"""Doorloop op mobiel een uitgespeeld Nederlands seizoen en controleer de bronduels.

Gebruik de kampioensopname van tools/slotbeelden49.mjs. De trainersbaan van deze
opname is voor de test ingesteld. Verwachtingen voor clubs en uitslagen komen
uit gespeelde duels, zonder wijzigingen bij import of tijdens de jaarwisseling.
"""
from argparse import ArgumentParser
from collections import Counter
from hashlib import sha256
from pathlib import Path
from shutil import which
from playwright.sync_api import sync_playwright,expect
from coach_upgrade import install,DIST,ZIP
from facilities import tap
from spelbeheer346 import world
from terugroute49 import finish,android

ROUNDS=('Voorronde','Laatste 32','Achtste finales','Kwartfinales','Halve finales','Finale')


def score(numbers):
    return '–'.join(map(str,numbers))


def names(w,game):
    return [w['teams'][game[k]]['name'] for k in ('h','a')]


def report(p,w,f,*,club=None):
    """Het scorebord heeft de thuisploeg links, ook bij een uitzege of een return."""
    sheet=p.locator('#sheet[open]')
    pair=sheet.locator('.fixture-pair')
    expect(pair.locator('strong')).to_have_text(' – '.join(map(str,f['sc'])))
    expect(pair.locator('[data-act^="clubview:"]')).to_have_text(names(w,f))
    if f.get('aggregate'):
        expect(sheet).to_contain_text('Tweeluik '+score(f['aggregate']))
    if f.get('pens'):
        expect(sheet).to_contain_text(score(f['pens'])+' na strafschoppen')
    if f.get('resolution')=='Verlenging':
        expect(sheet).to_contain_text('Verlenging')
    if f['type']=='cup' and f['stage']==5:
        expect(sheet).to_contain_text(w['teams'][f['winner']]['name']+' wint de nationale beker')
    if club:
        pair.locator('[data-act="clubview:'+club+'"]').tap()
        expect(sheet.locator('.dossier345')).to_have_attribute('data-club',club)
        expect(sheet.locator('.clubName345 strong')).to_have_text(w['teams'][club]['name'])
        android(p)
        expect(pair.locator('[data-act^="clubview:"]')).to_have_text(names(w,f))
    assert pair.evaluate('e=>e.scrollWidth<=e.clientWidth+1')
    android(p)


def standings(p,w):
    # De kampioensopname heeft vier volledige divisies, zonder puntenaftrek.
    for tier,ids in enumerate(w['pyramid']['Nederland'][:4]):
        tap(p,'tier15:'+str(tier))
        fixtures=[f for f in w['fixtures'] if f['type']=='league' and f['code']=='Nederland/'+str(tier)]
        assert len(fixtures)==56 and all(f.get('sc') and not f.get('withdrawn22') for f in fixtures)
        table=p.locator('.pages15 .stand22 tbody')
        expect(table.locator('.tableclub')).to_have_text([w['teams'][i]['name'] for i in ids])
        for team in ids:
            games=[f for f in fixtures if team in (f['h'],f['a'])]
            totals=[f['sc'] if f['h']==team else f['sc'][::-1] for f in games]
            points=sum(3 if a>b else int(a==b) for a,b in totals)
            goals=score([sum(x) for x in zip(*totals)])
            row=table.locator('tr').filter(has=p.locator('[data-act="clubview:'+team+'"]'))
            expect(row.locator('.scoreLink346')).to_have_text([str(len(games)),goals,str(points)])
        # Van kampioen via de onderliggende veertien duels naar één verslag en retour.
        first=ids[0]
        games=[f for f in fixtures if first in (f['h'],f['a'])]
        table.locator('tr').first.locator('[data-act="sport346:points"]').tap()
        detail=p.locator('#sheet[open] .sportDetail346')
        refs=detail.locator('[data-act^="report:"]').evaluate_all('xs=>xs.map(e=>e.dataset.act)')
        assert sorted(refs)==sorted('report:'+f['id'] for f in games)
        tap(p,'report:'+games[0]['id'])
        report(p,w,games[0])
        expect(detail).to_be_visible()
        android(p)
        expect(p.locator('#sheet[open]')).to_have_count(0)
        expect(table.locator('.tableclub').first).to_have_text(w['teams'][first]['name'])
        print('Stand, divisie',tier+1,w['teams'][first]['name'],'via punten naar',games[0]['id'])
    tap(p,'tier15:0')
    awards(p,'league/Nederland/0',[f for f in w['fixtures'] if f['type']=='league' and f['code']=='Nederland/0'])


def knockouts(p,w,tab,games):
    tap(p,'go15:Competities:'+tab)
    labels=p.locator('.pages15 .fixtureRow49')
    if tab=='Beker':
        final=next(f for f in games if f['stage']==5)
        assert final['winner']==w['winners']['Nederland']
        expect(p.locator('.pages15')).to_contain_text('Winnaar · '+w['teams'][final['winner']]['name'])
        for stage,label in enumerate(ROUNDS):
            section=p.locator('.pages15 details').filter(has=p.get_by_text(label,exact=True)).last
            if not section.evaluate('e=>e.open'):
                section.locator('summary').first.tap()
            expect(section.locator('.fixtureRow49:visible')).to_have_count(sum(f['stage']==stage for f in games))
    refs=labels.locator('.scoreCard346:visible').evaluate_all('xs=>xs.map(e=>e.dataset.act)')
    assert sorted(refs)==sorted('report:'+f['id'] for f in games),(tab,refs)
    for f in games:
        action='report:'+f['id']
        button=p.locator('.pages15 [data-act="'+action+'"]')
        row=labels.filter(has=p.locator('[data-act="'+action+'"]'))
        expect(row.locator('.inlineClub345')).to_have_text(names(w,f))
        text=score(f['sc'])
        if f.get('aggregate'):text+=' · totaal '+score(f['aggregate'])
        if f.get('pens'):text+=' · '+score(f['pens'])+' ns'
        expect(button.locator('b')).to_have_text(text+(' ✓' if f.get('ko') and f.get('winner') else ''))
        button.tap()
        report(p,w,f,club=f['winner'] if f.get('aggregate') or f.get('stage')==5 else None)
        expect(p.locator('#sheet[open]')).to_have_count(0)
        expect(button).to_be_visible()
        print(tab,f['id'],*names(w,f),text)
    assert p.evaluate('document.documentElement.scrollWidth<=document.documentElement.clientWidth+1')
    if tab!='Play-offs':
        awards(p,games[0]['type']+'/Nederland',games)


def awards(p,key,fixtures):
    """Tel goals uit de wedstrijdgebeurtenissen en zeges per trainer onafhankelijk na."""
    tools=p.locator('.pages15 .contestTools346')
    star=tools.locator('.star49')
    expect(star).to_have_attribute('aria-pressed','false')
    star.tap()
    expect(star).to_have_attribute('aria-pressed','true')
    star.tap()
    expect(star).to_have_attribute('aria-pressed','false')
    tools.locator('[data-act^="hall32:"]').tap()
    sheet=p.locator('#sheet[open]')
    board=sheet.locator('[data-centre32]')
    expect(board.locator('[data-q32=k]')).to_have_value(key)
    goals=Counter(g['player'] for f in fixtures for g in f['goals'] if not g['own'])
    # Verschillende spelers kunnen dezelfde naam dragen, tel ook dan alle treffers mee.
    rows=board.locator('[data-act^="story20:"]')
    pages=board.locator('[data-q32=p]')
    actual=Counter()
    for page in range(max(1,pages.locator('option').count())):
        if page:pages.select_option(str(page))
        for name,n in rows.evaluate_all("""xs=>xs.map(e=>[
            e.firstElementChild.firstChild.textContent.split(' · ')[1],
            Number(e.lastElementChild.textContent)
        ])"""):
            actual[name]+=n
    assert actual==goals,(key,actual-goals,goals-actual)
    if pages.count():pages.select_option('0')
    first=rows.first
    leader=first.locator('span').evaluate('e=>e.firstChild.textContent.split(" · ")[1]')
    assert goals[leader]==max(goals.values())
    first.tap()
    expect(sheet).to_contain_text(leader)
    android(p)
    expect(board.locator('[data-q32=k]')).to_have_value(key)
    board.locator('[data-switch32="Winnaars"]').tap()
    expect(board).to_have_attribute('data-centre32','Winnaars')
    if key.startswith('league/'):
        expect(board).to_contain_text('Trainer van de maand')
    board.locator('[data-switch32="Trainersrecords"]').tap()
    wins=Counter(tuple(f['summary23'][0][int(f['sc'][1]>f['sc'][0])]) for f in fixtures if f['sc'][0]!=f['sc'][1])
    record=max(wins.values())
    expect(board.locator('.item15').filter(has_text='Gewonnen wedstrijden').locator('strong')).to_have_text(str(record))
    best=board.locator('[data-act^="bio32:"]').first
    name=best.locator('span').inner_text()
    assert name in [label for (id,label),count in wins.items() if count==record]
    best.tap()
    expect(sheet).to_contain_text('Trainersprofiel')
    expect(sheet).to_contain_text(name)
    android(p)
    expect(board).to_have_attribute('data-centre32','Trainersrecords')
    android(p)
    expect(board).to_have_count(0)
    print(key,'goals',sum(goals.values()),'koploper',leader,'zeges',name,record)


def dressing_room(p,w):
    tap(p,'tab:Selectie')
    tap(p,'go15:Selectie:Kleedkamer')
    cards=p.locator('.pages15 .sqCard')
    roster=w['teams'][w['club']]['roster']
    expect(cards).to_have_count(len(roster))
    for i,person in enumerate(roster):
        card=cards.filter(has=p.locator('[data-act="player:'+str(i)+':Groep"]'))
        expect(card).to_contain_text(person['name'])
        expect(card.locator('[data-act="talk20:'+person['id']+'"]')).to_be_visible()
    card=cards.first
    idx=int(card.locator('.sqBody').get_attribute('data-act').split(':')[1])
    person=roster[idx]
    mood=next(x for x in card.inner_text().splitlines() if x.endswith('/100'))
    card.locator('.sqBody').tap()
    sheet=p.locator('#sheet[open]')
    expect(sheet.locator('.passport344 > b')).to_have_text(person['name'])
    expect(sheet).to_contain_text(mood)
    android(p)
    tap(p,'talk20:'+person['id'])
    expect(sheet).to_contain_text('Persoonlijk gesprek')
    expect(sheet).to_contain_text(person['name'])
    expect(sheet).to_contain_text('Tevredenheid '+mood)
    android(p)
    expect(card).to_contain_text(person['name'])
    print('Kleedkamer',len(roster),'spelers, profiel en gesprek',person['name'],mood)


def old_games(p,w,group):
    tap(p,'tab:Overzicht')
    p.locator('.pages15 [data-act="season"]').first.tap()
    expect(p.locator('.bar15')).to_contain_text('S2',timeout=150000)
    finish(p)
    tap(p,'tab:Menu')
    tap(p,'go15:Competities:')
    tap(p,'go15:Competities:Kampioenen')
    panel=p.locator('.pages15 .contest346')
    focus=panel.locator('#archiveclub')

    def visit(team):
        tap(p,'old20:1:'+team)
        expect(focus).to_have_value(team)
        expect(panel.locator('#archiveyear')).to_have_value('1')
        expect(panel).to_contain_text('Wedstrijden · '+w['teams'][team]['name'])

    for tier,ids in enumerate(w['pyramid']['Nederland'][:4]):
        tap(p,'tier15:'+str(tier))
        winner=ids[0]
        link=panel.locator('[data-act="old20:1:'+winner+'"]')
        expect(link).to_contain_text(w['teams'][winner]['name'])
        visit(winner)
        panel.locator('.standing33 summary').tap()
        table=panel.locator('.standing33 .item15')
        assert table.evaluate_all("xs=>xs.map(e=>e.dataset.act.split(':')[2])")==ids
        android(p)
        expect(link).to_be_visible()
    final=next(f for f in group['cup'] if f['stage']==5)
    button=panel.locator('[data-act^="oldreport:"],[data-act^="archscore:"]').filter(has_text='Beker · ')
    expect(button).to_contain_text(w['teams'][final['winner']]['name'])
    expect(button).to_contain_text('Finale '+score(final['sc']))
    print('Kampioenen, vier volledige eindstanden en bewaarde bekerfinale',score(final['sc']))

    # Landen wisselen mag de Nederlandse bekerwinnaar of finale niet laten staan.
    tap(p,'tier15:0')
    for land,tiers in w['pyramid'].items():
        tap(p,'country:'+land)
        winner=tiers[0][0]
        expect(panel.locator('[data-act="old20:1:'+winner+'"]')).to_contain_text(w['teams'][winner]['name'])
        last=next(f for f in w['fixtures'] if f['type']=='cup' and f['code']==land and f['stage']==5)
        assert last['winner']==w['winners'][land]
        expect(button).to_contain_text(w['teams'][last['winner']]['name'])
        expect(button).to_contain_text('Finale '+score(last['sc']))
        button.tap()
        report(p,w,last)
        expect(button).to_be_visible()
        print('Kampioen',land,w['teams'][winner]['name'],'bekerfinale',*names(w,last),score(last['sc']))
    tap(p,'country:Nederland')
    tap(p,'go15:Competities:Play-offs')
    for f in group['playoff']:
        for team,rival in [(f['h'],f['a']),(f['a'],f['h'])]:
            line=panel.locator('[data-act="old20:1:'+team+'"]')
            expect(line).to_contain_text('Tegen '+w['teams'][rival]['name'])
            expect(line).to_contain_text('Gewonnen' if f['winner']==team else 'Verloren')
        visit(f['winner'])
        rival=f['a'] if f['winner']==f['h'] else f['h']
        panel.locator('#rival33').select_option(rival)
        row=panel.locator('.archiveGame346:visible').filter(has_text='Play-off')
        expect(row.locator('.archiveTeams346 > span')).to_have_text(names(w,f))
        expect(row.locator('.archiveScore346 b')).to_have_text(score(f['sc']))
        row.tap()
        report(p,w,f)
        expect(focus).to_have_value(f['winner'])
        expect(panel.locator('#rival33')).to_have_value(rival)
        expect(row).to_be_visible()
        android(p)
        expect(panel).to_contain_text('Play-offs van seizoen 1')
        print('Historie',f['id'],*names(w,f),score(f['sc']),'via winnaar en gefilterde tegenstander')
    assert p.evaluate('document.documentElement.scrollWidth<=document.documentElement.clientWidth+1')


def run(p,save):
    w=world(save)
    group={k:[f for f in w['fixtures'] if f['type']==k and f['code']=='Nederland'] for k in ('playoff','wait','cup')}
    assert [len(g) for g in group.values()]==[4,2,33]
    p.set_viewport_size(dict(width=320,height=700))
    p.emulate_media(reduced_motion='reduce')
    p.set_default_timeout(12000)
    with p.expect_file_chooser() as picker:
        tap(p,'import')
    picker.value.set_files(save)
    p.locator('.hero31 [data-act^="load:"]').first.tap(timeout=130000)
    expect(p.locator('.bar15')).to_contain_text(w['teams'][w['club']]['name'],timeout=120000)
    tap(p,'tab:Menu')
    tap(p,'go15:Competities:')
    standings(p,w)
    for k,tab in [('playoff','Play-offs'),('wait','Wachtkamer'),('cup','Beker')]:
        knockouts(p,w,tab,group[k])
    dressing_room(p,w)
    p.set_viewport_size(dict(width=390,height=844))
    old_games(p,w,group)


if __name__=='__main__':
    args=ArgumentParser()
    args.add_argument('--archive',type=Path,default=ZIP)
    args.add_argument('--champion',type=Path,default=DIST/'champion.json.gz')
    opt=args.parse_args()
    print('SHA-256 ZIP',sha256(opt.archive.read_bytes()).hexdigest())
    print('SHA-256 opname',sha256(opt.champion.read_bytes()).hexdigest())
    with sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=which('chromium'))
        try:
            with install(browser,opt.archive,touch=True) as page:
                run(page,opt.champion)
        finally:
            browser.close()
    print('OK offline competities, ranglijsten, beker, wachtkamer, play-offs, kampioenen, kleedkamer en historie.')
