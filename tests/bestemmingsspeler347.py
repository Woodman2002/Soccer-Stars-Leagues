"""Controleer alle zichtbare spelersingangen tegen de echte selectie van de proefcarrière.

TMPDIR=/dev/shm python3 tests/bestemmingsspeler347.py MAP_MET_BEREIK_JSONL

De inventaris bepaalt de knoppen, niet de verwachte namen of clubs. De test
opent ook het vrijblijvende voorstel of het profiel bij een loopbaan. Hij
verstuurt geen bod, verlengt geen contract en gebruikt geen opgeslagen carrière.
"""
import argparse
from collections import Counter
from hashlib import sha256
import json
from pathlib import Path
from shutil import which
from tempfile import TemporaryDirectory

from playwright.sync_api import expect, sync_playwright
import coach_upgrade
from bedieningsproef347 import LOCATE, OBSERVE, ZIP, close, fixtures, import_fixture, move


EXPECTED = {'player': 129, 'renew': 18, 'bid': 32, 'story20': 25}


def routes(source, width):
    rows = [r for r in map(json.loads, source.read_text().splitlines()) if r['width'] == width]
    assert len(rows) == len({r['page'] for r in rows}) == 114
    counts, result = Counter(), {}
    for row in rows:
        # Twee knoppen naar dezelfde bestemming kunnen verschillende handlers hebben.
        seen = Counter()
        for el in row['controls']:
            action, tag = el['act'], el['tag']
            kind = action.partition(':')[0]
            if kind not in EXPECTED or el.get('disabled'):
                continue
            assert tag == 'button' and el.get('hit'), el
            index = seen[tag, action]
            seen[tag, action] += 1
            if index == 0:
                counts[kind] += 1
            result.setdefault(row['page'], []).append((tag, action, index))
    assert counts == EXPECTED, counts
    assert sum(map(len, result.values())) == 208
    return result


def registry(w):
    players = {}
    def add(team, roster):
        for player in roster:
            assert player['id'] not in players, player['id']
            players[player['id']] = (team, player)
    for team in w['teams'].values():
        add(team, team['roster'])
    add({'id': 'free', 'name': 'Transfervrij'}, w['free'])
    for nation in w['globe20']['nations'].values():
        if nation.get('depth21'):
            add(nation['employer42'], nation['depth21'])
    return players


SOURCE = """e=>{
    const root=e.closest('.pages15'),r=e.getBoundingClientRect();
    const name=e.innerText+' '+(e.getAttribute('aria-label')||'');
    const column=e.closest('.pairKey49 td');
    const item=column?column.closest('table').tHead.rows[0].cells[column.cellIndex]:e.closest('.entry28');
    return {hub:document.querySelector('#app').dataset.hub,tab:root.dataset.page,
        label:name.replace(/\\s+/g,' '),line:item?.innerText.replace(/\\s+/g,' ')||'',
        id:e.dataset.person345,top:r.top,left:r.left,visible:e.checkVisibility()};
}"""


DESTINATION = """d=>{
    const text=sel=>d.querySelector(sel)?.innerText.trim();
    const data=sel=>d.querySelector(sel)?.dataset.act;
    const color=e=>getComputedStyle(e).getPropertyValue('--ssl-club').trim().toLowerCase();
    const card=d.querySelector('.passport344>b,.bio26>div>b,.renew15 .authority49');
    const box=card?.getBoundingClientRect();
    const heading=d.querySelector('header>h2');
    return {
        event:window.__controlEvent,title:heading.innerText.trim(),
        name:text('.passport344>b,.bio26>div>b'),club:text('.passport344>span:nth-of-type(2),.bio26>div>small'),
        age:text('.passport344>span,.bio26>div>small:nth-of-type(2)'),
        team:data('.passport344 .inlineClub345'),color:color(d),cardColor:card&&color(card),
        member:data('.player12 [data-act^="talk20:"]'),part:d.querySelector('.player12>[id^="pd12-"]:not([hidden])')?.id,
        authority:text('.renew15 .authority49'),renew:data('.renew15 [data-act^="signrenew:"]'),
        pin:data('.story26 [data-act^="pin49:player:"]'),link:data('.story26 .openProfile344'),
        watch:data('.bidPages49 .wish344'),bid:data('.bidPages49 [data-act^="makebid:"]'),
        open:!!d.querySelector('.bidPages49 [data-bid-page="profile"]:not([hidden])'),
        visible:!!box&&card.checkVisibility()&&box.height>0&&box.bottom>0&&box.top<innerHeight,
        wide:d.scrollWidth>d.clientWidth+1||document.documentElement.scrollWidth>innerWidth+1,
        back:text('.sheetbody>.return345')
    };
}"""


def destination(d, action, club, player, office, colours):
    facts = d.evaluate(DESTINATION)
    kind, _, *part = action.split(':')
    name, pid, team = player['name'], player['id'], club['id']
    assert facts['event'] == 'click' and facts['visible'] and not facts['wide'], facts
    # Een transfervrije speler houdt de achtergrond van de bezoekende club.
    palette = office['id'] if team == 'free' else team
    expected = colours.get(palette, '#397296')
    assert facts['color'] == facts['cardColor'] == expected, (expected, facts)
    if kind == 'renew':
        assert facts['title'] == 'Contract van '+name and facts['renew'] == 'signrenew:'+pid, facts
        assert facts['authority'] == 'Trainer · '+office['name'], facts
        return facts
    assert facts['name'] == name and facts['club'] == club['name'], facts
    assert facts['age'].endswith(str(player['age'])+' jaar'), facts
    if kind == 'story20':
        assert facts['title'] == 'Loopbaan' and facts['pin'] == 'pin49:player:'+pid, facts
        return facts
    assert facts['title'] == name, facts
    assert facts.get('team') == ('clubview:'+team if team in colours else None), facts
    if kind == 'player':
        assert facts['member'] == 'talk20:'+pid, facts
        assert facts['part'] == 'pd12-'+(part[0] if part else 'Speler'), facts
    else:
        assert facts['open'] and facts['watch'] == 'watch:'+team+':'+pid, facts
    return facts


def offer(d, club, player, facts):
    free = club['id'] == 'free'
    step = 'contract' if free else 'club'
    entry = d.locator(f'[data-bid-page="profile"] [data-bid-step="{step}"]')
    if not entry.count():
        assert not free and not facts.get('bid'), facts
        expect(d.locator('[data-bid-page="profile"]')).to_contain_text('wil hem nu niet definitief verkopen')
        return 'geen verkoop'
    assert facts['bid'] == 'makebid:'+club['id']+':'+player['id'], facts
    entry.tap()
    panel = d.locator(f'[data-bid-page="{step}"]')
    expect(panel).to_be_visible()
    expect(panel.locator('h3').first).to_have_text('Voorstel voor '+player['name'] if free else 'Bod aan '+club['name'])
    if not free:
        panel.locator('[data-bid-step="contract"]').tap()
        expect(d.locator('[data-bid-page="contract"] h3').first).to_have_text('Voorstel voor '+player['name'])
    d.locator('.bidBack49 [data-bid-step="profile"]').tap()
    expect(d.locator('[data-bid-page="profile"] .passport344>b')).to_be_visible()
    return 'contractvoorstel' if free else 'koopbod'


def target(page, key):
    handle = page.locator('.pages15').evaluate_handle(LOCATE, list(key))
    element = handle.as_element()
    assert element, key
    return element


def trial(page, route, key, office, players, colours, width):
    tag, action, index = key
    kind, value, *part = action.split(':')
    if kind in ('player','renew'):
        club, player = office, office['roster'][int(value)]
    else:
        club, player = players[part[0] if kind == 'bid' else value]
        if kind == 'bid':
            assert club['id'] == value, (club['id'], action)
    name, pid = player['name'], player['id']
    el = target(page,key)
    el.evaluate(OBSERVE)
    source = el.evaluate(SOURCE)
    assert source['visible'] and source['id'] in (None,pid), source
    assert name in source['label'] or name in source['line'], (name,source)
    el.tap()
    d = page.locator('#sheet[open]')
    expect(d).to_be_visible()
    facts = destination(d,action,club,player,office,colours)
    path = kind
    if kind == 'bid':
        path = offer(d,club,player,facts)
        destination(d,action,club,player,office,colours)
    elif kind == 'story20':
        # Het juiste paspoort moet ook achter 'Spelersprofiel bekijken' staan.
        expected = ('player:'+str(office['roster'].index(player)) if club == office
                    else 'bid:'+club['id']+':'+pid)
        assert facts['link'] == expected, facts
        if width == 390:
            d.locator('.openProfile344').evaluate(OBSERVE)
            d.locator('.openProfile344').tap()
            facts = destination(d,expected,club,player,office,colours)
            path = 'loopbaan en profiel'
    back = '.sheetbody>.return345' if width == 390 and facts.get('back') else 'header>.close'
    d.locator(back).tap()
    expect(d).to_have_count(0)
    after = target(page,key).evaluate(SOURCE)
    for field in ('hub','tab','label','visible'):
        assert source[field] == after[field], (field,source,after)
    for axis in ('top','left'):
        assert abs(source[axis]-after[axis]) <= 3, (axis,source,after)
    return [width,route,action,index,pid,name,club['name'],path,back,'terug']


def run(folder, archive, widths):
    source = folder/'bereik.jsonl'
    print('SHA-256',sha256(archive.read_bytes()).hexdigest(),flush=True)
    identities = (Path(__file__).resolve().parents[1]/'src/data/identity.js').read_text()
    clubs = json.loads(identities.split('const modDataIdentity=',1)[1].strip().rstrip(';'))['clubs']
    colours = {team:data[2] for team,data in clubs.items()}
    errors = []
    with TemporaryDirectory() as tmp,sync_playwright() as pw:
        directory = Path(tmp)
        fixtures(archive,directory)
        w = json.loads((directory/'office.json').read_text())['w']
        office,players = w['teams'][w['club']],registry(w)
        assert office['id'] != w['owner21']['active']
        browser = pw.chromium.launch(executable_path=which('chromium'))
        try:
            for width in widths:
                groups, counts = routes(source,width), Counter()
                with coach_upgrade.install(browser,archive,touch=True) as page:
                    page.emulate_media(reduced_motion='reduce')
                    import_fixture(page,directory,'office',width)
                    expect(page.locator('#toast')).to_be_hidden(timeout=12000)
                    page.set_default_timeout(12000)
                    for route,keys in groups.items():
                        move(page,route)
                        for key in keys:
                            try:
                                report = trial(page,route,key,office,players,colours,width)
                            except Exception as error:
                                failure = [width,route,key,str(error)[:1400]]
                                errors.append(failure)
                                print('FOUT',failure,flush=True)
                                close(page)
                                continue
                            counts[report[7]] += 1
                            print(json.dumps(report,ensure_ascii=False),flush=True)
                print(width,'px',len(groups),'schermen',sum(counts.values()),'bestemmingen',dict(counts),flush=True)
        finally:
            browser.close()
    assert not errors, (len(errors), errors[:2])
    print('OK · speler, club, clubkleur, dossier, vervolg en terugweg',flush=True)


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('folder',type=Path)
    parser.add_argument('--archive',type=Path,default=ZIP)
    parser.add_argument('--width',type=int,choices=(320,390))
    args = parser.parse_args()
    run(args.folder,args.archive,[args.width] if args.width else (320,390))
