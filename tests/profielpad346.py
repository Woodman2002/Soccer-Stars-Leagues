"""Offline selectie → spelersdossier → vervolgactie → dezelfde selectie.

python3 tests/profielpad346.py [--archive dist/...zip] [--images pad]
"""
from argparse import ArgumentParser
import gzip
from hashlib import sha256
import json
from math import floor, sqrt
from pathlib import Path
from shutil import which
from tempfile import TemporaryDirectory

from playwright.sync_api import sync_playwright, expect
from coach_upgrade import DIST, ZIP, export, install
from clubselectie345 import pair, pick, settle
from facilities import load
from identiteit49 import chart
from mobile import act
from browser import ROOT
from modusroutes import idle

NATIONS = dict(NED='Nederland', FRA='Frankrijk', CIV='Ivoorkust', BIH='Bosnië en Herzegovina', GER='Duitsland')
SKILLS = ['power', 'aim', 'mass', 'stamina']


def tap(p, action):
    act(p, action)
    idle(p)


def shot(p, folder, tag):
    settle(p)
    over = p.evaluate("""()=>[...document.querySelectorAll('html,#sheet[open],#sheet[open] .sheetbody')]
      .filter(e=>e.clientWidth&&e.scrollWidth>e.clientWidth+1).map(e=>[e.className,e.scrollWidth,e.clientWidth])""")
    assert not over, (tag, over)
    if folder:
        folder.mkdir(exist_ok=True, parents=True)
        p.screenshot(path=folder/(tag+'.png'), animations='disabled')


def part(p, key):
    tab = p.locator('[data-player12="'+key+'"]')
    if not tab.is_visible():
        p.locator('.morePlayer49').tap()
    tab.tap()
    expect(tab).to_have_attribute('aria-pressed', 'true')
    expect(p.locator('#pd12-'+key)).to_be_visible()


def staged(p, folder):
    # Stage only the date. Let the ZIP produce all the minutes, ratings,
    # fatigue, goals and substitutions. Read them back through its export.
    data = json.loads(gzip.decompress((ROOT/'tests'/'beginstanden/23901.json.gz').read_bytes()))
    w = data['w']
    f = next(f for f in w['fixtures'] if f['type']=='league' and w['club'] in [f['h'], f['a']])
    w['day'] = w['prepared'] = f['day']
    path = folder/'speeldag.json.gz'
    path.write_bytes(gzip.compress(json.dumps(data).encode(), compresslevel=1))
    load(p, path)
    p.set_default_timeout(30000)
    p.on('dialog', lambda d: d.accept())
    tap(p, 'csim')
    expect(p.locator('#sheet[open]')).to_contain_text('Wedstrijduitslag')
    tap(p, 'close')
    after = export(p, folder/'begin.gz', download_timeout=90000)
    if p.locator('#sheet[open]').count():
        tap(p, 'close')
    players = after['teams']['c0']['roster']
    assert any(q.get('seasonStats', {}).get('games') for q in players)
    assert any(not q.get('seasonStats', {}).get('games') for q in players)
    return after


def snapshot(p, root, row, club):
    row.evaluate("e=>e.scrollIntoView({block:'center',behavior:'instant'})")
    settle(p)
    return view(p, root, club)


def view(p, root, club):
    return root.evaluate("""(e,club)=>({
        y:club?e.closest('.sheetbody').scrollTop:scrollY,
        fields:[...e.querySelectorAll('select')].map(x=>[x.dataset.pick345,x.value]),
        more:e.querySelector('[data-toggle345]').ariaExpanded,
        order:e.querySelector('[data-sort345][aria-pressed=true]')?.ariaLabel,
        query:e.querySelector('[data-find345]').value,
        ids:[...e.querySelectorAll('[data-person345]')].map(b=>b.dataset.person345)
    })""", club)


def same(p, root, row, old, club):
    expect(row).to_be_focused()
    settle(p)
    now = view(p, root, club)
    assert abs(now['y']-old['y'])<3 and all(now[k]==old[k] for k in old if k!='y'), (old, now)


def capture(p, root, players, home):
    data = {x['id']: {} for x in players}
    pairs = [('rating','potential'), ('power','aim'), ('mass','stamina'), ('worth','salary'),
             ('grade','goals'), ('minutes','games'), ('age','contract')]
    if home:
        pairs += [('mood','growth'), ('fit','now')]
    for a, b in pairs:
        pair(p, a, b)
        values = root.locator('.line345').evaluate_all("""rows=>rows.map(r=>[r.dataset.person345,
          Object.fromEntries([...r.querySelectorAll('[data-value345]')].map(x=>[x.dataset.value345,x.querySelector('strong').innerText]))])""")
        assert len(values)==len(players)
        for pid, row in values:
            assert set(row)=={a, b}
            data[pid].update(row)
    return data


def euros(s):
    v = s.replace('€','').replace('.','').replace(',','.').replace('mln','').strip()
    return round(float(v)*(1000000 if 'mln' in s else 1))


def money(p, player, line):
    cap, wage, contract = p.locator('.money12 b').all_inner_texts()
    assert euros(cap)==euros(line['worth'])
    assert euros(wage)==euros(line['salary'])==round(1000*player['week17'])
    assert contract==line['contract']


def header(p, team, player, line):
    person = p.locator('.identity344')
    expect(person.locator('.passport344 > b')).to_have_text(player['name'])
    expect(person.locator('.flag')).to_have_attribute('alt', NATIONS[player['nat']])
    expect(person).to_contain_text(str(player['age'])+' jaar')
    expect(person.locator('.inlineClub345')).to_have_text(team['name'])
    grade = person.locator('.rating344').evaluate("e=>[...e.childNodes].find(n=>n.nodeType===3).textContent")
    assert grade==line['rating'] and str(player['age'])==line['age']
    expected = [line[k] for k in ('games','minutes','goals','grade')]
    expect(p.locator('.totals344:visible b')).to_have_text(expected)


def own(p, player, line):
    raw = [player[k] for k in SKILLS]
    assert [int(line[k]) for k in SKILLS]==raw and int(line['rating'])==floor(sum(raw)/4+.5)
    fit = player['fit']
    factor = sqrt(fit/100)
    live = [raw[0]*factor, raw[1]*factor, raw[2], raw[3]]
    shown = [float(t.replace(',','.')) for t in p.locator('.abilityGrid49 b').all_inner_texts()]
    assert len(shown)==4 and all(abs(x-y)<=.051 for x,y in zip(live,shown)), (live, shown)
    assert int(line['now'])==floor(sum(live)/4+.5)
    expect(p.locator('.ring12')).to_have_text(line['fit'])
    season = player.get('seasonStats', {})
    assert int(line['games'])==season.get('games', 0) and int(line['goals'])==season.get('goals', 0)
    records = player['life20'].get('detail21', [])
    marks = [r[19] for r in records if r[3]>r[24]]
    assert line['grade']==(f'{marks[0]/10:.2f}'.replace('.',',') if marks else '–')
    part(p, 'Beheer')
    money(p, player, line)


def dossier(p, player, line, photos):
    pid = player['id']
    part(p, 'Fitheid')
    expect(p.locator('.care12')).to_contain_text('Medische staf')
    expect(p.locator('#pd12-Fitheid .cells12')).to_contain_text(line['fit'])
    part(p, 'Groei')
    expect(p.locator('.proj12 > .line12 b')).to_have_text(line['potential'].removeprefix('≈ '))
    expect(p.locator('.growth12 > .line12 b')).to_contain_text(line['rating'])
    p.locator('.proj12 summary').filter(has_text='Over een jaar').tap()
    expect(p.locator('.proj12 .fold12[open]')).to_contain_text('Aanleg')
    part(p, 'Speeltijd')
    expect(p.locator('#pd12-Speeltijd')).to_contain_text('PSV · seizoen 1')
    part(p, 'Karakter')
    expect(p.locator('.mind24')).to_contain_text('Vertrouwen in jou')
    part(p, 'Groep')
    expect(p.locator('.sqDossier[data-sq-person="'+pid+'"]')).to_be_visible()
    group = p.locator('#pd12-Groep')
    expect(group.locator('.sqFacts').first).to_contain_text(line['mood']+'/100')
    assert group.inner_text().count(line['mood']+'/100')==1
    shot(p, photos, 'groep')
    part(p, 'Historie')
    expect(p.locator('#pd12-Historie')).to_contain_text('Clubduels dit seizoen')
    part(p, 'Speler')
    tap(p, 'story20:'+pid+':stats')
    expect(p.locator('#figures26')).to_contain_text(line['grade'])
    expect(p.locator('#figures26')).to_contain_text(line['minutes']+' min')
    p.select_option('#season26','')
    expect(p.locator('#figures26')).to_contain_text('PSV')
    p.locator('.back26').tap()
    expect(p.locator('#pd12-Speler')).to_be_visible()
    tap(p, 'story20:'+pid+':clubs')
    expect(p.locator('[data-part26="2"]')).to_have_attribute('aria-pressed','true')
    expect(p.locator('#part26')).to_contain_text('Clubgeschiedenis')
    expect(p.locator('.bio26')).to_contain_text(player['name'])
    shot(p, photos, 'loopbaan')
    for key in ['1','3','0']:
        p.locator('[data-part26="'+key+'"]').tap()
        expect(p.locator('#part26')).not_to_be_empty()
    tap(p, 'close')
    expect(p.locator('#pd12-Speler')).to_be_visible()


def visitor(p, line, deep, photos):
    expect(p.locator('.bands344 b')).to_have_text([line[x] for x in SKILLS])
    expect(p.locator('.rating344')).to_contain_text('Geschat')
    assert line['salary']=='–'
    expect(p.locator('#sheet [data-act^="renew:"],#sheet [data-act^="train:"],#sheet #pos')).to_have_count(0)
    if not deep:
        return
    shot(p, photos, 'bezoek')
    p.locator('[data-bid-step=quality]').tap()
    expect(p.locator('.proj12 > .line12 b')).to_have_text(line['potential'])
    p.locator('[data-bid-page=quality] [data-bid-step=scouting]').tap()
    expect(p.locator('.report20')).to_contain_text('Geschatte rating '+line['rating'])
    expect(p.locator('.report20')).to_contain_text('potentieel '+line['potential'])
    shot(p, photos, 'scouting')
    p.locator('[data-bid-step=profile]').tap()
    p.locator('[data-bid-page=profile] [data-act$=":clubs"]').tap()
    expect(p.locator('#part26')).to_contain_text('Clubgeschiedenis')
    tap(p, 'close')
    expect(p.locator('.bidCard49')).to_be_visible()


def browse(p, team, home, photos):
    if home:
        tap(p, 'tab:Selectie')
    else:
        chart(p)
        p.locator('.prRow[data-team=c16]').tap()
        tap(p, 'clubpage:c16:squad')
    root = p.locator(('#app' if home else '#sheet')+' .roster345')
    players = team['roster']
    values = capture(p, root, players, home)
    find = root.locator('[data-find345]')
    find.fill('diomande' if home else 'salihovic')
    expect(root.locator('.line345')).to_have_count(1)
    find.clear()
    pair(p, 'age','rating')
    root.locator('[data-toggle345]').tap()
    if home:
        pick(p, 'filter').select_option('Inzetbaar')
    root.locator('[data-sort345=age]').tap()
    ordered = [int(x) for x in root.locator('[data-value345=age] strong').all_inner_texts()]
    assert ordered in [sorted(ordered),sorted(ordered, reverse=True)] and len(ordered)==len(players)
    root.locator('[data-sort345=age]').tap()
    assert [int(x) for x in root.locator('[data-value345=age] strong').all_inner_texts()]==ordered[::-1]
    ids = root.locator('.line345').evaluate_all('a=>a.map(e=>e.dataset.person345)')
    assert sorted(ids)==sorted(values)
    scroll = 0
    for i, pid in enumerate(ids):
        player = next(x for x in players if x['id']==pid)
        row = root.locator('[data-person345="'+pid+'"]')
        old = snapshot(p, root, row, not home)
        scroll = max(scroll,old['y'])
        row.tap()
        idle(p)
        line = values[pid]
        header(p, team, player, line)
        if home:
            if player['name']=='Bradley Dupont':
                shot(p, photos, 'profiel')
                dossier(p, player, line, photos)
            own(p, player, line)
        else:
            visitor(p, line, i==0, photos)
        if i%3==0:
            tap(p, 'close')
        elif i%3==1:
            p.keyboard.press('Escape')
        else:
            p.locator('.return345').tap()
        same(p, root, row, old, not home)
    assert scroll>150
    print(team['name'], len(ids), 'profielen, sortering en terugkeer, maximale scroll', scroll, flush=True)
    if not home:
        tap(p, 'close')


def actions(p,w,folder,photos):
    tap(p,'tab:Overzicht')
    tap(p,'clubpage:c0')
    tap(p,'clubpage:c0:squad')
    root=p.locator('#sheet .roster345')
    players=w['teams']['c0']['roster']
    pair(p,'age','salary')
    root.locator('[data-toggle345]').tap()
    pick(p,'filter').select_option('base')
    root.locator('[data-sort345=age]').tap()
    def who(i):
        return root.locator('[data-person345="'+players[i]['id']+'"]')
    row=who(1)
    old=snapshot(p,root,row,True)
    row.tap()
    part(p,'Beheer')
    tap(p,'renew:1')
    p.locator('#weekly17').fill('1000')
    tap(p,'playerTalk34:offer')
    dialogue=p.locator('#dialogue34')
    expect(dialogue).to_contain_text('Afgebroken')
    expect(p.locator('[data-act^="signrenew:"]')).to_be_hidden()
    shot(p,photos,'afwijzing')
    tap(p,'close')
    expect(p.locator('#pd12-Beheer')).to_be_visible()
    assert euros(p.locator('.money12 b').nth(1).inner_text())==round(players[1]['week17']*1000)
    tap(p,'renew:1')
    expect(dialogue).to_contain_text('Afgebroken')
    p.keyboard.press('Escape')
    expect(p.locator('#pd12-Beheer')).to_be_visible()
    p.locator('.return345').tap()
    same(p,root,row,old,True)
    print('Afwijzing bewaard en na X en Escape terug naar speler en gesorteerde selectie.',flush=True)
    row=who(4)
    old=snapshot(p,root,row,True)
    row.tap()
    part(p,'Beheer')
    tap(p,'renew:4')
    p.locator('#ask17').tap()
    wage=int(p.locator('#weekly17').input_value().replace('.',''))
    years=int(p.locator('#renewlength').input_value())
    end=p.locator('#endDate49 b').inner_text().removeprefix('t/m ')
    tap(p,'playerTalk34:offer')
    expect(dialogue).to_contain_text('Persoonlijk akkoord')
    shot(p,photos,'akkoord')
    p.locator('[data-act^="signrenew:"]').tap()
    expect(p.locator('#pd12-Beheer')).to_be_visible(timeout=30000)
    assert euros(p.locator('.money12 b').nth(1).inner_text())==wage
    expect(p.locator('.money12 b').last).to_have_text(str(years)+' seizoenen')
    # A long role beside the fitness ring used to push the last letter
    # of Gesprek onto a second line at 320 CSS pixels.
    assert p.locator('#sheet .playerClub49 .talk31').evaluate('''button=>{
        const text=document.createRange();
        text.selectNodeContents(button);
        return text.getClientRects().length===1 && button.scrollWidth<=button.clientWidth+1;
    }''')
    shot(p,photos,'verlengd')
    p.locator('.return345').tap()
    same(p,root,row,old,True)
    assert euros(row.locator('[data-value345=salary] strong').inner_text())==wage
    pair(p,'age','end')
    expect(row.locator('[data-value345=end] strong')).to_have_text(end)
    print('Verlenging',wage,years,end,flush=True)
    row=who(3)
    old=snapshot(p,root,row,True)
    row.tap()
    part(p,'Groei')
    p.select_option('#trainattr','power')
    p.locator('[data-dose49="0"]').tap()
    tap(p,'train:3')
    same(p,root,row,old,True)
    row.tap()
    part(p,'Groei')
    expect(p.locator('.blockPrice49')).to_contain_text('Betaald')
    expect(p.locator('[data-dose49="0"]')).not_to_be_checked()
    shot(p,photos,'training')
    tap(p,'close')
    same(p,root,row,old,True)
    row.tap()
    part(p,'Groep')
    p.select_option('#sqKit','99')
    tap(p,'squad14:shirt:'+players[3]['id'])
    same(p,root,row,old,True)
    root.locator('[data-find345]').fill('#99')
    expect(root.locator('.line345')).to_have_count(1)
    expect(row).to_contain_text(players[3]['name'])
    row.tap()
    expect(p.locator('.passport344')).to_contain_text('Nr. 99')
    p.locator('.return345').tap()
    expect(row).to_be_focused()
    expect(root.locator('[data-find345]')).to_have_value('#99')
    shot(p,photos,'rugnummer')
    tap(p,'close')
    after=export(p,folder/'na.gz',download_timeout=90000)
    t=after['teams']['c0']
    talk=next(r for r in t['playerTalk34'] if r['id']==players[1]['id'])
    assert talk['phase']=='closed' and talk['round']==len(talk['log'])==1 and talk['retry']>after['day']
    assert t['shirts14'][players[3]['id']]==99
    now=after['teams']['c0']['roster']
    assert now[4]['week17']==wage/1000 and now[4]['contract']==years
    assert now[1]['week17']==players[1]['week17'] and now[1]['contract']==players[1]['contract']
    plan=after['training']
    assert plan['id']==players[3]['id'] and plan['slots49']=='-++++++' and plan['attr']=='power' and plan['paid49']>0
    print('Export',players[1]['name'],talk['phase'],'tot dag',talk['retry'],'·',plan,'· nr. 99',flush=True)


def run(browser, archive, folder, photos):
    print(sha256(archive.read_bytes()).hexdigest(), flush=True)
    with install(browser, archive, touch=True) as p:
        p.set_viewport_size(dict(width=320, height=568))
        p.emulate_media(reduced_motion='reduce')
        w = staged(p, folder)
        browse(p, w['teams']['c0'], True, photos)
        browse(p, w['teams']['c16'], False, photos)
        actions(p, w, folder, photos)


if __name__ == '__main__':
    args = ArgumentParser(description=__doc__)
    args.add_argument('--archive', type=Path, default=ZIP)
    args.add_argument('--images', type=Path)
    opt = args.parse_args()
    with TemporaryDirectory(dir=DIST) as temp, sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=which('chromium') or which('google-chrome'))
        try:
            run(browser, opt.archive, Path(temp), opt.images)
        finally:
            browser.close()
