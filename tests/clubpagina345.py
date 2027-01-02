"""Controle in de offline Pages-ZIP van actuele, historische en geneste clubpagina's."""
from argparse import ArgumentParser
import json
from pathlib import Path
from shutil import which
from subprocess import run
from tempfile import TemporaryDirectory
from playwright.sync_api import sync_playwright,expect
from facilities import DIST,ZIP,tap,load,install
from identiteit49 import chart
from terugroute49 import android,finish

def check(p,folder,year,shots):
    errors=[]
    p.on('pageerror',lambda e:errors.append(str(e)))
    p.emulate_media(reduced_motion='reduce')
    p.set_viewport_size(dict(width=390,height=844))
    f=folder/('jaar.json' if year==2 else 'mijnclub.json')
    w=json.loads(f.read_text())['w']
    load(p,f,'Roda JC')
    sheet=p.locator('#sheet[open]')
    scroll=lambda:sheet.locator('.sheetbody').evaluate('e=>e.scrollTop')
    def tab(key,top=True):
        button=sheet.locator('.prTabs [data-key='+key+']')
        # Touch the sticky tab at its visible position. Locator.tap tries
        # to scroll even sticky children back to their DOM position first.
        box=button.bounding_box()
        if box['y']+box['height']<=p.viewport_size['height']:
            p.touchscreen.tap(box['x']+box['width']/2,box['y']+box['height']/2)
        else:button.tap()
        finish(p)
        expect(sheet.locator('.dossier345')).to_have_attribute('data-tab',key)
        expect(sheet.locator('.prTabs .sel')).to_have_attribute('data-key',key)
        if top:assert scroll()==0
    def validate(id):
        expect(sheet.locator('.dossier345')).to_have_attribute('data-club',id)
        expect(sheet.locator('.clubName345 strong')).to_have_text(w['teams'][id]['name'])
        assert sheet.locator('.prTabs button').all_text_contents()==['Club','Selectie','Statistieken','Erelijst','Prestige','Financiën']
        assert sheet.locator('.prHead .club-emblem').evaluate("async e=>{await e.decode();return e.naturalWidth>0}")
        expect(sheet.locator('.stand345')).to_be_visible()
    def widths(id,key):
        for width,height in [(320,568),(360,720),(390,844),(844,390),(820,1180)]:
            p.set_viewport_size(dict(width=width,height=height))
            finish(p)
            issue=sheet.evaluate("""sheet=>{
             const elements=sheet.querySelectorAll('.sheetbody,.clubName345,.prHead,.headRating345,.prTabs button,.tabBody345,.prBody,.prBody h3,.fact345,.fact345 b,.prBody summary,.prBody .moneyrow,.prBody .moneyrow b,.balance345,.prBody button');
             const bad=[...elements].filter(e=>e.clientWidth&&e.scrollWidth>e.clientWidth+1)
              .map(e=>[e.className,e.textContent.slice(0,20),e.scrollWidth,e.clientWidth]);
             const meets=(a,b)=>a.left<b.right&&a.right>b.left&&a.top<b.bottom&&a.bottom>b.top;
             const box=sel=>sheet.querySelector(sel).getBoundingClientRect();
             for(const selector of ['.headRating345','.clubName345 strong','.prTabs'])
              if(meets(box('.close'),box(selector)))bad.push(['overlap',selector]);
             if(sheet.scrollWidth>sheet.clientWidth+1)bad.push('dialog');
             return bad;
            }""")
            assert not issue,(id,key,width,issue[:5])
            if shots and width in (320,390,820):
                p.screenshot(path=shots/f'{id}-{width}-{key}.png',animations='disabled')
        p.set_viewport_size(dict(width=390,height=844))
    p.locator('.bar15 .crest').tap()
    validate('c23')
    if year==2:
        for id,route in [('c23','oldreport:1:0'),('c271','archscore:1:0')]:
            if id!='c23':
                tap(p,'close')
                chart(p)
                p.locator('.prRow[data-team=c271]').tap()
            validate(id)
            tab('schedule')
            block=sheet.locator('.year345').first
            block.locator(':scope > summary').tap()
            assert block.locator('.balance345 tbody tr:last-child td').all_inner_texts()==['1','0','1','0','1–1']
            block.locator('details > summary').tap()
            tab('honours')
            tab('schedule',False)
            expect(block).to_have_attribute('open','')
            expect(block.locator('.game345')).to_be_visible()
            expect(block.locator('.game345')).to_have_count(1)
            tap(p,route)
            expect(sheet.locator('.fixture-pair strong')).to_have_text('1 – 1')
            android(p)
            expect(block.locator('.game345')).to_be_visible()
            tab('money')
            expect(sheet).to_contain_text('Club door de jaren')
            if id=='c271':expect(sheet).not_to_contain_text('Begroting bij huidige selectie')
            tab('prestige')
            expect(sheet.locator('.prTrack')).to_have_count(3)
        assert not errors,errors
        print('S2, competitie, gearchiveerd rapport en compacte score, jaarcijfers en rangverloop',flush=True)
        return
    assert sheet.locator('.summary345 b').all_inner_texts()==['1','0','1','0','1–1','1']
    sheet.locator('.coach345').tap()
    expect(sheet.locator('.hero32')).to_contain_text(w['teams']['c23']['boss20']['name'])
    android(p)
    validate('c23')
    sheet.locator('.form345').tap()
    assert sheet.locator('.balance345 tbody tr:last-child td').all_inner_texts()==['1','0','1','0','1–1']
    link=sheet.locator('[data-act^="report:"]').first
    link.scroll_into_view_if_needed()
    finish(p)
    before=scroll()
    assert before>0
    link.tap()
    expect(sheet.locator('.fixture-pair strong')).to_have_text('1 – 1')
    tap(p,'clubview:c19')
    validate('c19')
    sheet.locator('.backClub345').tap()
    expect(sheet.locator('.fixture-pair strong')).to_have_text('1 – 1')
    tap(p,'close')
    expect(sheet.locator('.matches345')).to_be_visible()
    assert abs(scroll()-before)<=2,(scroll(),before)
    tab('identity')
    tab('schedule',False)
    assert abs(scroll()-before)<=2,(scroll(),before)
    tab('schedule',False)
    assert abs(scroll()-before)<=2
    tab('identity')
    sheet.locator('summary').filter(has_text='Clubhistorie en rivalen').tap()
    tap(p,'clubpage:c32:identity')
    validate('c32')
    tab('squad')
    android(p)
    validate('c23')
    expect(sheet.locator('[data-act="clubpage:c32:identity"]')).to_be_visible()
    tab('money')
    expect(sheet).to_contain_text('Begroting bij huidige selectie')
    tap(p,'close')
    p.locator('.bar15 .clubTitle49 b').tap()
    validate('c23')
    tap(p,'close')
    chart(p)
    for id in ('c16','c2','c23','c271'):
        p.locator('.prRow[data-team='+id+']').tap()
        validate(id)
        for key in ('identity','squad','schedule','honours','prestige','money'):
            tab(key)
            widths(id,key)
            assert not errors,errors
            if key=='money' and id!='c23':
                expect(sheet.locator('.finances345')).not_to_contain_text('Begroting bij huidige selectie')
                assert sheet.locator('.finances345 :is(input,select,textarea)').count()==0
                assert not sheet.locator('.finances345 button:not([data-act^="toezicht11:club:"])').count()
            if key=='squad' and id=='c16':
                first=sheet.locator('.line345').first
                first.tap()
                expect(sheet.locator('.identity344')).to_be_visible()
                sheet.locator('.passport344 .inlineClub345').tap()
                validate(id)
                android(p)
                expect(sheet.locator('.identity344')).to_be_visible()
                android(p)
                expect(sheet.locator('.roster345')).to_be_visible()
        tap(p,'close')
        print(id,'zes tabbladen, vijf schermformaten en rechten',flush=True)
    assert not errors,errors

if __name__=='__main__':
    args=ArgumentParser()
    args.add_argument('--shots',type=Path)
    opt=args.parse_args()
    if opt.shots:opt.shots.mkdir(parents=True,exist_ok=True)
    with TemporaryDirectory(dir=DIST) as folder,sync_playwright() as pw:
        run(['node','tests/identiteit49.mjs',folder],check=True)
        browser=pw.chromium.launch(executable_path=which('chromium'))
        try:
            for year in (1,2):
                with install(browser,ZIP,touch=True) as p:check(p,Path(folder),year,opt.shots)
        finally:browser.close()
