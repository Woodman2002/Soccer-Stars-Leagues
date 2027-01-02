"""Controleer trainer, land, clubkas en Europese bijdrage vanuit iedere vindplaats.

Gebruik een uitvoermap van bediening346.py met de overeenkomstige Pages-ZIP.
De test wijzigt geen spelbestanden en leest de bedragen van de geïmporteerde wereld.
"""
import argparse
from collections import Counter
from decimal import Decimal
import json
from pathlib import Path
import re
from shutil import which
from tempfile import TemporaryDirectory
from urllib.parse import unquote

from playwright.sync_api import expect, sync_playwright
from bedieningsproef347 import move, inventory, fixtures, import_fixture, ZIP, install


NATIONS = dict(NED='Nederland', ENG='Engeland', GER='Duitsland', ESP='Spanje',
               ITA='Italië', FRA='Frankrijk', BEL='België', POR='Portugal')


def euros(text):
    match = re.search(r'([−-]?)\s*€\s*([\d.,]+)(\s*mln)?',text)
    assert match, text
    amount = Decimal(match[2].replace('.','').replace(',','.'))
    return (-1 if match[1] else 1) * (1000000 if match[3] else 1) * amount


def booked(club):
    return round(Decimal(str(club['cash'])) * 1000)


def cashbook(root,world,nation):
    clubs = [c for c in world['teams'].values() if c['country']==nation]
    expect(root.locator('[data-act="toezicht11:land:'+nation+'"]')).to_be_visible()
    assert euros(root.inner_text()) == sum(map(booked,clubs)), nation
    seen = set()
    for tier in range(5):
        key = f'part15:{tier}'
        button = root.locator(f'[data-act="{key}"]')
        button.tap()
        expect(button).to_have_attribute('aria-pressed','true')
        expected = sorted([c for c in clubs if c['division']==tier],key=booked,reverse=True)
        rows = root.locator('[data-act^="clubpage:"][data-act$=":money"]').evaluate_all(
            'els=>els.map(e=>[e.dataset.act.split(":")[1],e.innerText])')
        assert len(rows)==len(expected), (nation,tier,len(rows),len(expected))
        for (code,text),club in zip(rows,expected):
            assert code not in seen and code==club['id'], (code,club['id'])
            assert club['name'] in ' '.join(text.split()) and euros(text)==booked(club), (code,text,booked(club))
            seen.add(code)
    assert seen == {c['id'] for c in clubs}
    return len(seen)


def check(p,folder,world,routes,width):
    import_fixture(p,folder,'office',width)
    p.emulate_media(reduced_motion='reduce')
    root = p.locator('.pages15')
    totals = Counter()
    for route,items in routes.items():
        keys = [k for tag,k in items if k.startswith(('country:','bio32:','division346:','contribution346:'))]
        if not keys:
            continue
        move(p,route)
        # De bijdragerij moet ook na de terugweg uit iedere competitie kloppen.
        keys.sort(key=lambda k:k.startswith('division346:'))
        for key in keys:
            act,value,*rest = key.split(':')
            button = root.locator(f'[data-act="{key}"]')
            caption = button.inner_text()
            button.tap()
            totals[act]+=1
            if act=='bio32':
                ident = unquote(value)
                name = world['hall32']['names'][ident]
                assert (name if ident!='me' else 'Mijn positie') in caption, (key,caption)
                card = p.locator('#sheet[open] .coach346')
                expect(card).to_have_attribute('data-coach32',ident)
                expect(card).to_have_attribute('data-tab32',rest[0])
                expect(card.locator('.coachName346 h3')).to_have_text(name)
                p.locator('#sheet[open] [data-act="close"]').first.tap()
                expect(card).to_have_count(0)
            elif act=='country':
                expect(button).to_have_attribute('aria-pressed','true')
                expect(root.locator('.flags15 [aria-pressed="true"]')).to_have_count(1)
                if route=='go15:Geld:Clubs':
                    totals['cash']+=cashbook(root,world,value)
                else:
                    expect(root.locator('.contest346>h2')).to_contain_text(value)
            elif act=='contribution346':
                row = root.locator(f'[data-contribution346="{value}"]')
                expect(row).to_be_focused()
                expect(row).to_be_in_viewport()
                expect(row.locator(':scope > b')).to_contain_text(NATIONS[value])
            elif act=='division346':
                expect(root.locator('.contest346>h2')).to_contain_text(NATIONS[value])
                expect(root.locator('.flags15 [aria-pressed="true"]')).to_have_attribute(
                    'data-act','country:'+NATIONS[value])
                expect(root.locator('[data-act="tier15:0"]')).to_have_attribute('aria-pressed','true')
                root.locator('[data-act="back15"]').first.tap()
            expect(p.locator('#app')).to_have_attribute('data-hub',route.split(':')[1])
            expect(root).to_have_attribute('data-page',route.split(':')[2])
            expect(button).to_be_visible()
            assert p.evaluate('document.documentElement.scrollWidth <= innerWidth+1')
        print(width,route,len(keys),flush=True)
    assert totals==Counter(country=64,bio32=43,division346=16,contribution346=16,cash=272), totals
    print(width,dict(totals),flush=True)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('folder',type=Path)
    args = parser.parse_args()
    with sync_playwright() as pw,TemporaryDirectory() as tmp:
        folder=Path(tmp)
        fixtures(ZIP,folder)
        world=json.loads((folder/'office.json').read_text())['w']
        browser=pw.chromium.launch(executable_path=which('chromium') or which('google-chrome'))
        try:
            for width in (320,390):
                errors=[]
                routes=inventory(args.folder/'bereik.jsonl',width)
                with install(browser,ZIP,touch=True) as page:
                    page.on('pageerror',lambda e:errors.append(str(e)))
                    check(page,folder,world,routes,width)
                assert not errors, errors
        finally:
            browser.close()


if __name__=='__main__':
    main()
