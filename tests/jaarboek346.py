"""Toets twee echte oude SSL-back-ups op mobiel vanuit de offline Pages-ZIP.

Geef een afgerond seizoen met eigen club en een meerjarige export met
bewaarde verslagen en prijzen. Alle verwachtingen komen uit de export,
zonder oefenwedstrijden, geforceerde uitslagen of wijzigingen aan de opslag.
"""
from argparse import ArgumentParser
from collections import Counter
from decimal import Decimal, ROUND_HALF_UP
import gzip
from hashlib import sha256
import json
from pathlib import Path
from shutil import which

from playwright.sync_api import expect, sync_playwright
from coach_upgrade import install, ZIP
from facilities import tap
from historie49 import open_file


def menu(p, group, tab=None):
    tap(p, 'tab:Menu')
    tap(p, 'go15:'+group+':')
    if tab:
        tap(p, 'go15:'+group+':'+tab)


def fixed(n, precision=2):
    return str(Decimal(n).quantize(Decimal(1).scaleb(-precision), ROUND_HALF_UP)).replace('.', ',')


def minutes(value):
    tenths = int(value+.5)
    return f'{tenths//10:,}'.replace(',', '.')+(','+str(tenths % 10) if tenths % 10 else '')


def xg(value):
    return fixed(value/1000, 3) if 0 < value < 5 or 0 < abs(1000-value) <= 5 else fixed(int(value/10+.5)/100)


def size(p, label):
    # Keuzelijsten, menubalken met eigen horizontale scroll en tabellen
    # mogen breder zijn dan hun paneel. Kaartjes en knoppen moeten passen.
    for width in (412, 320):
        p.set_viewport_size(dict(width=width, height=740))
        p.evaluate('()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))')
        scope = '#sheet[open]' if p.locator('#sheet[open]').count() else '.pages15'
        bad = p.locator(scope).evaluate("""e => [e,...e.querySelectorAll(
            '.panel, .item15, .item15 > strong, .bar23, .scoreCard346, .staff32, .tiles23, .legend23, .sheetbody, .a21-awards, .filters32, .filters23'
        )].filter(el=>el.clientWidth > 0 && el.scrollWidth > el.clientWidth+1)
        .map(el=>[el.className,el.innerText.slice(0,40),el.clientWidth,el.scrollWidth])""")
        assert not bad, (label, width, bad[:5])


def scorecards(p, games, label, own=None):
    row = p.locator('.sportStats346').first
    scores = [f['sc'][::-1] if f['a']==own else f['sc'] for f in games]
    n = len(scores)
    goals = sum(x for x, _ in scores)
    against = sum(y for _, y in scores)
    draws = sum(x==y for x, y in scores)
    total = goals + against
    expected = dict(played=str(n), goals=f'{goals} – {against}' if own else str(total), average=fixed(total/n))
    if own:
        wins = sum(x>y for x, y in scores)
        expected.update(record=f'{wins} – {draws} – {n-draws-wins}', clean=str(sum(y==0 for _, y in scores)))
    else:
        expected.update(draw=f'{draws} ({fixed(100*draws/n,1)}%)', nil=str(scores.count([0,0])))
    for key, text in expected.items():
        button = row.locator('[data-act="sport346:'+key+'"]')
        expect(button.locator('b')).to_have_text(text)
        button.tap()
        scope = p.locator('#sheet .sportDetail346')
        expect(scope).to_be_visible()
        links = scope.locator('[data-act^="report:"]').evaluate_all(
            "bs=>bs.map(b=>[b.dataset.act.slice(7),b.querySelector('strong').innerText])")
        target = {}
        for f, (x, y) in zip(games, scores):
            if key=='draw' and x!=y or key=='clean' and y or key=='nil' and x+y:
                continue
            target[str(f['id'])] = f'{x}–{y}'
        assert len(links)==len(target) and dict(links)==target, (label, key, links[:3], len(target))
        if key=='goals':
            size(p, label)
            broken = scope.locator('[data-act^="report:"] strong').evaluate_all("""nodes=>nodes.filter(el=>{
                const r=document.createRange()
                r.selectNodeContents(el)
                return r.getClientRects().length!==1
            }).map(el=>el.innerText)""")
            assert not broken, (label, broken[:5])
        tap(p, 'close')
    print(label, expected, 'met alle bronduels gecontroleerd.', flush=True)


def measured(q, year, cid, comp=None):
    rows = [r for r in q.get('life20',{}).get('detail21',[])
            if r[0]==year and r[1]==cid and (not comp or r[2]==comp)]
    def total(k):
        return sum((r[k] or 0) for r in rows)
    graded = total(3)-total(24)
    return dict(Duels=str(total(3)), Minuten=minutes(total(5)), Goals=str(total(6)),
                Gemiddeld=fixed(total(19)/graded/10) if graded else '–', Assists=str(total(7)),
                Pogingen=str(total(10)), Blokken=str(total(13)), Uitblinker=str(total(20)),
                xG=xg(total(8)) if total(3)>total(23) else '–',
                xA=xg(total(9)) if total(3)>total(23) else '–', **{'Op doel': str(total(11))})


def team_snapshot(p):
    return p.locator('#sheet .lab23').evaluate("""root=>({
        values: [...root.querySelectorAll('select[data-set23]')].map(e=>[e.dataset.set23,e.value]),
        metrics: [...root.querySelectorAll('h4,.tiles23')].map(e=>e.innerText)
    })""")


def back_to_teams(p, saved, mode):
    back = p.locator('#sheet').get_by_role('button', name='Terug naar ploegen')
    expect(back).to_be_visible()
    if mode=='knop':
        back.tap()
    elif mode=='kruis':
        p.locator('#sheet > header > .close').tap()
    else:
        p.keyboard.press('Escape')
    action = p.locator('#sheet [data-act="players23"]')
    expect(action).to_be_visible()
    result = team_snapshot(p)
    assert result==saved, (mode, saved, result)
    expect(action).to_be_focused()


def current(p, w):
    cid = w['club']
    team = w['teams'][cid]
    country, level = team['country'], team['division']
    league = country+'/'+str(level)
    games = [f for f in w['fixtures'] if f.get('sc') and f['type']!='friendly'
             and not f.get('withdrawn22') and not f.get('forfeit14')]
    own = [f for f in games if cid in [f['h'], f['a']]]
    league_games = [f for f in games if f['type']=='league' and f['code']==league]
    international = [f for f in games if f['type']=='intl' and f['code']!='Oefeninterland']
    menu(p, 'Statistieken')
    scorecards(p, own, team['name'], cid)
    tap(p, 'go15:Statistieken:Spelers')
    body = p.locator('.perf49 tbody tr')
    expect(body).to_have_count(len(team['roster']))
    for i, person in enumerate(team['roster']):
        cells = body.filter(has=p.locator('[data-act="player:'+str(i)+':Speeltijd"]'))
        target = measured(person, w['year'], cid)
        expect(cells.locator('td')).to_have_text([target[k] for k in ('Duels','Minuten','Goals','Gemiddeld')])
    p.locator('[data-perf49="Doelpunten"]').tap()
    scores = list(map(int, body.locator('[data-stat="Goals"]').all_inner_texts()))
    assert scores == sorted(scores, reverse=True)
    name = body.first.locator('button').inner_text()
    body.first.locator('button').tap()
    expect(p.locator('.passport344 > b')).to_have_text(name)
    tap(p, 'close')
    expect(body.first.locator('button')).to_have_text(name)
    p.locator('[data-cards49="1"]').tap()
    expect(p.locator('.sqCard')).to_have_count(len(team['roster']))
    expect(p.locator('.sqCard').first).to_contain_text(name)
    size(p, 'Prestaties')
    print(len(scores), 'spelers, inclusief spelers zonder clubduel', scores, flush=True)
    tap(p, 'go15:Statistieken:Competitie')
    scorecards(p, league_games, league)
    tap(p, 'go15:Statistieken:Interlands')
    scorecards(p, international, 'Officiële interlands')
    assert w['finished'] and w['pyramid'][country][level][0] == cid
    menu(p, 'Historie', 'Prijzen')
    prize = p.locator('.pages15 [data-act="clubview:'+cid+'"]')
    expect(prize).to_contain_text(team['name'])
    expect(prize).to_contain_text('Divisie '+str(level+1))
    prize.tap()
    expect(p.locator('#sheet .dossier345')).to_contain_text(team['name'])
    tap(p, 'close')
    menu(p, 'Trainer', 'Cijfers')
    tap(p, 'archive23')
    compare_teams(p, w, cid, w['year'], games)
    saved = team_snapshot(p)
    tap(p, 'players23')
    choose = p.locator('#sheet .lab23')
    choose.locator('[data-set23="season"]').select_option(str(w['year']))
    choose.locator('[data-set23="comp"]').select_option('league/'+league)
    pair = team['roster'][:2]
    totals = [measured(q, w['year'], cid, 'league/'+league) for q in pair]
    for key, person in zip(['first','second'], pair):
        choose.locator('[data-set23="'+key+'"]').select_option(person['id'])
    expect(choose.locator('.legend23 b')).to_have_text([q['name']+' · '+v['Gemiddeld'] for q, v in zip(pair, totals)])
    for key in totals[0]:
        if key=='Gemiddeld':
            continue
        row = choose.locator('.bar23').filter(has=p.get_by_text(key, exact=True))
        expect(row.locator('b')).to_have_text([v[key] for v in totals])
    size(p, 'Spelers vergelijken')
    tap(p, 'story20:'+pair[0]['id'])
    expect(p.locator('#sheet')).to_contain_text(pair[0]['name'])
    p.locator('#sheet .back26').first.tap()
    expect(choose.locator('[data-set23="comp"]')).to_have_value('league/'+league)
    print('Vergelijking competitie', [(q['name'], v) for q, v in zip(pair,totals)], flush=True)
    back_to_teams(p, saved, 'knop')
    tap(p, 'close')
    expect(p.locator('#sheet')).to_be_hidden()


def compare_teams(p, w, club, year, games):
    lab = p.locator('#sheet .lab23')
    league = next(f for f in games if f['type']=='league' and club in [f['h'], f['a']])
    opponent = league['a'] if league['h']==club else league['h']
    league_code = 'league/'+league['code']
    def set_filter(key, value):
        lab.locator('[data-set23="'+key+'"]').select_option(str(value))
    set_filter('season', year)
    set_filter('club', club)
    set_filter('compare', opponent)
    boxes = lab.locator('.tiles23')
    expect(boxes).to_have_count(2)
    for comp, venue in [('', '0'), ('', '1'), (league_code,''), ('','')]:
        set_filter('comp', comp)
        set_filter('venue', venue)
        for i, cid in enumerate([club,opponent]):
            name = w['teams'][cid]['name']
            rows = [f for f in games if cid in [f['h'],f['a']]
                    and (not comp or f['type']=='league' and f['code']==league['code'])
                    and (venue=='' or f['a' if int(venue) else 'h']==cid)]
            goals = [0,0]
            expected = [0,0]
            attempts = 0
            for f in rows:
                side = int(f['a']==cid)
                for k in range(2):
                    goals[k] += f['sc'][side^k]
                    expected[k] += f['expected'][side^k][1]
                attempts += f['stats'][side][2]
            expect(lab.locator('h4').nth(i)).to_have_text(name+' · '+str(len(rows))+' duels')
            cells = boxes.nth(i).locator('b').all_inner_texts()
            assert [cells[j] for j in [0,3,4,5]]==['–'.join(map(str,goals)),xg(expected[0]),xg(expected[1]),str(attempts)], (name, cells)
            if not comp and not venue:
                print(name, year, len(rows), 'clubduels', cells, flush=True)
    set_filter('sort','Verdediging')
    marks = [float(t.replace(',','.')) for t in lab.locator('.note23 b.mark23').all_inner_texts()[:10]]
    assert len(marks)==10 and sorted(marks)==marks
    size(p, 'Ploegen vergelijken')


def yearbook(p, w, h):
    y = h['year']
    index = next(i for i, x in enumerate(w['globe20']['yearly']) if x['year']==y)
    menu(p, 'Wereld', 'Archief')
    p.select_option('#year20', str(index))
    expect(p.locator('.pages15')).to_contain_text('Jaarboek · S'+str(y))
    def title(cid):
        return h['track32']['clubs'][cid][2] or w['teams'][cid]['name']
    for country, cid in h['champions'].items():
        summary = p.locator('.pages15 summary').filter(has_text=country+' · '+title(cid))
        expect(summary).to_have_count(1)
    finals = [(i,f) for i, f in enumerate(h['reports']) if f['type']=='euro' and f['stage']==5]
    for i, f in finals:
        game = p.locator('.pages15 [data-act="oldreport:'+str(y)+':'+str(i)+'"]').first
        expect(game).to_contain_text(title(f['h'])+' – '+title(f['a']))
        expect(game.locator('strong')).to_have_text('–'.join(map(str,f['sc'])))
        game.tap()
        expect(p.locator('#sheet .fixture-pair strong')).to_have_text(' – '.join(map(str, f['sc'])))
        tap(p, 'close')
        expect(p.locator('#year20')).to_have_value(str(index))
    country = 'Nederland'
    champ = h['champions'][country]
    summary = p.locator('.pages15 summary').filter(has_text=country+' · '+title(champ))
    summary.tap()
    body = summary.locator('..')
    expect(body.locator('.item15').last).to_contain_text(title(h['winners'][country]))
    size(p, 'Jaarboek')
    body.locator('.item15').first.tap()
    expect(p.locator('#archiveclub')).to_have_value(champ)
    expect(p.locator('#archiveyear')).to_have_value(str(y))
    prizes = p.locator('.pages15 summary').filter(has_text='Prijswinnaars').first
    prizes.tap()
    other = h['champions']['Spanje']
    award = prizes.locator('..').locator('[data-act="old20:'+str(y)+':'+other+'"]').filter(has_text='Landskampioen Spanje')
    expect(award).to_contain_text(title(other))
    award.tap()
    expect(p.locator('#archiveclub')).to_have_value(other)
    expect(p.locator('#archiveyear')).to_have_value(str(y))
    print('Jaarboek', y, len(h['champions']), 'kampioenen,', len(finals), 'Europese finales, van', title(champ), 'naar', title(other), flush=True)


def prizes(p, w, h):
    y = h['year']
    index = next(i for i, x in enumerate(w['globe20']['yearly']) if x['year']==y)
    awards = next(x for x in w['globe20']['awards'] if x['year']==y)
    menu(p, 'Wereld', 'Prijzen')
    p.select_option('#year20', str(index))
    for title, record in [('Wereldvoetballer',awards['stars'][0]), ('Talent',awards['talent']),
                          ('Beste verdediger',awards['defence']), ('Beste aanvaller',awards['attack'])]:
        link = p.locator('.a21-awards > .item15').filter(has_text=title).first
        expect(link.locator('strong')).to_have_text(record[0])
        expect(link).to_have_attribute('data-act', 'story20:'+record[2])
        expect(link).to_contain_text('S'+str(y))
    size(p, 'Onderscheidingen')
    p.locator('.a21-awards > .item15').first.tap()
    expect(p.locator('#sheet .bio26')).to_contain_text(awards['stars'][0][0])
    p.locator('#sheet [data-part26="3"]').tap()
    expect(p.locator('#part26')).to_contain_text('Wereldvoetballer')
    tap(p,'close')
    expect(p.locator('#year20')).to_have_value(str(index))
    print('Onderscheidingen', y, awards['stars'][0][0], 'en spelersloopbaan', flush=True)


def leaders(p,w):
    menu(p,'Wereld','Records')
    world = w['globe20']['records']
    cards = p.locator('.pages15 h3').evaluate_all("""nodes=>nodes.map(el=>[el.innerText,el.nextElementSibling.querySelector('span').firstChild.textContent,
        el.nextElementSibling.querySelector('strong').innerText])""")
    assert len(cards)==len([v for v in world.values() if v['value']])
    assert 'Meeste clubgoals' in [label for label,_,_ in cards]
    for key, name, n in cards:
        source = world['Meeste goals' if key=='Meeste clubgoals' else key]
        assert name==source['name'], (key,name,source)
        if key=='Duurste transfer':
            assert n.replace('€','').strip().replace('.','')==str(round(source['value']*1000)), n
        else:
            assert int(n.replace('.',''))==abs(source['value']), (key,n,source)
    size(p, 'Records')
    tap(p,'records26')
    k = 'league/Nederland/0'
    p.select_option('#scope26', k)
    # Bereken de records uit alle eigenlijke wedstrijdregistraties, inclusief
    # spelers die van club wisselden, vrij zijn of hun loopbaan beëindigden.
    g = w['globe20']
    lives = {row[0]:json.loads(row[9]) for row in g['retired'] if len(row)>9 and row[9]}
    rosters = [t['roster'] for t in w['teams'].values()]+[w['free']]
    rosters.extend(n.get('depth21',[]) for n in g['nations'].values())
    for group in rosters:
        for q in group:
            if q.get('life20'):
                lives[q['id']] = q['life20']
    totals = {}
    for who, career in lives.items():
        relevant = [row for row in career.get('detail21',[]) if row[2]==k]
        if relevant:
            totals[who] = [sum(row[i] or 0 for row in relevant) for i in [3,6,5,7,20]]
    for i, label in enumerate(['Meeste wedstrijden','Meeste doelpunten','Meeste gemeten minuten',
                               'Meeste gemeten assists','Meest gekozen als uitblinker']):
        best = max(item[i] for item in totals.values())
        cell = p.locator('.leader26').filter(has_text=label)
        if not best:
            expect(cell).to_have_count(0)
            continue
        listed = cell.locator('button[data-act^="story20:"]').evaluate_all("bs=>bs.map(b=>b.dataset.act.slice(8))")
        assert set(listed)=={pid for pid, row in totals.items() if row[i]==best}, (label, listed)
        expect(cell.locator('strong').first).to_have_text(minutes(best)+' min' if i==2 else str(best))
    size(p, 'Spelerrecords')
    first = p.locator('.leader26').filter(has_text='Meeste doelpunten').locator('button').first
    name = first.locator('span').evaluate('e=>e.firstChild.textContent')
    first.tap()
    expect(p.locator('#sheet .bio26')).to_contain_text(name)
    p.locator('#sheet .back26').first.tap()
    expect(p.locator('#scope26')).to_have_value(k)
    tap(p,'close')
    print(len(cards), 'wereldrecords,', len(totals), 'spelers in competitie, topscorer', name, flush=True)


def cabinet(p, w):
    tap(p, 'hall32::')
    pane = p.locator('#sheet .staff32')
    def pick(key, value):
        pane.locator('[data-q32="'+key+'"]').select_option(str(value))
    def top(goal_records):
        count = Counter()
        for code, month, pid, cid, n in goal_records:
            count[pid] += n
        rows = pane.locator(':scope > .item15')
        expect(rows).to_have_count(min(len(count), 25))
        ids = rows.evaluate_all("a=>a.map(e=>[e.dataset.act.slice(8),+e.querySelector('strong').innerText])")
        assert [x[1] for x in ids]==sorted(count.values(),reverse=True)[:25]
        assert all(count[pid]==n for pid,n in ids)
        return len(count), max(count.values())
    data = [h['track32'] for h in w['history']]+[w['track32']]
    expect(pane).to_contain_text('Officiële doelpunten voor club en land')
    all_goals = [x for t in data for x in t['goals']]
    print('Doelpuntenranglijst', top(all_goals), flush=True)
    pages = pane.locator('[data-q32="p"] option').count()
    pick('p', pages-1)
    expect(pane.locator(':scope > .item15').last).to_contain_text('1')
    k = 'league/Nederland/0'
    season = w['history'][0]
    pick('s', season['year'])
    pick('k', k)
    expect(pane).to_contain_text('Officiële doelpunten binnen je selectie')
    top([x for x in season['track32']['goals'] if x[0]==k])
    club = season['champions']['Nederland']
    pick('c', club)
    own = [x for x in season['track32']['goals'] if x[0]==k and x[3]==club]
    top(own)
    month = own[0][1]
    pick('m', month)
    print('Competitie, club en maand', k, club, month, top([x for x in own if x[1]==month]), flush=True)
    size(p,'Doelpunten')
    pick('m', '')
    pick('c', '')
    pane.locator('[data-switch32="Winnaars"]').tap()
    pick('k','@wereld')
    pick('type','P')
    for h in w['history']:
        y = h['year']
        pick('s',y)
        winner = next(x for x in h['track32']['prizes'] if x[0]=='@wereld' and x[1]=='P' and not x[4])
        award = pane.locator(':scope > .item15')
        expect(award).to_have_count(1)
        expect(award).to_have_attribute('data-act','story20:'+winner[2])
        expect(award).to_contain_text('S'+str(y))
        expect(award).to_contain_text(w['hall32']['names'][winner[2]])
        award.tap()
        expect(p.locator('#sheet .bio26')).to_contain_text(w['hall32']['names'][winner[2]])
        p.locator('#sheet .back26').first.tap()
        expect(pane.locator('[data-q32="s"]')).to_have_value(str(y))
    pane.locator('[data-switch32="Trainersrecords"]').tap()
    expect(pane.locator('[data-q32="k"]')).to_have_value('')
    wins = Counter()
    for season in data:
        for coach, form in season['form'].items():
            wins[coach] += sum(1 for r in form if r[2]!='friendly' and not r[10] and r[3]>r[4])
    highest = max(wins.values())
    expect(pane.locator(':scope > .item15').first.locator('strong')).to_have_text(str(highest))
    trainer = pane.locator(':scope > button.item15').first
    who = trainer.locator('span').inner_text()
    assert who in {w['hall32']['names'][pid] for pid,n in wins.items() if n==highest}
    size(p, 'Trainersrecords')
    trainer.tap()
    expect(p.locator('#sheet .coach346')).to_contain_text(who)
    p.locator('#sheet .back26').first.tap()
    pick('nation','Nederland')
    expect(pane.locator('[data-q32="nation"]')).to_have_value('Nederland')
    tap(p,'close')
    print('Winnaars per seizoen en trainersrecord', who, highest, flush=True)


def history(p,w):
    assert len(w['history'])>=2
    for season in w['history'][:2]:
        yearbook(p,w,season)
        prizes(p,w,season)
    leaders(p,w)
    cabinet(p,w)
    menu(p,'Trainer','Cijfers')
    tap(p,'archive23')
    for h in w['history'][:2]:
        club = h['champions']['Nederland']
        matches = [f for f in h['reports'] if f.get('summary23') and f['type']!='friendly' and not f.get('forfeit14')]
        for r in h['scores']:
            if len(r)>12 and not r[10] and r[12] and r[12][2] and r[5]!='friendly':
                matches.append(dict(h=r[0], a=r[1], sc=r[2:4], type=r[5], code=r[6], expected=r[12][0], stats=r[12][1]))
        compare_teams(p,w,club,h['year'],matches)
        p.select_option('#sheet [data-set23="comp"]','league/Nederland/0')
        p.select_option('#sheet [data-set23="venue"]','1')
        saved = team_snapshot(p)
        # Open vaker dan het normale analyseraster van twaalf vensters bewaart.
        for turn in range(13):
            tap(p,'players23')
            back_to_teams(p, saved, ('knop','kruis','Escape')[turn % 3])
        buttons = p.locator('#sheet .lab23')
        rival = buttons.locator('[data-set23="compare"]').input_value()
        after = saved['metrics'][1]
        buttons.locator('[data-set23="club"]').select_option(rival)
        expect(buttons.locator('h4').first).to_contain_text(w['teams'][rival]['name'])
        assert team_snapshot(p)['metrics'][1]!=after
        buttons.locator('[data-set23="club"]').select_option(club)
        assert team_snapshot(p)==saved
        print('Na 13 keer vergelijken nog bewerkbaar. Ploegfilters, beide kaarten en focus behouden via knop, kruis en Escape in S'+str(h['year']), flush=True)
    tap(p,'close')
    assert p.reload().from_service_worker
    p.locator('.hero31 [data-act^="load:"]').first.tap()
    expect(p.locator('.bar15')).to_be_visible(timeout=90000)
    menu(p,'Historie')
    expect(p.locator('#archiveyear option')).to_have_count(len(w['history']))
    print('Archief na offline hervatten behouden.', flush=True)


def run(options):
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=which('chromium') or which('google-chrome'))
        try:
            for file, trial in [(options.season, current), (options.history, history)]:
                if not file:
                    continue
                backup = file.read_bytes()
                raw = gzip.decompress(backup) if backup.startswith(bytes.fromhex('1f8b')) else backup
                w = json.loads(raw)['w']
                del raw
                print(file.name, sha256(backup).hexdigest(), w['year'], w['day'], flush=True)
                with install(browser, options.archive, touch=True) as page:
                    page.set_default_timeout(120000)
                    page.emulate_media(reduced_motion='reduce')
                    page.set_viewport_size(dict(width=320, height=740))
                    open_file(page, file)
                    page.set_default_timeout(16000)
                    trial(page, w)
                assert file.read_bytes()==backup
                del w
        finally:
            browser.close()


if __name__=='__main__':
    args = ArgumentParser()
    args.add_argument('--archive', type=Path, default=ZIP)
    args.add_argument('--season', type=Path, help='Oud afgerond kampioensseizoen met eigen trainer')
    args.add_argument('--history', type=Path, help='Oude export met minstens twee volledige seizoenen')
    options = args.parse_args()
    if not options.season and not options.history:
        args.error('Geef --season, --history of beide oude back-ups op.')
    run(options)
