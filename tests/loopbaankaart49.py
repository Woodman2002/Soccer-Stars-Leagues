"""10-12 tot 10-16 en S-016. Gebruik de volledige 23901-momentopname bij S4 dag 17."""
from argparse import ArgumentParser
import gzip
import json
from pathlib import Path
from shutil import which
from tempfile import TemporaryDirectory
from playwright.sync_api import sync_playwright,expect
from coach_upgrade import install,DIST,ZIP
from facilities import tap
from historie49 import open_file
from cijfers49 import check

def lookup(page,player,label,part=''):
    tap(page,'filter20:'+part)
    page.locator('#query20').fill(label)
    tap(page,'query20')
    button=page.locator(f'[data-act="story20:{player}"]')
    expect(button).to_have_count(1)
    button.tap()
    expect(page.locator('.bio26')).to_contain_text(label)

def inspect(browser,archive,source):
    with gzip.open(source,'rt',encoding='utf-8') as f:w=json.load(f)['w']
    assert w['seed']==23901 and w['year']==4
    h=next(h for h in w['history'] if h['year']==2)
    with install(browser,archive,touch=True) as page:
        page.set_default_timeout(12000)
        errors=[]
        page.on('pageerror',lambda e: errors.append(str(e)))
        page.emulate_media(reduced_motion='reduce')
        open_file(page,source)
        tap(page,'tab:Menu')
        tap(page,'go15:Wereld:')
        tap(page,'go15:Wereld:Spelers')
        lookup(page,'p1hdny24-2','Sergio Suárez','Verhuurd')
        page.locator('.passport26 summary').tap()
        expect(page.locator('.passport26')).to_contain_text(w['teams']['c72']['name'])
        expect(page.locator('.bio26')).to_contain_text(w['teams']['c0']['name'])
        tap(page,'close')
        for player,label in [('pta0lry-0','Guillermo Galdames'),('p1v6380s-4','Riechedly Floranus')]:
            lookup(page,player,label)
            expect(page.locator('#part26')).to_contain_text('vóór zijn eerste profcontract')
            page.locator('#season26').select_option('')
            expect(page.locator('#part26')).to_contain_text('Eerste interland')
            page.locator('[data-part26="1"]').tap()
            expect(page.locator('#part26')).to_contain_text('Verandering in punten')
            page.locator('[data-part26="2"]').tap()
            page.locator('#part26 summary').filter(has_text='Tijdlijn').tap()
            timeline=page.locator('#part26 details').first.inner_text()
            assert timeline.index('Eerste interland')<timeline.index('Jeugdopleiding verlaten')<timeline.index('Contract')
            assert '/wk' not in timeline and 'Sterspeler' not in timeline and 'Sleutelspeler' not in timeline
            if label.startswith('Guillermo'):
                assert timeline.index('Huur')<timeline.index('Terug na huur')
                assert '1.308,4 van 1.350 min' in timeline
                check(page,'.story26','traject')
            print(label,timeline,flush=True)
            tap(page,'close')
        world=next(a for a in w['globe20']['awards'] if a['year']==3)['stars'][0]
        assert world[:3]==['Giuliano Barco','c35','p11t8pd2-0']
        lookup(page,world[2],world[0])
        page.locator('[data-part26="3"]').tap()
        page.locator('#part26 summary').filter(has_text='Clubonderscheidingen').tap()
        expect(page.locator('#part26')).to_contain_text('Wereldvoetballer')
        print('Wereldvoetballer',page.locator('#part26').inner_text()[:750],flush=True)
        tap(page,'close')
        lookup(page,'p10ofj4h-4','Nicolas Diomandé')
        page.locator('[data-part26="3"]').tap()
        page.locator('#part26 summary').filter(has_text='Clubonderscheidingen').tap()
        action=page.locator('#part26 button').filter(has_text='Finale bekijken').first.get_attribute('data-act')
        assert action.startswith('oldreport:3:')
        def appearance(route):
            tap(page,action)
            expect(page.locator('#sheet .fixture-pair')).to_contain_text('PSV')
            page.locator('#sheet .tabs23 button').filter(has_text='Spelers').tap()
            data=(page.locator('#sheet p.muted').first.inner_text(),
                  page.locator('#sheet .fixture-pair').inner_text(),
                  page.locator('#sheet summary').filter(has_text='Nicolas Diomandé').first.inner_text())
            print(route,*data,flush=True)
            tap(page,'close')
            return data
        cup=appearance('Speler')
        assert '3 – 2' in cup[1]
        tap(page,'go15:Wereld:Archief')
        page.locator('summary').filter(has_text='Nederland ·').first.tap()
        assert appearance('Jaarboek')==cup
        tap(page,'tab:Menu')
        tap(page,'go15:Historie:')
        page.select_option('#archiveyear','3')
        page.select_option('#archiveclub','c0')
        assert appearance('Club')==cup
        tap(page,'tab:Menu')
        tap(page,'go15:Wereld:')
        tap(page,'go15:Wereld:Spelers')
        lookup(page,'p170bjx8-1','Ibrahim Rousseau','Gestopt')
        expect(page.locator('.bio26')).to_contain_text('Gestopt')
        page.locator('[data-part26="1"]').tap()
        expect(page.locator('#part26')).to_contain_text('Vaardigheden')
        check(page,'.story26','gestopt')
        tap(page,'close')
        tap(page,'tab:Menu')
        tap(page,'go15:Historie:')
        page.select_option('#archiveyear','2')
        for match,club,player,label in [('f2225','c170','p170bjx8-1','Ibrahim Rousseau'),('f2226','c6','p93pyxk-1','Siem Vos')]:
            index=next(i for i,f in enumerate(h['reports']) if f['id']==match)
            f=h['reports'][index]
            assert f['stage']==5
            page.select_option('#archiveclub',club)
            tap(page,'oldreport:2:'+str(index))
            page.locator('#sheet .tabs23 button').filter(has_text='Spelers').tap()
            page.locator('#sheet summary').filter(has_text=label).first.tap()
            tap(page,'story20:'+player)
            expect(page.locator('.bio26')).to_contain_text(label)
            expect(page.locator('.bio26')).to_contain_text('Gestopt')
            page.locator('#part26 button').filter(has_text='Trainersprofiel').tap()
            expect(page.locator('#sheet')).to_contain_text(label)
            print('Finale',match,label,page.locator('#sheet').inner_text()[:170],flush=True)
            tap(page,'story20:'+player)
            expect(page.locator('.bio26')).to_contain_text(label)
            tap(page,'close')
        assert not errors,errors

if __name__=='__main__':
    args=ArgumentParser(description=__doc__)
    args.add_argument('bron',type=Path)
    args.add_argument('--zip',type=Path,default=ZIP)
    opt=args.parse_args()
    with sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=which('chromium') or which('google-chrome'))
        try:inspect(browser,opt.zip,opt.bron)
        finally:browser.close()
