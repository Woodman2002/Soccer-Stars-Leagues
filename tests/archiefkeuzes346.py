"""Vergelijk drie seizoenen op de transfermarkt en twee bij een trainer.

Gebruik een historische SSL-back-up met ten minste twee voltooide seizoenen,
verschillende transferaantallen en trainers die aan meerdere competities
hebben meegedaan. Standaard worden FC Volendam en Roda JC gecontroleerd.
De proef laat de back-up ongewijzigd.
"""
from argparse import ArgumentParser
from collections import Counter
import gzip
import json
import re
from pathlib import Path
from shutil import which

from playwright.sync_api import expect, sync_playwright
from coach_upgrade import install, ZIP
from historie49 import open_file
from jaarboek346 import menu


def change(field, value):
    """Gebruik de toetsen van het browservenster, ook als het veld opnieuw wordt opgebouwd."""
    choices = field.locator('option').evaluate_all('xs=>xs.filter(o=>!o.disabled).map(o=>o.value)')
    assert value in choices, (value, choices)
    for _ in choices:
        before = field.input_value()
        if before == value:
            return
        field.press('ArrowDown' if choices.index(before)<choices.index(value) else 'ArrowUp')
        expect(field).not_to_have_value(before)
    expect(field).to_have_value(value)


def transfers(page, w):
    menu(page, 'Wereld', 'Transfers')
    seasons = [w['year']] + [r['year'] for r in w['globe20']['yearly'][:2]]
    rows = w['globe20']['transfers']
    counts = Counter(r[0] for r in rows)
    assert len(seasons)==3 and len({counts[y] for y in seasons})>1
    panel = page.locator('.pages15 .hero20')
    for index in (0,1,2,1,0):
        y = seasons[index]
        change(page.locator('#year20'), str(index))
        expect(panel).to_contain_text('Wereldwijd in seizoen '+str(y))
        assert panel.locator('h3').inner_text().split()[0].replace('.','') == str(counts[y])
        selected = [r for r in rows if r[0]==y]
        rent = sum(r[7] in ('Huur','Verhuur') for r in selected)
        free = sum(r[7] not in ('Huur','Verhuur') and r[4]=='free' for r in selected)
        labels = panel.locator('.legend20 span').all_text_contents()
        assert labels==[f'Koop {len(selected)-rent-free}',f'Vrij {free}',f'Huur {rent}'], labels
        print('Overstappen',y,counts[y],labels,flush=True)


def results(page,w,club):
    coach = w['teams'][club]['boss20']
    years_in_book = [h['track32'] for h in w['history']] + [w['track32']]
    games = [(h['y'],row) for h in years_in_book for row in h['form'].get(coach['id'],[])
             if row[2]!='friendly']
    competitions = sorted(set(r[2] for y,r in games))
    years = sorted({h['year'] for h in w['history']},reverse=True)[:2]
    assert len(years)==2 and len(competitions)>1
    menu(page, 'Trainer', 'Ranglijst')
    page.locator('.ranks34 [data-q32="club"]').select_option(club)
    page.locator('.ranks34 .rankRow34').first.tap()
    sheet = page.locator('#sheet .coach346')
    expect(sheet.locator('.hero32')).to_contain_text(coach['name'])
    sheet.locator('[data-bio32="Cijfers"]').tap()
    year, field = [sheet.locator(f'[data-q32="{k}"]') for k in ('s','k')]
    for y in years:
        change(year, str(y))
        for key in [*competitions, '']:
            change(field,key)
            expect(year).to_have_value(str(y))
            expected = [r for s,r in games if s==y and (not key or key==r[2])]
            assert 0<len(expected)<=20, 'Kies een trainer met vergelijkbare seizoenen'
            rows = sheet.locator('.results49 .item15')
            expect(rows).to_have_count(len(expected))
            for actual, r in zip(rows.all_inner_texts(),reversed(sorted(expected,key=lambda row:row[0]))):
                assert re.search(rf'(?<!\d){r[3]}–{r[4]}(?!\d)', actual), (actual,r)
            print('Trainer',club,y,key or 'alles',len(expected),flush=True)
    change(year,'')
    expect(sheet).to_contain_text('Uitslagen · '+str(len(games)))
    page.locator('#sheet > header .close').tap()
    expect(page.locator('.ranks34 [data-q32="club"]')).to_have_value(club)


def run(args):
    backup = args.history.read_bytes()
    w = json.loads(gzip.decompress(backup) if backup.startswith(b'\x1f\x8b') else backup)['w']
    errors = []
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=which('chromium'))
        try:
            with install(browser,args.archive,touch=True) as page:
                page.on('pageerror',lambda error: errors.append(str(error)))
                page.set_default_timeout(120000)
                page.emulate_media(reduced_motion='reduce')
                page.set_viewport_size(dict(width=390,height=844))
                open_file(page,args.history)
                page.set_default_timeout(8000)
                transfers(page,w)
                for club in args.clubs:
                    results(page,w,club)
                assert not errors,errors
        finally:
            browser.close()
    assert backup==args.history.read_bytes()


if __name__=='__main__':
    args=ArgumentParser()
    args.add_argument('--archive',type=Path,default=ZIP)
    args.add_argument('--history',type=Path,required=True)
    args.add_argument('--clubs',nargs='+',default=['c19', 'c23'])
    run(args.parse_args())
